import Fastify from "fastify";
import { DatabaseSync } from "node:sqlite";
import {
  mkdirSync,
  existsSync,
  readFileSync,
  writeFileSync,
  chmodSync,
} from "node:fs";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { resolve } from "node:path";

const posix = process.platform !== "win32";
const lock = (path, mode) => {
  if (posix)
    try {
      chmodSync(path, mode);
    } catch {}
};
const dir = process.env.DATA_DIR || resolve(import.meta.dirname, "data");
mkdirSync(dir, { recursive: true, mode: 0o700 });
lock(dir, 0o700);
const key = dir + "/admin-access.txt";
if (!existsSync(key))
  writeFileSync(key, randomBytes(16).toString("hex"), { mode: 0o600 });
lock(key, 0o600);
const password = Buffer.from(readFileSync(key, "utf8").trim());
const db = new DatabaseSync(dir + "/requests.sqlite");
lock(dir + "/requests.sqlite", 0o600);
db.exec(`CREATE TABLE IF NOT EXISTS leads (
 id INTEGER PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP,
 name TEXT, phone TEXT, note TEXT)`);
const app = Fastify({
  bodyLimit: 4096,
  // Бэкенд слушает только loopback и работает за прокси: доверяем X-Forwarded-*
  trustProxy: process.env.TRUST_PROXY !== "0",
  logger: { level: process.env.LOG_LEVEL || "warn" },
  ajv: { customOptions: { coerceTypes: false, removeAdditional: false } },
});
app.addHook("onClose", async () => db.close());
const isHttps = (req) => req.protocol === "https";
app.addHook("onRequest", async (req, reply) => {
  reply.header("X-Frame-Options", "DENY");
  reply.header("X-Content-Type-Options", "nosniff");
  reply.header("Referrer-Policy", "no-referrer");
  reply.header(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  reply.header(
    "Content-Security-Policy",
    "default-src 'none'; frame-ancestors 'none'",
  );
  reply.header("Cache-Control", "no-store");
  if (isHttps(req))
    reply.header(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
});

const columns = db
  .prepare("PRAGMA table_info(leads)")
  .all()
  .map((col) => col.name);
if (!columns.includes("status"))
  db.exec("ALTER TABLE leads ADD COLUMN status TEXT NOT NULL DEFAULT 'new'");
if (!columns.includes("kind"))
  db.exec("ALTER TABLE leads ADD COLUMN kind TEXT NOT NULL DEFAULT ''");
if (!columns.includes("area"))
  db.exec("ALTER TABLE leads ADD COLUMN area INTEGER");

/* Лимиты частоты в памяти процесса: сбрасываются при перезапуске API */
function limiter(limit, windowMs) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [id, entry] of hits)
      if (entry.reset <= now) hits.delete(id);
  }, 60000).unref();
  return {
    hit(id) {
      const now = Date.now();
      let entry = hits.get(id);
      if (!entry || entry.reset <= now) {
        entry = { count: 0, reset: now + windowMs };
        hits.set(id, entry);
      }
      entry.count++;
      return entry.count > limit ? Math.ceil((entry.reset - now) / 1000) : 0;
    },
    clear(id) {
      hits.delete(id);
    },
  };
}
const loginLimit = limiter(10, 15 * 60000);
const requestLimit = limiter(15, 10 * 60000);

/* Капча Yandex SmartCaptcha включается, когда задан CAPTCHA_SECRET; без него — локальный демо-режим */
const captchaSecret = process.env.CAPTCHA_SECRET?.trim() || "";
const captchaUrl =
  process.env.CAPTCHA_URL || "https://smartcaptcha.yandexcloud.net/validate";
async function captchaOk(req, token) {
  if (!captchaSecret) return true;
  if (typeof token !== "string" || !token || token.length > 4096) return false;
  try {
    const res = await fetch(captchaUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: captchaSecret,
        token,
        ip: req.ip,
      }),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok && (await res.json()).status === "ok";
  } catch (err) {
    req.log.warn({ err: err.message }, "captcha check failed");
    return false;
  }
}

const sessions = new Map();
const ttl = 8 * 3600;
const cookie = "; Path=/api; HttpOnly; SameSite=Strict";
function token(req) {
  return req.headers.cookie?.match(
    /(?:^|; *)forma_session=([a-f0-9]{64})(?:;|$)/,
  )?.[1];
}
async function authenticate(req, reply) {
  if (!(sessions.get(token(req)) > Date.now())) return reply.code(401).send();
}
setInterval(() => {
  for (const [id, expiry] of sessions)
    if (expiry <= Date.now()) sessions.delete(id);
}, 60000).unref();

