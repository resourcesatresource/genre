import PageWrapper from "../../ui/page-wrapper";
import Card from "../../ui/card";
import ChangePasswordForm from "./change-password-form";

const ChangePassword = () => {
  return (
    <PageWrapper>
      <Card padding="lg">
        <ChangePasswordForm />
      </Card>
    </PageWrapper>
  );
};

export default ChangePassword;
