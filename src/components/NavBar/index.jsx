import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import Logout from "../Logout";
import { PAGES, TABS } from "../../constants/navigation";
import { TABS as SCREEN_TABS } from "../../constants/screens";
import Dropdown from "../../ui/dropdown";
import { useAuthContext } from "../../store";
import {
  getIconForTabs,
  getNavigationDropdownOptions,
  getThemeToggleMeta,
  resolveActiveNavTab,
  STRINGS,
  THEME_OPTIONS,
} from "./helpers";
import Icon from "../../ui/icon";
import Avatar from "../../ui/avatar";
import { useTheme } from "../../theme";
import { useUser } from "../../services/user";
import { getNewYearState } from "../../helpers/utils/new-year";
import {
  isInteractiveTarget,
  NewYearAmbient,
  NewYearPill,
  triggerNewYearBurst,
} from "../NewYearAccent";

const UserGreeting = ({
  userId = "",
  profileImage = null,
  isAdmin,
  isSuperAdmin,
  role,
}) => {
  return (
    <div className="container d-flex align-items-center justify-content-between gap-2 flex-wrap mb-2">
      {userId && (
        <section className="d-flex align-items-center flex-wrap gap-2 text-primary-emphasis fw-medium min-w-0">
          <Link
            to={PAGES.PROFILE}
            className="d-inline-flex align-items-center text-decoration-none"
            aria-label="Go to profile"
          >
            <Avatar src={profileImage} name={userId} size="sm" />
          </Link>
          <span className="text-break">
            {STRINGS.userGreeting.title.replace("{{userId}}", userId)}
          </span>
          {isAdmin ? (
            <span className="badge text-bg-info text-white fw-bold">
              {isSuperAdmin ? "Super user" : STRINGS.userGreeting.role.admin}
            </span>
          ) : (
            <span className="badge text-bg-secondary text-white fw-bold">
              {role === "user" ? STRINGS.userGreeting.role.user : "Access not verified"}
            </span>
          )}
        </section>
      )}
      <Dropdown
        options={getNavigationDropdownOptions({ isAdmin, isSuperAdmin })}
      />
    </div>
  );
};

const NavTab = ({ title, target, activeTab, className = "flex-fill" }) => {
  const isActive = activeTab === target;

  return (
    <Link
      to={target}
      className={`${className} d-flex align-items-center justify-content-center gap-2 text-center text-decoration-none text-nowrap px-2 px-sm-3 btn ${
        isActive
          ? "btn-success"
          : "btn-outline-secondary text-body border-secondary-subtle"
      }`}
    >
      <Icon name={getIconForTabs(title)} />
      <span>{title}</span>
    </Link>
  );
};

const ThemeMenu = () => {
  const { themeMode, resolvedTheme, setThemeMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const themeMeta = getThemeToggleMeta(themeMode, resolvedTheme);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectTheme = (mode) => {
    setThemeMode(mode);
    setIsOpen(false);
  };

  return (
    <div className="flex-shrink-0 d-flex align-items-center">
      <div ref={menuRef} className="dropdown">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="btn btn-outline-secondary d-flex align-items-center justify-content-center"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-label={themeMeta.ariaLabel}
          title={themeMeta.title}
        >
          <Icon name={themeMeta.icon} />
          <span className="d-none d-sm-inline ms-2">{themeMeta.label}</span>
        </button>
        <ul
          role="menu"
          data-bs-popper="static"
          className={`dropdown-menu dropdown-menu-end${isOpen ? " show" : ""}`}
        >
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeMode === option.mode;
            return (
              <li key={option.mode} role="none">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectTheme(option.mode)}
                  className={`dropdown-item d-flex align-items-center justify-content-between fw-medium${
                    isSelected ? " active" : ""
                  }`}
                >
                  <span className="d-flex align-items-center">
                    <Icon name={option.icon} marginRight="sm" />
                    {option.label}
                  </span>
                  {isSelected && <Icon name="check" size={14} />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

function NavBar() {
  const { pathname } = useLocation();
  const { email, isAuthenticated, isAdmin, isSuperAdmin, role, name } = useAuthContext();
  const { profileImage } = useUser();
  const [activeTab, setActiveTab] = useState(pathname);
  const newYear = useMemo(() => getNewYearState(), []);

  const resolvedActiveTab = resolveActiveNavTab(activeTab);

  useEffect(() => {
    if (pathname) {
      setActiveTab(pathname);
    }
  }, [pathname]);

  const handleNavTap = (event) => {
    if (!newYear.active || isInteractiveTarget(event.target)) return;
    triggerNewYearBurst(event.clientX, event.clientY, {
      reduceSnow: true,
    });
  };

  return (
    <>
      <nav
        onClick={handleNavTap}
        className={`container mt-2 mb-2${newYear.active ? " ny-nav-shell" : ""}`}
      >
        {newYear.active && <NewYearAmbient />}
        <div
          className={`d-flex align-items-center gap-2 flex-wrap${
            newYear.active ? " ny-nav-content" : ""
          }`}
        >
          <NavTab
            title={SCREEN_TABS.HOME}
            target={TABS.HOME}
            activeTab={resolvedActiveTab}
            className="flex-sm-fill"
          />
          {isAuthenticated ? (
            <>
              <NavTab
                title={SCREEN_TABS.CREATE}
                target={TABS.ADD_GENRE}
                activeTab={resolvedActiveTab}
              />
              <Logout />
            </>
          ) : (
            <NavTab
              title={SCREEN_TABS.AUTH}
              target={TABS.AUTH}
              activeTab={resolvedActiveTab}
            />
          )}
          {newYear.active && <NewYearPill year={newYear.year} />}
          <ThemeMenu />
        </div>
        <hr
          className={
            newYear.active
              ? "ny-divider ny-nav-content"
              : "border border-secondary border opacity-25"
          }
        ></hr>
      </nav>

      {isAuthenticated && activeTab === PAGES.HOME && (
        <UserGreeting
          userId={name ?? email}
          profileImage={profileImage}
          isAdmin={isAdmin}
          isSuperAdmin={isSuperAdmin}
          role={role}
        />
      )}
    </>
  );
}

export default NavBar;
