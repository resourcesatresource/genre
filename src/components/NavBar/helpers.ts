import { PAGES, TABS as NAV_TABS } from "../../constants/navigation";
import { TABS } from "../../constants/screens";

export const getNavigationDropdownOptions = ({
  isAdmin = false,
  isSuperAdmin = false,
}) => {
  return [
    {
      title: "Profile",
      icon: "circle-user",
      navigateTo: PAGES.PROFILE,
    },
    {
      title: "Connections",
      icon: "link",
      navigateTo: PAGES.CONNECTIONS,
    },
    ...(isSuperAdmin
      ? [
          {
            title: "Moderation",
            icon: "circle-check",
            navigateTo: PAGES.ModerationManagement,
          },
        ]
      : []),
    ...(isSuperAdmin
      ? [
          {
            title: "Users",
            icon: "users",
            navigateTo: PAGES.USERS_LISTING,
          },
        ]
      : []),
  ];
};

const TAB_ICON_MAP = {
  [TABS.HOME]: "home",
  [TABS.CREATE]: "square-plus",
  [TABS.AUTH]: "user",
};

const AUTH_PATHS = new Set([NAV_TABS.AUTH, PAGES.LOGIN, PAGES.REGISTER]);

export const resolveActiveNavTab = (pathname = "") => {
  return AUTH_PATHS.has(pathname) ? NAV_TABS.AUTH : pathname;
};

export const getIconForTabs = (name = "") => {
  return TAB_ICON_MAP[name];
};

export const STRINGS = {
  userGreeting: {
    title: "Hello, {{userId}}",
    role: {
      user: "User",
      admin: "Admin",
    },
  },
};

export const THEME_OPTIONS = [
  {
    mode: "light",
    icon: "sun",
    label: "Light",
  },
  {
    mode: "dark",
    icon: "moon",
    label: "Dark",
  },
  {
    mode: "system",
    icon: "circle-half-stroke",
    label: "System",
  },
] as const;

export const getThemeToggleMeta = (
  themeMode: "light" | "dark" | "system" = "system",
  resolvedTheme: "light" | "dark" = "light"
) => {
  const meta =
    THEME_OPTIONS.find((option) => option.mode === themeMode) ??
    THEME_OPTIONS[2];
  const resolvedLabel =
    themeMode === "system"
      ? `${meta.label} (${resolvedTheme === "dark" ? "Dark" : "Light"})`
      : meta.label;

  return {
    ...meta,
    ariaLabel: `Theme: ${resolvedLabel}. Open theme options.`,
    title: `Theme: ${resolvedLabel}`,
  };
};
