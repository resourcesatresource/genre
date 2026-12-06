import { useNavigate } from "react-router-dom";
import { useToast } from "../hooks/use-toast";
import { useUser } from "../services/user";
import Icon from "../ui/icon";

const Logout = () => {
  const { logout } = useUser();
  const navigate = useNavigate();
  const { openToast } = useToast();

  const handleLogout = () => {
    logout();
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
