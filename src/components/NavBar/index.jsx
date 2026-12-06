import React, { useEffect, useRef, useState } from "react";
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
import configs from "../../configs";
import { useTheme } from "../../theme";
import { useUser } from "../../services/user";

const UserGreeting = ({
  userId = "",
  profileImage = null,
  isAdmin,
  isSuperAdmin,
}) => {
  return (
    <div className="container d-flex">
      {userId && (
        <section className="container ps-0 d-flex align-items-center gap-2 text-primary-emphasis fw-medium">
          <Link
            to={PAGES.PROFILE}
            className="d-inline-flex align-items-center text-decoration-none"
            aria-label="Go to profile"
          >
            <Avatar src={profileImage} name={userId} size="sm" />
          </Link>
          <span>{STRINGS.userGreeting.title.replace("{{userId}}", userId)}</span>
          {isAdmin ? (
            <span className="ms-2 btn btn-info btn-sm text-white fw-bold">
              {STRINGS.userGreeting.role.admin}
            </span>
          ) : (
            <span className="ms-2 btn btn-secondary btn-sm text-white fw-bold">
              {STRINGS.userGreeting.role.user}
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

const NavTab = ({ title, target, activeTab }) => {
  return (
    <Link
      to={target}
      className={`col mx-2 d-flex align-items-center justify-content-center text-center text-decoration-none btn ${
        activeTab === target ? "btn-success" : ""
      }`}
    >
      <Icon name={getIconForTabs(title)} /> &nbsp; {title}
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
    <div className="col-auto d-flex align-items-center">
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
  const { email, isAuthenticated, isAdmin, name } = useAuthContext();
  const { profileImage } = useUser();
  const [activeTab, setActiveTab] = useState(pathname);

  const isSuperAdmin = email === configs.SUPER_ADMIN_EMAIL;
  const resolvedActiveTab = resolveActiveNavTab(activeTab);

  useEffect(() => {
    if (pathname) {
      setActiveTab(pathname);
    }
  }, [pathname]);

  return (
    <>
      <nav className="container mt-2 mb-2">
        <div className="row align-items-center">
          <NavTab
            title={SCREEN_TABS.HOME}
            target={TABS.HOME}
            activeTab={resolvedActiveTab}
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
          <ThemeMenu />
        </div>
        <hr className="border border-secondary border opacity-25"></hr>
      </nav>

      {isAuthenticated && activeTab === PAGES.HOME && (
        <UserGreeting
          userId={name ?? email}
          profileImage={profileImage}
          isAdmin={isAdmin}
          isSuperAdmin={isSuperAdmin}
        />
      )}
    </>
  );
}

export default NavBar;
