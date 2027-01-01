import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuthContext } from "../../store";
import AdminRequest from "../../components/actions/admin-request";
import ErrorView from "../../components/ErrorView";
import Icon from "../../ui/icon";
import { DataViewProps, VerifiedData } from "./typings";
import Button from "../../ui/button";
import { PAGES } from "../../constants/navigation";
import { t } from "../../services/i18n";
import { usePost } from "../../hooks/use-https";
import { POST_AUTH_VERIFY_TOKEN } from "../../constants/api-endpoints";
import { EmailFlow } from "../../EmailFlow";
import PageWrapper from "../../ui/page-wrapper";
import Modal from "../../ui/modal";
import { useUser } from "../../services/user";
import { useTheme } from "../../theme";
import { useToast } from "../../hooks/use-toast";
import AvatarUpload from "../../components/AvatarUpload";
import ChangePasswordForm from "../change-password/change-password-form";
import BioEditor from "./bio-editor";

const DataView: React.FC<DataViewProps> = ({ label, children }) => {
  return (
    <div className="d-flex flex-row flex-wrap gap-2 justify-content-between align-items-center bg-light-subtle border rounded-2 p-2 mb-2">
      {label && <span className="ps-2 fw-medium">{label}</span>}
      <span className="px-2 text-break">{children}</span>
    </div>
  );
};

const Profile = () => {
  const { authToken: token, email: authEmail, role } = useAuthContext();
  const navigate = useNavigate();
  const { authenticateUser, profileImage, updateProfileImage } = useUser();
  const { resolvedTheme } = useTheme();
  const { openToast } = useToast();

  const [adminRequestError, setAdminRequestError] = useState("");
  const [adminRequestSuccess, setAdminRequestSuccess] = useState("");
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isEmailBusy, setIsEmailBusy] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isPasswordBusy, setIsPasswordBusy] = useState(false);

  const {
    data: verifiedData,
    error: verifyTokenError,
    loading: verifyTokenLoading,
  } = usePost<VerifiedData>(POST_AUTH_VERIFY_TOKEN, {
    payload: {
      token,
    },
  });

  useEffect(() => {
    if (verifyTokenLoading) {
      return;
    }

    if (!verifyTokenError && verifiedData) {
      authenticateUser(verifiedData.user);
    }
  }, [verifiedData, verifyTokenError, verifyTokenLoading]);

  const displayedEmail = authEmail || verifiedData?.user.email;

  const profileData = [
    {
      key: "Name",
      value: verifiedData?.user.name,
    },
    {
      key: "Email",
      value: displayedEmail,
    },
    {
      key: "User Id",
      value: verifiedData?.user._id,
    },
  ];

  return (
    <PageWrapper isLoading={verifyTokenLoading}>
      <>
        <div className="d-flex justify-content-end bg-info-subtle p-2 rounded-3 mb-2">
          <Button
            icon="edit"
            onClick={() =>
              navigate(PAGES.EDIT_PROFILE, {
                state: verifiedData?.user,
              })
            }
            mode={resolvedTheme === "dark" ? "light" : "dark"}
          >
            Edit Profile
          </Button>
        </div>
        <div className="d-flex flex-column align-items-center bg-light-subtle border rounded-2 p-3 mb-2">
          <AvatarUpload
            src={profileImage}
            name={verifiedData?.user.name || displayedEmail || ""}
            autoUpload
            onUploadSuccess={(nextImage) => updateProfileImage(nextImage)}
          />
        </div>
        {profileData.map((attribute, index) => {
          return (
            <DataView key={index} label={attribute.key}>
              {attribute.value}
            </DataView>
          );
        })}
      </>

      <DataView label="Username">
        {verifiedData?.user.username ? (
          <div className="d-flex">{verifiedData.user.username}</div>
        ) : (
          <Icon
            name="edit"
            onClick={() =>
              navigate(PAGES.EDIT_PROFILE, {
                state: verifiedData?.user,
              })
            }
          ></Icon>
        )}
      </DataView>

      {verifiedData?.user._id && <BioEditor userId={verifiedData.user._id} />}

      <DataView label="Role and access">
        <div>
          <strong>{role === "superUser" ? "Super user" : role === "admin" ? "Admin" : role === "user" ? "User" : "Access not verified"}</strong>
          <p>You can manage your profile and connections, create genres, and edit your own genres. {role === "admin" || role === "superUser" ? "You can delete any genre." : "You can delete your own genres."} {role === "superUser" ? "You can manage users and administrator requests." : "User and administrator management is available to the super user."}</p>
          {role === "user" && <AdminRequest onError={setAdminRequestError} onSuccess={setAdminRequestSuccess} />}
        </div>
      </DataView>

      <DataView label={t("profile.security.change_email")}>
        <Button
          icon="exchange-alt"
          onClick={() => setIsEmailModalOpen(true)}
        >
          {t("commons.buttons.change.label")}
        </Button>
      </DataView>
      <DataView label={t("profile.security.change_password")}>
        <Button
          icon="exchange-alt"
          onClick={() => setIsPasswordModalOpen(true)}
        >
          {t("commons.buttons.change.label")}
        </Button>
      </DataView>

      <Modal
        title={t("profile.security.change_email")}
        isVisible={isEmailModalOpen}
        setIsVisible={setIsEmailModalOpen}
        isLoading={isEmailBusy}
      >
        {isEmailModalOpen && (
          <>
            {displayedEmail && (
              <p className="text-body-secondary small mb-3">
                {t("profile.security.current_email")}{" "}
                <strong className="text-body">{displayedEmail}</strong>
              </p>
            )}
            <EmailFlow
              purpose="account"
              token={token || undefined}
              compact
              cancelLabel={t("commons.buttons.cancel.label")}
              cancel={() => setIsEmailModalOpen(false)}
              onBusyChange={setIsEmailBusy}
              done={(nextToken, user) => {
                authenticateUser({ ...(user ?? {}), token: nextToken });
                setIsEmailModalOpen(false);
                openToast(t("profile.security.email_updated_toast"), "success");
              }}
            />
          </>
        )}
      </Modal>

      <Modal
        title={t("profile.security.change_password")}
        isVisible={isPasswordModalOpen}
        setIsVisible={setIsPasswordModalOpen}
        isLoading={isPasswordBusy}
      >
        {isPasswordModalOpen && (
          <ChangePasswordForm
            inModal
            onCancel={() => setIsPasswordModalOpen(false)}
            onLoadingChange={setIsPasswordBusy}
            onSuccess={() => setIsPasswordModalOpen(false)}
          />
        )}
      </Modal>

      <ErrorView mode="danger" error={adminRequestError} />
      <ErrorView error={adminRequestSuccess} />
    </PageWrapper>
  );
};

export default Profile;
