import React from "react";
import ReactDOM from "react-dom/client";
import { CookiesProvider } from "react-cookie";
import App from "./App.jsx";
import ThemeProvider from "./components/ThemeProvider/index.jsx";
import UserProvider from "./components/UserProvider/index.jsx";
import { getAuthCookieOptions } from "./constants/auth";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <CookiesProvider defaultSetOptions={getAuthCookieOptions()}>
      <ThemeProvider>
        <UserProvider>
          <App />
        </UserProvider>
      </ThemeProvider>
    </CookiesProvider>
  </React.StrictMode>
);
