import React from "react";
import { useCookies } from "react-cookie";

import { UserContext } from "../../services/user";

const COOKIES_KEYS = ["token", "user", "isAdmin", "_id", "name", "username"];

const UserProvider = ({ children }) => {
  const [_, setCookies, removeCookies] = useCookies(COOKIES_KEYS);

  const authenticateUser = (userData) => {
    const normalizedUser = {
      ...userData,
      user: userData?.user ?? userData?.email,
    };

    COOKIES_KEYS.forEach((key) => {
      if (normalizedUser[key] != undefined || normalizedUser[key] != null) {
        setCookies(key, normalizedUser[key], {
          path: "/",
        });
      }
    });
  };

  const logout = () => {
    COOKIES_KEYS.forEach((key) => removeCookies(key, { path: "/" }));
  };

  return (
    <UserContext.Provider value={{ authenticateUser, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
