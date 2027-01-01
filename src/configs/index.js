const OCI_API_ORIGIN = "https://137.23.58.36";

const normalizeBaseUrl = (url = "") => url.replace(/\/+$/, "");

const API_BASE_URL =
  import.meta.env.VITE_REACT_APP_BASE_URL || OCI_API_ORIGIN;
const DEV_BASE_URL = import.meta.env.VITE_REACT_DEV_BASE_URL ?? "";
const API_SUPER_ADMIN = import.meta.env.VITE_REACT_APP_SUPER_ADMIN;
const DEV_SUPER_ADMIN = import.meta.env.VITE_REACT_DEV_SUPER_ADMIN;
const NODE_ENV = import.meta.env.VITE_REACT_APP_NODE_ENV;

const isDev = NODE_ENV === "development" || import.meta.env.DEV;

const configs = {
  supportEmail:import.meta.env.VITE_SUPPORT_EMAIL?.trim() || "resourcesatresource@gmail.com",
  API_BASE_URL: normalizeBaseUrl(isDev ? DEV_BASE_URL : API_BASE_URL),
  SUPER_ADMIN_EMAIL: isDev ? DEV_SUPER_ADMIN : API_SUPER_ADMIN,
};

export default configs;