app.post("/api/login", async (req, reply) => {
  const wait = loginLimit.hit(req.ip);
  if (wait) {
    req.log.warn({ ip: req.ip }, "login rate limited");
    return reply.code(429).header("Retry-After", String(wait)).send();
  }
  const { login, password: input } = req.body || {};
  const candidate = Buffer.from(typeof input === "string" ? input : "");
  if (
    login !== "admin" ||
    !password.length ||
    candidate.length !== password.length ||
    !timingSafeEqual(candidate, password)
  ) {
    req.log.warn({ ip: req.ip }, "login failed");
    return reply.code(401).send();
  }
  loginLimit.clear(req.ip);
  sessions.delete(token(req));
  const id = randomBytes(32).toString("hex");
  sessions.set(id, Date.now() + ttl * 1000);
  return reply
    .header(
      "Set-Cookie",
      "forma_session=" +
        id +
        cookie +
        (isHttps(req) ? "; Secure" : "") +
        "; Max-Age=" +
        ttl,
    )
    .code(204)
    .send();
});
app.post("/api/logout", async (req, reply) => {
  sessions.delete(token(req));
  return reply
    .header(
      "Set-Cookie",
      "forma_session=" +
        cookie +
        (isHttps(req) ? "; Secure" : "") +
        "; Max-Age=0",
    )
    .code(204)
    .send();
});
const idParams = {
  type: "object",
  required: ["id"],
  properties: {
    id: { type: "string", pattern: "^[1-9][0-9]{0,15}$" },
  },
};
const update = db.prepare("UPDATE leads SET status=? WHERE id=?");
app.patch(
  "/api/leads/:id",
  {
    onRequest: authenticate,
    schema: { params: idParams },
  },
  async (req, reply) => {
    const status = req.body?.status;
    if (!["new", "working", "done"].includes(status))
      return reply.code(400).send();
    const result = update.run(status, req.params.id);
    return reply.code(result.changes ? 204 : 404).send();
  },
);
const remove = db.prepare("DELETE FROM leads WHERE id=?");
app.delete(
  "/api/leads/:id",
  {
    onRequest: authenticate,
    schema: { params: idParams },
  },
  async (req, reply) => {
    const result = remove.run(req.params.id);
    return reply.code(result.changes ? 204 : 404).send();
  },
);

app.get("/api/health", async (req, reply) =>
  reply.send({ status: "ok" }),
);

app.get("/api/auth", { onRequest: authenticate }, async (req, reply) =>
  reply.code(204).send(),
);
// Старые заявки остаются в SQLite; API отдаёт последние 500, чтобы ответ не рос бесконечно.
const list = db.prepare("SELECT * FROM leads ORDER BY id DESC LIMIT 500");
app.get("/api/leads", { onRequest: authenticate }, async () => list.all());

const insert = db.prepare(
  "INSERT INTO leads(name,phone,note,kind,area) VALUES(?,?,?,?,?)",
);
const body = {
  type: "object",
  additionalProperties: false,
  required: ["name", "phone"],
  properties: {
    name: { type: "string", maxLength: 80, pattern: "\\S" },
    phone: { type: "string", maxLength: 30 },
    note: { type: "string", maxLength: 600, default: "" },
    kind: {
      type: "string",
      enum: ["Косметический", "Комплексный", "Капитальный", "Дизайнерский"],
    },
    area: { type: "integer", minimum: 10, maximum: 300 },
    captchaToken: { type: "string", maxLength: 4096, default: "" },
  },
};
app.post(
  "/api/request",
  {
    schema: { body },
    onRequest: async (req, reply) => {
      const wait = requestLimit.hit(req.ip);
      if (wait) {
        req.log.warn({ ip: req.ip }, "request rate limited");
        return reply.code(429).header("Retry-After", String(wait)).send();
      }
    },
  },
  async (req, reply) => {
    const { name, phone, note, kind, area, captchaToken } = req.body;
    if (!(await captchaOk(req, captchaToken))) {
      req.log.warn({ ip: req.ip }, "captcha failed");
      return reply.code(403).send();
    }
    if (!/^([+]7|8)\d{10}$/.test(phone.replace(/[ ()-]/g, "")))
      return reply.code(400).send();
    insert.run(name.trim(), phone, note.trim(), kind || "", area ?? null);
    return reply.code(201).send();
  },
);

let closing = false;
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, async () => {
    if (closing) return;
    closing = true;
    try {
      await app.close();
      process.exit(0);
    } catch {
      process.exit(1);
    }
  });
}
console.log(
  await app.listen({
    port: Number(process.env.PORT || 3001),
    host: "127.0.0.1",
  }),
);
