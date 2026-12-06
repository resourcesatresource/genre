import React from "react";
import { useCookies } from "react-cookie";
import { useNavigate } from "react-router-dom";
import { useToast } from "../hooks/use-toast";
import Icon from "../ui/icon";

const Logout = () => {
  const [_, setCookies] = useCookies();
  const navigate = useNavigate();
  const { openToast } = useToast();

  const handleLogout = () => {
    setCookies("token", "");
    setCookies("user", "");
    setCookies("isAdmin", "");
    setCookies("id", "");
    setCookies("name", "");
    navigate("/");
    openToast("Logged out...", "error");
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="flex-fill d-flex align-items-center justify-content-center gap-2 text-nowrap px-2 px-sm-3 btn btn-danger"
    >
      <Icon name="right-from-bracket" />
      <span>Logout</span>
    </button>
  );
};

export default Logout;
