import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { once } from "node:events";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

async function start(t, env = {}) {
  const dir = mkdtempSync(join(tmpdir(), "forma-"));
  const child = spawn(process.execPath, ["server.js"], {
    env: {
      ...process.env,
      CAPTCHA_SECRET: "",
      CAPTCHA_URL: "",
      PORT: "0",
      DATA_DIR: dir,
      ...env,
    },
  });
  t.after(async () => {
    if (child.exitCode === null) {
      child.kill();
      await once(child, "exit");
    }
    rmSync(dir, { recursive: true, force: true });
  });
  const url = await new Promise((resolve) => {
    let buffer = "";
    child.stdout.on("data", (chunk) => {
      buffer += chunk;
      const line = buffer.split(/\r?\n/).find((l) => /^https?:\/\//.test(l));
      if (line) resolve(line.trim());
    });
  });
  return { url, dir };
}

test("Заявки и доступ к админке", async (t) => {
  const { url, dir } = await start(t);
  const health = await fetch(url + "/api/health");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok" });
  for (const path of ["/api/auth", "/api/leads"])
    assert.equal((await fetch(url + path)).status, 401);
  const submit = (phone, extra = {}) =>
    fetch(url + "/api/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Тест",
        phone,
        note: "80 м²",
        ...extra,
      }),
    });
  assert.equal((await submit("123")).status, 400);
  assert.equal((await submit("+7 (900) 000-00-00", { kind: "Нет" })).status, 400);
  assert.equal(
    (await submit("+7 (900) 000-00-00", { area: 5 })).status,
    400,
  );
  assert.equal(
    (await submit("+7 (900) 000-00-00", { area: 1.5 })).status,
    400,
  );
  assert.equal(
    (await submit("+7 (900) 000-00-00", { unknown: 1 })).status,
    400,
  );
  assert.equal(
    (
      await submit("+7 (900) 000-00-00", {
        kind: "Комплексный",
        area: 86,
      })
    ).status,
    201,
  );
  const password = readFileSync(join(dir, "admin-access.txt"), "utf8").trim();
  assert.match(password, /^[a-f0-9]{32}$/);
  const login = (pw, extra = {}) =>
    fetch(url + "/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...extra },
      body: JSON.stringify({ login: "admin", password: pw }),
    });
  assert.equal((await login("wrong")).status, 401);
  const session = await login(password);
  assert.equal(session.status, 204);
  const setCookie = session.headers.get("set-cookie");
  for (const part of [
    "forma_session=",
    "HttpOnly",
    "SameSite=Strict",
    "Path=/api",
    "Max-Age=28800",
  ])
    assert.ok(setCookie.includes(part), part);
  assert.ok(!setCookie.includes("Secure"));
  const headers = { Cookie: setCookie.split(";")[0] };
  assert.equal((await fetch(url + "/api/auth", { headers })).status, 204);
  assert.equal((await fetch(url + "/")).status, 404);
  const leadsRes = await fetch(url + "/api/leads", { headers });
  assert.equal(leadsRes.headers.get("x-frame-options"), "DENY");
  assert.equal(leadsRes.headers.get("x-content-type-options"), "nosniff");
  assert.equal(leadsRes.headers.get("referrer-policy"), "no-referrer");
  assert.equal(leadsRes.headers.get("cache-control"), "no-store");
  assert.ok(
    leadsRes.headers
      .get("content-security-policy")
      .includes("frame-ancestors 'none'"),
  );
  assert.equal(leadsRes.headers.get("strict-transport-security"), null);
  const rows = await leadsRes.json();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].note, "80 м²");
  assert.equal(rows[0].status, "new");
  assert.equal(rows[0].kind, "Комплексный");
  assert.equal(rows[0].area, 86);
  const change = (id, status, auth = {}) =>
    fetch(url + "/api/leads/" + id, {
      method: "PATCH",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  assert.equal((await change(1, "done")).status, 401);
  assert.equal((await change(1, "bad", headers)).status, 400);
  assert.equal((await change("abc", "done", headers)).status, 400);
  assert.equal((await change("1 OR 1=1", "done", headers)).status, 400);
  assert.equal((await change(999, "done", headers)).status, 404);
  assert.equal((await change(1, "done", headers)).status, 204);
  assert.equal(
    (await (await fetch(url + "/api/leads", { headers })).json())[0].status,
    "done",
  );
  const del = (id, auth = {}) =>
    fetch(url + "/api/leads/" + id, { method: "DELETE", headers: auth });
  assert.equal((await del(1)).status, 401);
  assert.equal((await del("abc", headers)).status, 400);
  assert.equal((await del(999, headers)).status, 404);
  assert.equal((await del(1, headers)).status, 204);
  assert.equal((await (await fetch(url + "/api/leads", { headers })).json()).length, 0);
  assert.equal((await del(1, headers)).status, 404);

  // За HTTPS-прокси: Secure-cookie и HSTS; переданный снаружи протокол — https
  const secure = await login(password, { "X-Forwarded-Proto": "https" });
  assert.equal(secure.status, 204);
  assert.ok(secure.headers.get("set-cookie").includes("Secure"));
  assert.ok(
    secure.headers
      .get("strict-transport-security")
      .includes("max-age=31536000"),
  );

  await fetch(url + "/api/logout", { method: "POST", headers });
  assert.equal((await fetch(url + "/api/leads", { headers })).status, 401);
});

