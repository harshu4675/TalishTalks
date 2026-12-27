import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

import AppRail from "../features/chat/components/AppRail.jsx";
import Avatar from "../shared/components/Avatar.jsx";
import { useAuth } from "../core/auth/useAuth.js";

export default function AppLayout({
  eyebrow,
  title,
  subtitle,
  children,
  actions,
  contentWidth = 860,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="app-shell app-shell--page">
      <AppRail onOpenProfile={() => navigate("/profile")} />

      <main className="page">
        <header className="page-topbar">
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={() => navigate("/")}
            aria-label="Back to chats"
          >
            <FiArrowLeft size={19} />
          </button>
          <span className="page-topbar__title truncate">{title}</span>
          <Avatar src={user?.avatar} name={user?.fullName} size="sm" />
        </header>

        <div className="page__inner">
          <div className="page__content" style={{ maxWidth: contentWidth }}>
            <header className="page__header">
              {eyebrow ? <p className="page__eyebrow">{eyebrow}</p> : null}
              <h1 className="page__title">{title}</h1>
              {subtitle ? <p className="page__subtitle">{subtitle}</p> : null}
              {actions ? <div style={{ marginTop: "var(--space-4)" }}>{actions}</div> : null}
            </header>

            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
