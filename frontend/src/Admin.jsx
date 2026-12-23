import { useEffect, useState } from "react";
import Logo from "./Logo";

const paths = {
  arrow: "M4 12h15m-6-6 6 6-6 6",
  eye: "M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  hidden: "M3 3l18 18M9 5Q16 3 22 12l-3 4M5 8l-3 4Q8 21 15 19",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6",
  refresh: "M21 4v6h-6M3 20v-6h6M21 10A9 9 0 0 0 4 8M3 14a9 9 0 0 0 17 2",
  exit: "M10 3H3v18h7M9 12h13m-5-5 5 5-5 5",
  inbox:
    "M3 14l4-10h10l4 10v6H3ZM3 14h6l1 2h4l1-2h6",
  download: "M12 3v12m-5-5 5 5 5-5M4 20h16",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  check: "m4.5 12.5 4.5 4.5L19.5 6.5",
  close: "M5 5l14 14M19 5 5 19",
  phone:
    "M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z",
  sparkle:
    "m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z",
};
function Icon({ name }) {
  return (
    <svg className="ad-icon" aria-hidden="true" viewBox="0 0 24 24">
      <path d={paths[name]} />
    </svg>
  );
}
const statuses = { new: "Новая", working: "В работе", done: "Закрыта" };
const filters = {
  all: "Все",
  new: "Новые",
  working: "В работе",
  done: "Закрытые",
};
function formatDate(value) {
  const parsed = new Date((value || "").replace(" ", "T") + "Z");
  if (Number.isNaN(parsed.getTime())) return value || "";
  return parsed.toLocaleString("ru-RU", {
    dateStyle: "short",
    timeStyle: "short",
  });
}
function exportCsv(rows) {
  const head = [
    "№",
    "Дата",
    "Имя",
    "Телефон",
    "Тип ремонта",
    "Площадь, м²",
    "Комментарий",
    "Статус",
  ];
  const cell = (value) => {
    let text = String(value ?? "");
    // A leading = or @ would run as a formula when the CSV is opened in Excel.
    if (/^[=@\t\r]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  };
  const lines = [
    head.map(cell).join(";"),
    ...rows.map((r) =>
      [
        r.id,
        formatDate(r.created),
        r.name,
        r.phone,
        r.kind || "",
        r.area || "",
        r.note || "",
        statuses[r.status] || r.status,
      ]
        .map(cell)
        .join(";"),
    ),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `zayavki-forma-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  // Revoking right after click can cancel the blob download in Chrome.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Login({ onLogin, busy }) {
  const [show, setShow] = useState(false);
  return (
    <main className="ad-login">
      <aside className="ad-login-visual">
        <div className="ad-login-visual-top">
          <Logo />
          <span className="ad-chip">Кабинет администратора</span>
        </div>
        <div className="ad-login-visual-body">
          <div className="ad-eyebrow">Форма / заявки</div>
          <h1>Все обращения клиентов — в одном месте</h1>
          <p>
            Следите за новыми заявками, меняйте статусы и экспортируйте список
            для работы. Доступ только для администратора.
          </p>
          <ul className="ad-login-points">
            <li>
              <Icon name="check" />
              Заявки с сайта и калькулятора
            </li>
            <li>
              <Icon name="check" />
              Статусы, поиск и экспорт в CSV
            </li>
            <li>
              <Icon name="check" />
              Сеанс автоматически завершается
            </li>
          </ul>
        </div>
        <div className="ad-login-visual-foot">
          <span>Демонстрационный сайт</span>
          <span>© 2026 Форма</span>
        </div>
      </aside>
      <div className="ad-login-panel">
        <div className="ad-login-mobile-logo">
          <Logo />
        </div>
        <a className="ad-back" href="/">
          <Icon name="arrow" />
          На сайт
        </a>
        <div className="ad-login-box">
          <div className="ad-eyebrow">Форма / Админка</div>
          <h2>Вход в кабинет</h2>
          <p className="ad-login-sub">
            Войдите, чтобы работать с заявками клиентов.
          </p>
          <form
            className="ad-login-form"
            onSubmit={(e) => {
              e.preventDefault();
              onLogin(Object.fromEntries(new FormData(e.currentTarget)));
            }}
          >
            <label className="ad-field">
              <span>Логин</span>
              <input
                id="login"
                name="login"
                autoComplete="username"
                required
                placeholder="Ваш логин"
              />
            </label>
            <label className="ad-field">
              <span>Пароль</span>
              <div className="ad-password">
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Введите пароль"
                  required
                />
                <button
                  type="button"
                  className="ad-eye"
                  aria-label={show ? "Скрыть пароль" : "Показать пароль"}
                  onClick={() => setShow(!show)}
                >
                  <Icon name={show ? "hidden" : "eye"} />
                </button>
              </div>
            </label>
            <button type="submit" className="btn ad-login-submit" disabled={busy}>
              {busy ? "Входим…" : "Войти"}
              {!busy && <Icon name="arrow" />}
            </button>
          </form>
          <p className="ad-login-note">
            Пароль администратора хранится на сервере в файле
            backend/data/admin-access.txt.
          </p>
        </div>
      </div>
    </main>
  );
}

export default function Admin() {
  const [rows, setRows] = useState(undefined);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function loadLeads() {
    const res = await fetch("/api/leads");
    if (res.status === 401) {
      setRows(null);
      return;
    }
    if (!res.ok) throw Error();
    setRows(await res.json());
  }
  async function request(url, body, method) {
    if (busy) return;
    setBusy(true);
    setError("");
    const verb = method || (body ? "POST" : "GET");
    try {
      const res = await fetch(url, {
        method: verb,
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body ? JSON.stringify(body) : undefined,
      });
      if (res.status === 401) {
        setRows(null);
        if (url === "/api/login") setError("Неверный логин или пароль");
        else if (rows) setError("Сеанс завершён. Войдите снова.");
        return;
      }
      if (res.status === 429) {
        setError("Слишком много попыток. Попробуйте через несколько минут.");
        return;
      }
      if (res.status === 404) {
        setError("Заявка уже удалена или не найдена.");
        await loadLeads();
        return;
      }
      if (!res.ok) throw Error();
      if (url === "/api/logout") {
        setRows(null);
        return;
      }
      if (verb === "GET" && url === "/api/leads") {
        setRows(await res.json());
        return;
      }
      await loadLeads();
    } catch {
      if (rows === undefined) setRows(null);
      setError("Не удалось выполнить запрос. Попробуйте ещё раз.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    document.title = "Форма · Кабинет администратора";
    request("/api/leads");
  }, []);
  return (
    <div className="admin" aria-busy={busy}>
      {rows === undefined ? (
        <div className="ad-loading" role="status">
          <Logo />
          <span>Загружаем кабинет…</span>
        </div>
      ) : rows ? (
        <Dashboard rows={rows} request={request} busy={busy} />
      ) : (
        <Login busy={busy} onLogin={(data) => request("/api/login", data)} />
      )}
      {error && (
        <button
          type="button"
          role="alert"
          className="ad-toast"
          onClick={() => setError("")}
        >
          {error}
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}

function Dashboard({ rows, request, busy }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [confirmId, setConfirmId] = useState(null);
  const query = search.toLowerCase().trim();
  const visible = rows.filter(
    (r) =>
      (filter === "all" || filter === r.status) &&
      ([r.name, r.phone, r.note, r.kind, r.area, "#" + r.id]
        .join(" ")
        .toLowerCase()
        .includes(query) ||
        (/^[+0-9 ()-]*\d[+0-9 ()-]*$/.test(query) &&
          r.phone.replace(/\D/g, "").includes(query.replace(/\D/g, "")))),
  );
  const count = (status) => rows.filter((r) => r.status === status).length;
  const cards = [
    { key: "all", label: "Всего заявок", value: rows.length },
    { key: "new", label: "Новые", value: count("new") },
    { key: "working", label: "В работе", value: count("working") },
    { key: "done", label: "Закрытые", value: count("done") },
  ];
  return (
    <div className="ad-desk">
      <header className="ad-header">
        <div className="ad-wrap ad-header-row">
          <Logo />
          <nav className="ad-header-nav" aria-label="Навигация админки">
            <a className="ad-site-link" href="/">
              На сайт ↗
            </a>
            <button
              type="button"
              className="ad-logout"
              onClick={() => request("/api/logout", {})}
            >
              <Icon name="exit" />
              Выйти
            </button>
          </nav>
        </div>
      </header>
      <main className="ad-wrap ad-workspace">
        <div className="ad-title-row">
          <div>
            <div className="ad-eyebrow">Кабинет администратора</div>
            <h1>
              Заявки <span>{rows.length}</span>
            </h1>
          </div>
          <div className="ad-title-actions">
            <button
              type="button"
              className="ad-tool-btn"
              disabled={busy}
              onClick={() => request("/api/leads")}
            >
              <Icon name="refresh" />
              Обновить
            </button>
            <button
              type="button"
              className="btn ad-export-btn"
              disabled={!visible.length}
              onClick={() => exportCsv(visible)}
              title="Скачать показанные заявки в CSV"
            >
              <Icon name="download" />
              Экспорт CSV
            </button>
          </div>
        </div>
        <div className="ad-stats">
          {cards.map((card) => (
            <button
              key={card.key}
              type="button"
              className={
                filter === card.key ? "ad-stat active" : "ad-stat"
              }
              aria-pressed={filter === card.key}
              onClick={() => setFilter(card.key)}
            >
              <span>{card.label}</span>
              <b>{card.value}</b>
            </button>
          ))}
        </div>
        <div className="ad-toolbar">
          <div className="ad-tabs" role="group" aria-label="Фильтр по статусу">
            {Object.entries(filters).map(([key, title]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                className={filter === key ? "active" : ""}
                onClick={() => setFilter(key)}
              >
                {title}
                {key !== "all" && <small>{count(key)}</small>}
              </button>
            ))}
          </div>
          <div className="ad-search">
            <Icon name="search" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Поиск заявок"
              placeholder="Имя, телефон, комментарий, ЖК…"
            />
          </div>
        </div>
        <div className="ad-records">
          <div className="ad-record ad-record-head" aria-hidden="true">
            <span>Заявка</span>
            <span>Клиент</span>
            <span>Детали</span>
            <span>Статус</span>
          </div>
          {visible.map((r) => (
            <article key={r.id} className="ad-record ad-lead">
              <div className="ad-cell ad-id">
                <strong>№ {r.id}</strong>
                <time>{formatDate(r.created)}</time>
              </div>
              <div className="ad-cell ad-client">
                <strong>{r.name}</strong>
                <a href={"tel:" + r.phone}>
                  <Icon name="phone" />
                  {r.phone}
                </a>
              </div>
              <div className="ad-cell ad-details">
                <p>{r.note || "Без комментария"}</p>
                {(r.kind || r.area) && (
                  <div className="ad-tags">
                    {r.kind && <span className="ad-tag">{r.kind}</span>}
                    {r.area ? (
                      <span className="ad-tag ad-tag-area">
                        {r.area} м²
                      </span>
                    ) : null}
                  </div>
                )}
              </div>
              <div className="ad-cell ad-row-actions">
                <select
                  aria-label={"Статус заявки " + r.id}
                  className={"ad-status " + r.status}
                  value={r.status}
                  disabled={busy}
                  onChange={(e) =>
                    request(
                      "/api/leads/" + r.id,
                      { status: e.target.value },
                      "PATCH",
                    )
                  }
                >
                  {Object.entries(statuses).map(([key, title]) => (
                    <option key={key} value={key}>
                      {title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={
                    confirmId === r.id ? "ad-del confirm" : "ad-del"
                  }
                  aria-label={
                    confirmId === r.id
                      ? "Подтвердить удаление заявки " + r.id
                      : "Удалить заявку " + r.id
                  }
                  disabled={busy}
                  onClick={() => {
                    if (confirmId === r.id) {
                      setConfirmId(null);
                      request("/api/leads/" + r.id, null, "DELETE");
                    } else {
                      setConfirmId(r.id);
                    }
                  }}
                >
                  {confirmId === r.id ? (
                    "Удалить?"
                  ) : (
                    <Icon name="trash" />
                  )}
                </button>
              </div>
            </article>
          ))}
          {!visible.length && (
            <div className="ad-empty">
              <Icon name={rows.length ? "search" : "inbox"} />
              <h3>{rows.length ? "Ничего не найдено" : "Заявок пока нет"}</h3>
              {rows.length ? (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setFilter("all");
                    setSearch("");
                  }}
                >
                  Сбросить фильтры
                </button>
              ) : (
                <p>Здесь появятся обращения из формы на сайте.</p>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