test("Лимиты частоты входа и заявок", async (t) => {
  const { url } = await start(t);
  const wrong = () =>
    fetch(url + "/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login: "admin", password: "wrong" }),
    });
  for (let i = 0; i < 10; i++) assert.equal((await wrong()).status, 401);
  const blockedLogin = await wrong();
  assert.equal(blockedLogin.status, 429);
  assert.ok(Number(blockedLogin.headers.get("retry-after")) > 0);

  const submit = (i) =>
    fetch(url + "/api/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Тест",
        phone: "+7 900 000-00-" + String(i).padStart(2, "0"),
      }),
    });
  for (let i = 1; i <= 15; i++) assert.equal((await submit(i)).status, 201);
  const blockedRequest = await submit(16);
  assert.equal(blockedRequest.status, 429);
  assert.ok(Number(blockedRequest.headers.get("retry-after")) > 0);
});

test("Проверка капчи SmartCaptcha на сервере", async (t) => {
  const calls = [];
  const mock = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      const params = new URLSearchParams(body);
      calls.push({
        path: req.url,
        secret: params.get("secret"),
        token: params.get("token"),
        ip: params.get("ip"),
      });
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({
          status: params.get("token") === "good-token" ? "ok" : "failed",
          message: "",
        }),
      );
    });
  });
  mock.listen(0, "127.0.0.1");
  await once(mock, "listening");
  t.after(() => {
    mock.closeAllConnections();
    return new Promise((resolve) => mock.close(resolve));
  });
  const { port } = mock.address();
  const { url, dir } = await start(t, {
    CAPTCHA_SECRET: "test-secret",
    CAPTCHA_URL: `http://127.0.0.1:${port}/validate`,
  });
  const submit = (extra = {}) =>
    fetch(url + "/api/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Тест",
        phone: "+7 900 000-00-01",
        ...extra,
      }),
    });
  assert.equal((await submit()).status, 403);
  assert.equal(calls.length, 0);
  assert.equal((await submit({ captchaToken: "bad-token" })).status, 403);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0], {
    path: "/validate",
    secret: "test-secret",
    token: "bad-token",
    ip: "127.0.0.1",
  });
  assert.equal((await submit({ captchaToken: "good-token" })).status, 201);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].token, "good-token");

  const password = readFileSync(join(dir, "admin-access.txt"), "utf8").trim();
  const session = await fetch(url + "/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login: "admin", password }),
  });
  const rows = await (
    await fetch(url + "/api/leads", {
      headers: { Cookie: session.headers.get("set-cookie").split(";")[0] },
    })
  ).json();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].phone, "+7 900 000-00-01");
});
