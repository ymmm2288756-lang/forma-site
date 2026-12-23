const img = (file) => import.meta.env.BASE_URL + "img/" + file;

const STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === "1";

import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import {
  company,
  stats,
  services,
  extras,
  projects,
  steps,
  benefits,
  reviews,
  faq,
  money,
} from "./data";

const CAPTCHA_SITEKEY = import.meta.env.VITE_CAPTCHA_SITEKEY || "";
let captchaLoader;
function loadCaptcha() {
  if (window.smartCaptcha) return Promise.resolve();
  if (!captchaLoader) {
    captchaLoader = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://smartcaptcha.yandexcloud.net/captcha.js";
      script.async = true;
      script.onload = resolve;
      script.onerror = () => {
        captchaLoader = null;
        script.remove();
        reject(new Error("captcha script"));
      };
      document.head.append(script);
    });
  }
  return captchaLoader;
}

const iconPaths = {
  arrow: "M4 12h15m-6-6 6 6-6 6",
  check: "m4.5 12.5 4.5 4.5L19.5 6.5",
  phone:
    "M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M5 5l14 14M19 5 5 19",
  chat: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
  ruler: "m3 17 14-14 4 4L7 21zM8 12l2 2M11 9l2 2M14 6l2 2",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  hammer:
    "m14 4 6 6-3 3-2-2-7 7 1 3-2 2-4-4 2-2 3 1 7-7-2-2z",
  brush:
    "M15 4c2 3 2 6 0 9l-3-3c3-2 3-4 3-6ZM11 11l2 2-6 6-3 1 1-3z",
  key: "M14 4a5 5 0 1 0-3.6 8.4L4 19v1h3v-2h2v-2h2l1-1a5 5 0 0 0 2-11ZM16.5 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z",
  shield: "M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Zm-3.5 9 2.5 2.5 4.5-5",
  calendar: "M4 6h16v15H4zM8 3v5M16 3v5M4 11h16",
  camera:
    "M3 8h4l2-3h6l2 3h4v12H3zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
  team:
    "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20c0-4 2.5-6 6-6s6 2 6 6M17 11a2.5 2.5 0 1 0 0-5M16 14c3.2.2 5 2 5 6",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  sparkle:
    "m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM14.8 10a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 0 1 5.6 0Z",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
};

function Icon({ name }) {
  return (
    <svg className="icon" aria-hidden="true" viewBox="0 0 24 24">
      <path d={iconPaths[name]} />
    </svg>
  );
}

function Eyebrow({ children }) {
  return (
    <div className="eyebrow">
      <span className="eyebrow-line" aria-hidden="true" />
      {children}
    </div>
  );
}

