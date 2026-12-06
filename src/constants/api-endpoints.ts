export const GET_HEALTH_CHECK = "/health-check";

export const POST_AUTH = "/api/auth";
export const POST_AUTH_VERIFY_TOKEN = "/api/auth/verify-token";
export const POST_AUTH_VERIFY_RESET_TOKEN = "/api/auth/verify-reset-token";
export const POST_AUTH_REQUEST_RESET_PASSWORD =
  "/api/auth/request-reset-password";
export const POST_AUTH_RESET_PASSWORD = "/api/auth/reset-password";

export const POST_USER = "/api/users";
export const PATCH_USER = "/api/users/me";
export const POST_CHANGE_PASSWORD = "/api/users/change-password";
export const GET_USERS = "/api/users";

export const GET_ADMIN_LIST = "/api/users/admins";
export const GET_ADMIN_REQUESTS = "/api/users/admin/requests";
export const POST_ADMIN_REQUEST = "/api/users/admin";
export const GET_ADMIN_STATUS = "/api/users/admin/:id";
export const POST_ADMIN_REQUEST_APPROVAL = "/api/users/admin/:id/:action";

export const GET_GENRES = "/api/genres";
export const GET_GENRE = "/api/genres/:id";
export const POST_GENRES = "/api/genres";
export const DELETE_GENRE = "/api/genres/:id";
export const PUT_GENRE = "/api/genres/:id";

export const PATCH_CUSTOMER_PROFILE = "/api/customers/me";
export const GET_CONNECTIONS = "/api/customers/:id";
export const PATCH_CONNECTIONS = "/api/customers/connections";
export const PATCH_CONNECTION_BY_ID = "/api/customers/connections/:id";
export const DELETE_CONNECTION = "/api/customers/connections/:id";
