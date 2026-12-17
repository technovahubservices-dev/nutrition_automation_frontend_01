import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import AppIcon from "./AppIcon";
import { useAutomationFeedback } from "./useAutomationFeedback.js";
import api from "../api/api";

const navigation = [
  { path: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { path: "/patients", label: "Patients", icon: "patients" },
  { path: "/nutrition-plans", label: "Nutrition Plans", icon: "plans" },
  { path: "/schedule", label: "Schedule", icon: "schedule" },
  { path: "/reminder-history", label: "Reminder History", icon: "reminders" },
];

function getAdminProfile() {
  try {
    return JSON.parse(localStorage.getItem("admin") || "null");
  } catch {
    return null;
  }
}

export default function AutomationLayout({ children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButton = useRef(null);
  const sidebar = useRef(null);
  const section = navigation.find(({ path }) => pathname === path || pathname.startsWith(`${path}/`));
  const { notice, setNotice } = useAutomationFeedback();
  const admin = getAdminProfile();
  const adminName = admin?.name || "Admin";
  const [isActiveAdmin, setIsActiveAdmin] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (admin?.role !== "admin") {
      return undefined;
    }

    api.get("/auth/me")
      .then(({ data }) => {
        if (!cancelled) {
          setIsActiveAdmin(data?.admin?.role === "admin" && data.admin.active === true);
        }
      })
      .catch(() => {
        if (!cancelled) setIsActiveAdmin(false);
      });

    return () => {
      cancelled = true;
    };
  }, [admin?.role]);

  useEffect(() => {
    if (mobileOpen) {
      const link = sidebar.current?.querySelector("a.active") ?? sidebar.current?.querySelector("a");
      link?.focus();
    }
  }, [mobileOpen]);

  function logout() {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    navigate("/login");
  }

  async function connectGoogleDrive() {
    try {
      const { data } = await api.get("/google-drive/authorize");
      if (typeof data?.authorizationUrl === "string" && data.authorizationUrl) {
        window.location.assign(data.authorizationUrl);
      }
    } catch {
      // Keep OAuth and credential details out of the client UI.
    }
  }

  function closeMenu() {
    setMobileOpen(false);
    menuButton.current?.focus();
  }

  function toggleMenu() {
    if (window.matchMedia("(max-width: 820px)").matches) {
      setMobileOpen((open) => !open);
    } else {
      setSidebarCollapsed((collapsed) => !collapsed);
    }
  }

  return (
    <div className="app-shell" data-sidebar-collapsed={sidebarCollapsed} onKeyDown={(event) => {
      if (mobileOpen && event.key === "Escape") closeMenu();
    }}>
      <a className="skip-link" href="#automation-content">Skip to content</a>
      {mobileOpen && <button className="app-sidebar-backdrop" type="button" aria-label="Close navigation" onClick={closeMenu} />}
      <aside className="app-sidebar" data-open={mobileOpen} data-collapsed={sidebarCollapsed} id="automation-sidebar" ref={sidebar}>
        <div className="app-brand">
          <img src="/nutrition_logo.jpeg" width="44" height="44" alt="" />
          <div><strong>Holistic Healthnook</strong><span>Nutrition Automation</span></div>
        </div>
        <nav className="app-nav" aria-label="Automation">
          {navigation.map(({ path, label, icon }) => (
            <NavLink key={path} to={path} onClick={() => mobileOpen && closeMenu()}>
              <AppIcon name={icon} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="app-sidebar-footer">
          {admin?.role === "admin" && isActiveAdmin && (
            <button className="app-connect" type="button" onClick={connectGoogleDrive}>
              Connect
            </button>
          )}
          <button className="app-sign-out" type="button" onClick={logout}>
            <AppIcon name="logout" /> Logout
          </button>
        </div>
      </aside>
      <div className="app-workspace">
        <header className="app-topbar">
          <div className="app-topbar-start">
            <button
              className="app-menu-button"
              type="button"
              ref={menuButton}
              aria-label={mobileOpen ? "Close navigation" : sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
              aria-expanded={mobileOpen || !sidebarCollapsed}
              aria-controls="automation-sidebar"
              onClick={toggleMenu}
            >
              <AppIcon name={mobileOpen ? "close" : "menu"} />
            </button>
            <div className="app-breadcrumb">
              <span>Workspace</span><AppIcon name="chevron" /><strong>{section?.label}</strong>
            </div>
          </div>
          <div className="app-account">
            <span className="app-account-avatar" aria-hidden="true">{adminName.charAt(0).toUpperCase()}</span>
            <div><strong title={adminName}>{adminName}</strong><span title={admin?.email || undefined}>{admin?.email || "Administrator"}</span></div>
          </div>
        </header>
        <div className="app-content" id="automation-content" tabIndex={-1}>
          {notice && (
            <div className="app-notice">
              <div role={notice.type === "error" ? "alert" : "status"}>
                <AppIcon name={notice.type === "error" ? "reminders" : "check"} />
                {notice.message}
              </div>
              <button type="button" aria-label="Dismiss notification" onClick={() => setNotice(null)}>
                <AppIcon name="close" />
              </button>
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
