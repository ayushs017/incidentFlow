export default function Header({ title, subtitle, onMenuClick, onCreateClick }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          ☰
        </button>
        <div>
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-actions">
        <button type="button" className="btn btn-primary" onClick={onCreateClick}>
          + New Incident
        </button>
      </div>
    </header>
  );
}