function SectionHead({ eyebrow, title, text, action }) {
  return (
    <div className="section-head reveal">
      <div>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2>{title}</h2>
      </div>
      {(text || action) && (
        <div className="section-head-side">
          {text && <p>{text}</p>}
          {action}
        </div>
      )}
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("menu-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("menu-open");
    };
  }, [open]);
  const close = () => setOpen(false);
  return (
    <>
      <a className="skip-link" href="#content">
        Перейти к содержанию
      </a>
      <header className={scrolled ? "site-header scrolled" : "site-header"}>
        <div className="wrap header-row">
          <Logo href="/" />
          <nav
            id="primary-nav"
            className={open ? "main-nav open" : "main-nav"}
            aria-label="Основная навигация"
          >
            <div className="nav-mobile-head">
              <Logo href="/" />
              <button
                type="button"
                className="icon-btn"
                aria-label="Закрыть меню"
                onClick={close}
              >
                <Icon name="close" />
              </button>
            </div>
            <a href="#services" onClick={close}>
              Услуги
            </a>
            <a href="#projects" onClick={close}>
              Проекты
            </a>
            <a href="#calc" onClick={close}>
              Калькулятор
            </a>
            <a href="#process" onClick={close}>
              Этапы
            </a>
            <a href="#reviews" onClick={close}>
              Отзывы
            </a>
            <a href="#faq" onClick={close}>
              Вопросы
            </a>
            <a className="nav-phone" href={company.phoneHref}>
              {company.phone}
            </a>
            <a className="btn nav-cta" href="#contact" onClick={close}>
              Вызвать замерщика
            </a>
          </nav>
          <div className="header-actions">
            <a className="header-phone" href={company.phoneHref}>
              <Icon name="phone" />
              <span>{company.phone}</span>
            </a>
            <a className="btn btn-small header-cta" href="#contact">
              Вызвать замерщика
            </a>
            <button
              id="menu"
              type="button"
              className="menu-btn"
              aria-label={open ? "Закрыть меню" : "Открыть меню"}
              aria-controls="primary-nav"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <Icon name={open ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div className="nav-backdrop" onClick={close} aria-hidden="true" />
      )}
    </>
  );
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <Eyebrow>Ремонт квартир под ключ · {company.city}</Eyebrow>
          <h1>
            Ремонт, в котором
            <br />
            <em>всё понятно</em> до старта.
          </h1>
          <p className="lead">
            Ведём квартиру от замера до финальной уборки: фиксируем смету и
            сроки в договоре, присылаем фотоотчёты каждую неделю и даём
            гарантию 2 года.
          </p>
          <div className="hero-actions">
            <a className="btn btn-lg" href="#calc">
              Рассчитать стоимость <Icon name="arrow" />
            </a>
            <a className="btn btn-ghost btn-lg" href="#projects">
              Смотреть проекты
            </a>
          </div>
          <div className="hero-proof">
            <span className="stars" aria-label="Средняя оценка 4,9 из 5">
              ★★★★★
            </span>
            <p>
              <b>4,9 из 5</b> — средняя оценка клиентов после приёмки
            </p>
          </div>
        </div>
        <div className="hero-visual">
          <figure className="hero-photo">
            <img
              src={img("hero.webp")}
              alt="Светлая гостиная с диваном, креслами и растениями после ремонта"
              width="1400"
              height="933"
              fetchPriority="high"
            />
          </figure>
          <div className="hero-card hero-card-top">
            <span className="hero-card-icon">
              <Icon name="file" />
            </span>
            <div>
              <b>Смета за 24 часа</b>
              <span>после бесплатного замера</span>
            </div>
          </div>
          <div className="hero-card hero-card-bottom">
            <b className="hero-card-num">2 года</b>
            <div>
              <b>гарантия на работы</b>
              <span>закреплена в договоре</span>
            </div>
          </div>
        </div>
      </div>
      <div className="wrap">
        <dl className="stats">
          {stats.map((s) => (
            <div key={s.label} className="stat">
              <dt>{s.value}</dt>
              <dd>{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Services({ setKind }) {
  return (
    <section className="section section-sand" id="services">
      <div className="wrap">
        <SectionHead
          eyebrow="Виды ремонта"
          title="Под ключ — это когда всё на нас"
          text="Вы выбираете объём, а мы собираем команду, график, материалы и отвечаем за результат по договору."
        />
        <div className="services-grid">
          {services.map((service, i) => (
            <article key={service.id} className="service-card reveal">
              <div className="service-top">
                <span className="service-num">0{i + 1}</span>
                <span className="service-term">
                  <Icon name="clock" />
                  {service.term}
                </span>
              </div>
              <h3>{service.name}</h3>
              <p>{service.summary}</p>
              <ul className="checks">
                {service.features.map((item) => (
                  <li key={item}>
                    <Icon name="check" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="service-foot">
                <div>
                  <small>от</small>
                  <b>{money(service.price)}</b>
                  <small>/ м²</small>
                </div>
                <a
                  href="#calc"
                  className="round-link"
                  aria-label={`Рассчитать ${service.name.toLowerCase()} ремонт`}
                  onClick={() => setKind(i)}
                >
                  <Icon name="arrow" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Projects({ onOpen }) {
  const filters = ["Все", ...services.map((s) => s.name)];
  const [filter, setFilter] = useState("Все");
  const visible =
    filter === "Все"
      ? projects
      : projects.filter((project) => project.type === filter);
  return (
    <section className="section" id="projects">
      <div className="wrap">
        <SectionHead
          title="Проекты, которые уже сданы"
          text="Реальные планировки и сметы из нашей практики. Нажмите на проект, чтобы посмотреть детали и состав работ."
        />
        <div className="filters" role="group" aria-label="Фильтр проектов">
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              className={filter === name ? "filter active" : "filter"}
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
            >
              {name}
              <span>
                {name === "Все"
                  ? projects.length
                  : projects.filter((p) => p.type === name).length}
              </span>
            </button>
          ))}
        </div>
        <div className="projects-grid">
          {visible.map((project) => (
            <article key={project.id} className="project-card reveal">
              <button
                type="button"
                className="project-open"
                onClick={() => onOpen(project)}
                aria-label={`Открыть проект ${project.title}, ${project.area} м²`}
              >
                <div className="project-media">
                  <img
                    src={project.image}
                    alt={project.alt}
                    loading="lazy"
                    width="700"
                    height="467"
                  />
                  <span className="badge">{project.type}</span>
                  <span className="project-zoom">
                    <Icon name="arrow" />
                  </span>
                </div>
                <div className="project-info">
                  <h3>{project.title}</h3>
                  <p>
                    {project.area} м² · {project.rooms} · {project.term}
                  </p>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectDialog({ project, onClose, onChoose }) {
  const ref = useRef(null);
  const returnFocus = useRef(null);
  useEffect(() => {
    returnFocus.current = document.activeElement;
    ref.current.showModal();
    return () => {
      const el = returnFocus.current;
      if (el && el.isConnected) el.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="project-dialog"
      onClose={onClose}
      aria-labelledby="project-dialog-title"
    >
      <button
        type="button"
        className="dialog-close"
        aria-label="Закрыть проект"
        onClick={() => ref.current.close()}
      >
        <Icon name="close" />
      </button>
      <div className="dialog-media">
        <img src={project.image} alt={project.alt} />
        <span className="badge">{project.type}</span>
      </div>
      <div className="dialog-body">
        <Eyebrow>Проект · {project.rooms}</Eyebrow>
        <h3 id="project-dialog-title">{project.title}</h3>
        <p>{project.description}</p>
        <dl className="dialog-specs">
          <div>
            <dt>Площадь</dt>
            <dd>{project.area} м²</dd>
          </div>
          <div>
            <dt>Комнат</dt>
            <dd>{project.rooms}</dd>
          </div>
          <div>
            <dt>Срок</dt>
            <dd>{project.term}</dd>
          </div>
          <div>
            <dt>Тип</dt>
            <dd>{project.type}</dd>
          </div>
        </dl>
        <h4>Что сделали</h4>
        <ul className="checks">
          {project.scope.map((item) => (
            <li key={item}>
              <Icon name="check" />
              {item}
            </li>
          ))}
        </ul>
        <a
          className="btn btn-lg"
          href="#contact"
          onClick={() => {
            onChoose(project);
            returnFocus.current = document.getElementById("name");
            ref.current.close();
          }}
        >
          Хочу такой ремонт <Icon name="arrow" />
        </a>
      </div>
    </dialog>
  );
}

function Calculator({ kind, setKind, addNote }) {
  const [area, setArea] = useState("60");
  const [picked, setPicked] = useState([]);
  const areaNum = Number(area);
  const valid = Number.isInteger(areaNum) && areaNum >= 10 && areaNum <= 300;
  const service = services[kind];
  const available = extras.filter((item) => item.includedIn !== service.id);
  const active = available.filter((item) => picked.includes(item.id));
  const perM2 =
    service.price + active.reduce((sum, item) => sum + item.price, 0);
  const total = valid ? areaNum * perM2 : 0;
  function toggleExtra(id) {
    setPicked((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }
  function estimate(e) {
    if (!valid) {
      e.preventDefault();
      document.getElementById("area").focus();
      return;
    }
    const parts = [`${service.name} ремонт, ${areaNum} м²`];
    if (active.length)
      parts.push(
        "опции: " + active.map((item) => item.name.toLowerCase()).join(", "),
      );
    parts.push("предварительно " + money(total));
    addNote(parts.join(" · "));
  }
  return (
    <section className="section section-calc" id="calc">
      <div className="wrap calc-grid">
        <div className="calc-copy reveal">
          <h2>Посчитайте бюджет за минуту</h2>
          <p className="section-lead">
            Укажите площадь, тип ремонта и дополнительные работы. Калькулятор
            покажет ориентир по стоимости работ — материалы обсудим отдельно
            после замера.
          </p>
          <ul className="calc-points">
            <li>
              <Icon name="check" />
              Смета по позициям за 24 часа после замера
            </li>
            <li>
              <Icon name="check" />
              Цена в договоре не меняется без вашего согласия
            </li>
            <li>
              <Icon name="check" />
              Материалы закупаем по ведомости и передаём чеки
            </li>
          </ul>
          <p className="calc-note">
            Расчёт демонстрационный и не является публичной офертой. Точная
            стоимость — после осмотра квартиры.
          </p>
        </div>
        <div className="calc-panel reveal">
          <fieldset className="calc-field">
            <legend>Тип ремонта</legend>
            <div className="kind-grid">
              {services.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className={kind === i ? "kind active" : "kind"}
                  aria-pressed={kind === i}
                  onClick={() => setKind(i)}
                >
                  <span>{item.name}</span>
                  <small>от {money(item.price)}/м²</small>
                </button>
              ))}
            </div>
          </fieldset>
          <div className="calc-area">
            <div className="calc-area-label">
              <label htmlFor="area">Площадь квартиры</label>
              <div className="area-input">
                <input
                  id="area"
                  type="number"
                  inputMode="numeric"
                  min="10"
                  max="300"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
                <span>м²</span>
              </div>
            </div>
            <input
              type="range"
              min="10"
              max="300"
              step="1"
              value={valid ? areaNum : 10}
              onChange={(e) => setArea(e.target.value)}
              aria-label="Площадь в квадратных метрах"
              id="slider"
            />
            <div className="range-labels" aria-hidden="true">
              <span>10 м²</span>
              <span>300 м²</span>
            </div>
          </div>
          <fieldset className="calc-field">
            <legend>Дополнительные работы</legend>
            <div className="extra-list">
              {available.map((item) => (
                <label
                  key={item.id}
                  className={
                    picked.includes(item.id) ? "extra active" : "extra"
                  }
                >
                  <input
                    type="checkbox"
                    checked={picked.includes(item.id)}
                    onChange={() => toggleExtra(item.id)}
                  />
                  <span className="extra-box" aria-hidden="true">
                    <Icon name="check" />
                  </span>
                  <span className="extra-text">
                    <b>{item.name}</b>
                    <small>{item.hint}</small>
                  </span>
                  <span className="extra-price">+{money(item.price)}/м²</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="calc-result">
            <div>
              <span>Ориентировочная стоимость работ</span>
              <output id="total" htmlFor="area kind" aria-live="polite">
                {valid ? money(total) : "Введите 10–300 м²"}
              </output>
              {valid && (
                <small>
                  {money(perM2)} за м² · {service.name.toLowerCase()} ремонт
                  {active.length ? ` + ${active.length} опц.` : ""}
                </small>
              )}
            </div>
            <a
              className="btn btn-lg"
              href="#contact"
              id="estimate"
              onClick={estimate}
            >
              Получить смету <Icon name="arrow" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Process() {
  const stepIcons = ["chat", "ruler", "file", "hammer", "brush", "key"];
  return (
    <section className="section section-dark" id="process">
      <div className="wrap">
        <SectionHead
          title="Шесть этапов — и ключи у вас"
          text="Каждый этап заканчивается приёмкой и понятным отчётом. Вы всегда знаете, что происходит на площадке и сколько это стоит."
        />
        <ol className="steps-grid">
          {steps.map((step, i) => (
            <li key={step.title} className="step-card reveal">
              <div className="step-top">
                <span className="step-num">0{i + 1}</span>
                <span className="step-icon">
                  <Icon name={stepIcons[i]} />
                </span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="section" id="about">
      <div className="wrap about-grid">
        <div className="about-visual reveal">
          <img
            src={img("project-05.webp")}
            alt="Светлая гостиная с диваном и растениями после комплексного ремонта"
            loading="lazy"
            width="700"
            height="467"
          />
          <div className="about-badge">
            <span className="hero-card-icon">
              <Icon name="camera" />
            </span>
            <div>
              <b>Фотоотчёт каждую неделю</b>
              <span>в удобном мессенджере</span>
            </div>
          </div>
        </div>
        <div className="about-copy reveal">
          <h2>Отвечаем за результат, а не за часы на объекте</h2>
          <p className="section-lead">
            У нас свои мастера и прорабы, а каждый объект ведёт один менеджер.
            Поэтому вам не нужно разбираться в строительных терминах и
            контролировать каждый шаг.
          </p>
          <div className="benefits-grid">
            {benefits.map((item) => (
              <article key={item.title} className="benefit">
                <span className="benefit-icon">
                  <Icon name={item.icon} />
                </span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
          <a className="btn" href="#contact">
            Обсудить проект <Icon name="arrow" />
          </a>
        </div>
      </div>
    </section>
  );
}

function Reviews() {
  return (
    <section className="section section-sand" id="reviews">
      <div className="wrap">
        <SectionHead
          title="Что говорят клиенты"
          text="Собрали впечатления после приёмки квартир. Имена не публикуем — рассказываем, в каком проекте был ремонт."
          action={
            <div className="rating-pill">
              <b>4,9</b>
              <span>
                <span className="stars" aria-hidden="true">
                  ★★★★★
                </span>
                средняя оценка
              </span>
            </div>
          }
        />
        <div className="reviews-grid">
          {reviews.map((review) => (
            <article key={review.author} className="review-card reveal">
              <div className="stars" aria-label="Оценка 5 из 5">
                ★★★★★
              </div>
              <blockquote>«{review.text}»</blockquote>
              <footer>
                <b>{review.author}</b>
                <span>{review.meta}</span>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="section" id="faq">
      <div className="wrap faq-grid">
        <div className="faq-copy reveal">
          <h2>Отвечаем на частые вопросы</h2>
          <p className="section-lead">
            Не нашли свой вопрос? Оставьте заявку — перезвоним и спокойно обо
            всём расскажем.
          </p>
          <a className="btn btn-ghost" href="#contact">
            Задать вопрос <Icon name="arrow" />
          </a>
        </div>
        <div className="faq-list reveal">
          {faq.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

const validators = {
  name: (value) => (value.trim() ? "" : "Укажите имя"),
  phone: (value) => {
    if (!value.trim()) return "Укажите телефон";
    return /^([+]7|8)\d{10}$/.test(value.replace(/[ ()-]/g, ""))
      ? ""
      : "Введите номер в формате +7 (999) 123-45-67";
  },
  area: (value) => {
    if (value.trim() === "") return "";
    const areaNum = Number(value);
    return Number.isInteger(areaNum) && areaNum >= 10 && areaNum <= 300
      ? ""
      : "Укажите площадь числом от 10 до 300 м²";
  },
};
const errorAnchors = {
  name: "#name",
  phone: "#phone",
  area: "#form-area",
  consent: "#consent",
};

function Contact({ kind, setKind, note, setNote, onPrivacy }) {
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [sent, setSent] = useState(false);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState({});
  const [captchaReady, setCaptchaReady] = useState(!CAPTCHA_SITEKEY);
  const captchaRef = useRef(null);
  const captchaId = useRef(null);
  const summaryRef = useRef(null);
  const [summarySignal, setSummarySignal] = useState(0);
  const errorList = Object.entries(errors).filter(([, message]) => message);
  useEffect(() => {
    if (summarySignal && summaryRef.current) summaryRef.current.focus();
  }, [summarySignal]);
  useEffect(() => {
    if (!CAPTCHA_SITEKEY) return;
    let cancelled = false;
    loadCaptcha()
      .then(() => {
        if (cancelled || !captchaRef.current || captchaId.current !== null)
          return;
        captchaId.current = window.smartCaptcha.render(captchaRef.current, {
          sitekey: CAPTCHA_SITEKEY,
          hl: "ru",
        });
        setCaptchaReady(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (captchaId.current !== null && window.smartCaptcha) {
        window.smartCaptcha.destroy(captchaId.current);
        captchaId.current = null;
      }
    };
  }, []);
  function report(message, ok = false) {
    setSent(ok);
    setStatus(message);
  }
  function checkField(key, value) {
    setErrors((prev) => {
      const message = validators[key](value);
      if ((prev[key] || "") === message) return prev;
      return { ...prev, [key]: message };
    });
  }
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const next = {
      name: validators.name(String(data.name || "")),
      phone: validators.phone(String(data.phone || "")),
      area: validators.area(String(data.area || "")),
      consent: consent
        ? ""
        : "Подтвердите согласие на обработку персональных данных",
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) {
      setStatus("");
      setSent(false);
      setSummarySignal((n) => n + 1);
      return;
    }
    const areaNum = Number(data.area);
    const hasArea = data.area !== "";
    const payload = {
      name: String(data.name || "").trim(),
      phone: String(data.phone || "").trim(),
      note: String(data.note || "").trim(),
      kind: services[kind].name,
    };
    if (hasArea) payload.area = areaNum;
    if (CAPTCHA_SITEKEY) {
      if (!captchaReady || captchaId.current === null)
        return report(
          "Проверка против роботов не загрузилась. Обновите страницу или позвоните нам.",
        );
      const token = window.smartCaptcha.getResponse(captchaId.current);
      if (!token) return report("Подтвердите, что вы не робот");
      payload.captchaToken = token;
    }
    if (STATIC_DEMO) {
      report(
        "Это статическая демонстрация на GitHub Pages: заявка не отправлена. Форма и админка работают при локальном запуске (npm start).",
      );
      return;
    }
    setPending(true);
    report("Отправляем…");
    try {
      const res = await fetch("/api/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.status === 429) {
        report(
          "Слишком много заявок подряд. Попробуйте позже или позвоните нам.",
        );
        return;
      }
      if (res.status === 403) {
        report(
          "Не удалось пройти проверку. Подтвердите, что вы не робот, и попробуйте снова.",
        );
        return;
      }
      if (!res.ok) throw Error();
      form.reset();
      setNote("");
      setConsent(false);
      setErrors({});
      report(
        "Спасибо! Заявка принята. Перезвоним в течение 15 минут в рабочее время.",
        true,
      );
    } catch {
      report(
        "Не удалось отправить заявку. Проверьте данные и повторите попытку.",
      );
    } finally {
      if (captchaId.current !== null && window.smartCaptcha)
        window.smartCaptcha.reset(captchaId.current);
      setPending(false);
    }
  }
  return (
    <section className="section section-contact" id="contact">
      <div className="wrap contact-grid">
        <div className="contact-copy reveal">
          <Eyebrow>Контакты</Eyebrow>
          <h2>Обсудим ваш ремонт?</h2>
          <p className="section-lead">
            Оставьте заявку — перезвоним в течение 15 минут в рабочее время,
            зададим пару вопросов и подберём удобное время для бесплатного
            замера.
          </p>
          <div className="contact-cards">
            <a className="contact-card" href={company.phoneHref}>
              <span className="contact-icon">
                <Icon name="phone" />
              </span>
              <span>
                <small>Телефон</small>
                <b>{company.phone}</b>
              </span>
            </a>
            <div className="contact-card">
              <span className="contact-icon">
                <Icon name="clock" />
              </span>
              <span>
                <small>Часы работы</small>
                <b>{company.hours}</b>
              </span>
            </div>
            <div className="contact-card">
              <span className="contact-icon">
                <Icon name="pin" />
              </span>
              <span>
                <small>География</small>
                <b>{company.city}</b>
              </span>
            </div>
          </div>
          <ol className="contact-steps">
            <li>
              <b>01</b>Звонок и консультация
            </li>
            <li>
              <b>02</b>Бесплатный замер
            </li>
            <li>
              <b>03</b>Смета за 24 часа
            </li>
          </ol>
        </div>
        <div className="contact-form-wrap reveal">
          <form className="contact-form" onSubmit={submit} noValidate>
            <h3>Оставить заявку</h3>
            {errorList.length > 0 && (
              <div
                className="form-errors"
                role="alert"
                tabIndex={-1}
                ref={summaryRef}
                aria-labelledby="form-errors-title"
              >
                <b id="form-errors-title">Проверьте поля формы:</b>
                <ul>
                  {errorList.map(([key, message]) => (
                    <li key={key}>
                      <a href={errorAnchors[key]}>{message}</a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="form-row">
              <label className={errors.name ? "field invalid" : "field"}>
                <span>Имя *</span>
                <input
                  id="name"
                  name="name"
                  required
                  maxLength="80"
                  autoComplete="name"
                  placeholder="Как к вам обращаться"
                  aria-invalid={errors.name ? "true" : undefined}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  onChange={(e) => {
                    if (errors.name) checkField("name", e.target.value);
                  }}
                  onBlur={(e) => {
                    if (e.target.value.trim())
                      checkField("name", e.target.value);
                  }}
                />
                {errors.name && (
                  <span className="field-error" id="name-error">
                    {errors.name}
                  </span>
                )}
              </label>
              <label className={errors.phone ? "field invalid" : "field"}>
                <span>Телефон *</span>
                <input
                  id="phone"
                  name="phone"
                  required
                  maxLength="30"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+7 (___) ___-__-__"
                  aria-invalid={errors.phone ? "true" : undefined}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                  onChange={(e) => {
                    if (errors.phone) checkField("phone", e.target.value);
                  }}
                  onBlur={(e) => {
                    if (e.target.value.trim())
                      checkField("phone", e.target.value);
                  }}
                />
                {errors.phone && (
                  <span className="field-error" id="phone-error">
                    {errors.phone}
                  </span>
                )}
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                <span>Тип ремонта</span>
                <select
                  id="kind"
                  name="kind"
                  value={kind}
                  onChange={(e) => setKind(Number(e.target.value))}
                >
                  {services.map((service, i) => (
                    <option key={service.id} value={i}>
                      {service.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className={errors.area ? "field invalid" : "field"}>
                <span>Площадь, м²</span>
                <input
                  id="form-area"
                  name="area"
                  type="number"
                  inputMode="numeric"
                  min="10"
                  max="300"
                  placeholder="Например, 60"
                  aria-invalid={errors.area ? "true" : undefined}
                  aria-describedby={errors.area ? "form-area-error" : undefined}
                  onChange={(e) => {
                    if (errors.area) checkField("area", e.target.value);
                  }}
                  onBlur={(e) => checkField("area", e.target.value)}
                />
                {errors.area && (
                  <span className="field-error" id="form-area-error">
                    {errors.area}
                  </span>
                )}
              </label>
            </div>
            <label className="field">
              <span>Комментарий</span>
              <textarea
                id="note"
                name="note"
                rows="4"
                maxLength="600"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Расскажите о квартире, сроках или пожеланиях"
              ></textarea>
            </label>
            {CAPTCHA_SITEKEY && (
              <div className="captcha" ref={captchaRef}></div>
            )}
            <div className="consent-row">
              <label className={errors.consent ? "consent invalid" : "consent"}>
                <input
                  type="checkbox"
                  id="consent"
                  checked={consent}
                  aria-invalid={errors.consent ? "true" : undefined}
                  aria-describedby={errors.consent ? "consent-error" : undefined}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (e.target.checked && errors.consent)
                      setErrors((prev) => ({ ...prev, consent: "" }));
                  }}
                  required
                />
                <span className="consent-box" aria-hidden="true">
                  <Icon name="check" />
                </span>
                <span>Согласен на обработку персональных данных</span>
              </label>
              <button type="button" className="link-btn" onClick={onPrivacy}>
                Политика конфиденциальности
              </button>
              {errors.consent && (
                <p className="field-error" id="consent-error">
                  {errors.consent}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="btn btn-lg form-submit"
              disabled={pending}
            >
              {pending ? "Отправляем…" : "Отправить заявку"}
              {!pending && <Icon name="arrow" />}
            </button>
            <p
              role={status && !sent ? "alert" : "status"}
              className={sent ? "form-status success" : "form-status"}
            >
              {status}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

function PrivacyDialog({ onClose }) {
  const ref = useRef(null);
  const returnFocus = useRef(null);
  useEffect(() => {
    returnFocus.current = document.activeElement;
    ref.current.showModal();
    return () => {
      const el = returnFocus.current;
      if (el && el.isConnected) el.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="privacy-dialog"
      onClose={onClose}
      aria-labelledby="privacy-title"
    >
      <button
        type="button"
        className="dialog-close"
        aria-label="Закрыть политику"
        onClick={() => ref.current.close()}
      >
        <Icon name="close" />
      </button>
      <div className="privacy-body">
        <Eyebrow>Документ</Eyebrow>
        <h3 id="privacy-title">Политика конфиденциальности</h3>
        <p>
          Это демонстрационный сайт. Данные, которые вы оставляете в форме
          (имя, телефон, комментарий, параметры ремонта), сохраняются в
          локальной базе SQLite и используются только для обработки заявки.
        </p>
        <p>
          Мы не передаём контактные данные третьим лицам без вашего согласия.
          Вы можете запросить удаление своей заявки, позвонив по указанному
          телефону.
        </p>
        <p>
          Перед публикацией замените этот текст на актуальную политику
          обработки персональных данных в соответствии с 152-ФЗ.
        </p>
        <button
          type="button"
          className="btn"
          onClick={() => ref.current.close()}
        >
          Понятно
        </button>
      </div>
    </dialog>
  );
}

function Footer({ onPrivacy }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-top">
        <div className="footer-brand">
          <Logo href="/" />
          <p>
            Ремонт квартир под ключ в Москве и Московской области. От замера
            до гарантии — в одном договоре.
          </p>
        </div>
        <nav className="footer-nav" aria-label="Навигация в подвале">
          <b>Разделы</b>
          <a href="#services">Услуги</a>
          <a href="#projects">Проекты</a>
          <a href="#calc">Калькулятор</a>
          <a href="#reviews">Отзывы</a>
          <a href="#faq">Вопросы</a>
        </nav>
        <div className="footer-contacts">
          <b>Контакты</b>
          <a href={company.phoneHref}>{company.phone}</a>
          <span>{company.hours}</span>
          <span>{company.city}</span>
          <button type="button" className="footer-link" onClick={onPrivacy}>
            Политика конфиденциальности
          </button>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© 2026 Форма. Демонстрационный сайт.</span>
        <span>
          Демо-концепт: не официальный сайт компании, цены и контакты
          демонстрационные. {!STATIC_DEMO && <a href="/admin">Админка</a>}
        </span>
      </div>
    </footer>
  );
}

function MobileBar() {
  return (
    <div className="mobile-bar">
      <a className="btn btn-ghost" href={company.phoneHref}>
        <Icon name="phone" /> Позвонить
      </a>
      <a className="btn" href="#calc">
        Рассчитать
      </a>
    </div>
  );
}

export default function App() {
  const [kind, setKind] = useState(1);
  const [note, setNote] = useState("");
  const [project, setProject] = useState(null);
  const [privacy, setPrivacy] = useState(false);
  const prefix = useRef("");
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("arrived");
            observer.unobserve(entry.target);
          }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    document
      .querySelectorAll(
        ".reveal, main section:not(.hero) h2, .service-card, .project-card, .review-card, .step-card",
      )
      .forEach((el) => {
        if (el.classList.contains("reveal")) observer.observe(el);
      });
    return () => observer.disconnect();
  }, []);
  function addNote(value) {
    const rest = note.startsWith(prefix.current)
      ? note.slice(prefix.current.length).trim()
      : note;
    prefix.current = value;
    setNote(value + (rest ? "\n" + rest : ""));
  }
  function chooseProject(item) {
    const idx = services.findIndex((service) => service.name === item.type);
    if (idx >= 0) setKind(idx);
    addNote(
      `${item.type} ремонт, ${item.area} м² — хочу как в проекте «${item.title}»`,
    );
  }
  return (
    <>
      <Header />
      <main id="content">
        <Hero />
        <Services setKind={setKind} />
        <Projects onOpen={setProject} />
        <Calculator kind={kind} setKind={setKind} addNote={addNote} />
        <Process />
        <About />
        <Reviews />
        <Faq />
        <Contact
          kind={kind}
          setKind={setKind}
          note={note}
          setNote={setNote}
          onPrivacy={() => setPrivacy(true)}
        />
      </main>
      <Footer onPrivacy={() => setPrivacy(true)} />
      <MobileBar />
      {project && (
        <ProjectDialog
          project={project}
          onClose={() => setProject(null)}
          onChoose={chooseProject}
        />
      )}
      {privacy && <PrivacyDialog onClose={() => setPrivacy(false)} />}
    </>
  );
}
