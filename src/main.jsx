import React from "react";
import ReactDOM from "react-dom/client";
import { CookiesProvider } from "react-cookie";
import App from "./App.jsx";
import ThemeProvider from "./components/ThemeProvider/index.jsx";
import UserProvider from "./components/UserProvider/index.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <CookiesProvider>
      <ThemeProvider>
        <UserProvider>
          <App />
        </UserProvider>
      </ThemeProvider>
    </CookiesProvider>
  </React.StrictMode>
);
