import "bootstrap/dist/js/bootstrap.bundle.min";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

import { ToastContainer } from "react-toastify";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import CreateGenre from "./components/CreateGenre";
import AuthPage, { AuthRouteAlias } from "./pages/auth";
import NavBar from "./components/NavBar";
import Footer from "./components/Footer";
import ProtectedRoutes from "./navigation/protected-routes";
import Profile from "./pages/profile";
import Home from "./pages/home";
import { PAGES } from "./constants/navigation";
import ChangePassword from "./pages/change-password";
import ModerationManagement from "./pages/moderation-management";
import UsersListing from "./pages/users";
import { Recovery } from "./EmailFlow";
import ResetPassword from "./pages/reset-password";
import Connections from "./pages/connections";
import UpdateProfile from "./pages/update-profile";
import { useTheme } from "./theme";

function App() {
  const { resolvedTheme } = useTheme();

  return (
    <>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path={PAGES.HOME} element={<Home />} />
          <Route path={PAGES.AUTH} element={<AuthPage />} />
          <Route
            path={PAGES.LOGIN}
            element={<AuthRouteAlias mode="login" />}
          />
          <Route
            path={PAGES.REGISTER}
            element={<AuthRouteAlias mode="signup" />}
          />
          <Route path="/recover" element={<main className="container"><Recovery /></main>} />
          <Route path={PAGES.RESET_PASSWORD} element={<ResetPassword />} />
          <Route element={<ProtectedRoutes />}>
            <Route path={PAGES.ADD_GENRE} element={<CreateGenre />} />
            <Route path={PAGES.PROFILE} element={<Profile />} />
            <Route path={PAGES.CONNECTIONS} element={<Connections />} />
            <Route path={PAGES.CHANGE_PASSWORD} element={<ChangePassword />} />
            <Route element={<ProtectedRoutes superUserOnly />}>
            <Route
              path={PAGES.ModerationManagement}
              element={<ModerationManagement />}
            />
            <Route path={PAGES.USERS_LISTING} element={<UsersListing />} />
            </Route>
            <Route path={PAGES.EDIT_PROFILE} element={<UpdateProfile />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Footer />
      <ToastContainer theme={resolvedTheme} />
    </>
  );
}

export default App;
