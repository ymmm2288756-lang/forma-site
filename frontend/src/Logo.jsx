export default function Logo({ href = "/" }) {
  return (
    <a className="logo" href={href} aria-label="Форма — на главную">
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32">
          <path d="M5 4h22v7H13v5h12v7H13v5H5z" fill="currentColor" />
        </svg>
      </span>
      <span className="logo-word">Форма</span>
    </a>
  );
}
