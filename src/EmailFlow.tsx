import configs from "./configs";
import { useState, useEffect } from "react";
import InputText from "./ui/input-text";
import Button from "./ui/button";
import "./EmailFlow.css";
const base = configs.API_BASE_URL + "/api";
const supportEmail = configs.supportEmail;
type Details = { _id: string; name: string; email: string; isAdmin: boolean };
type Props = {
  purpose: "signup" | "account" | "recover" | "support";
  current?: string;
  token?: string;
  signup?: { email: string; name: string; password: string };
  cancel?: () => void;
  cancelLabel?: string;
  compact?: boolean;
  onBusyChange?: (busy: boolean) => void;
  done?: (token: string, user: Details) => void;
};

async function submit(path: string, body: object, token?: string) {
  const response = await fetch(base + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "x-auth-token": token } : {}),
    },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok && data.id !== "confirmReclaim")
    throw Error(data.message || "Please try again.");
  return data;
}

export function EmailFlow({
  purpose,
  current,
  token,
  signup,
  cancel,
  cancelLabel,
  compact = false,
  onBusyChange,
  done,
}: Props) {
  const [email, setEmail] = useState(signup?.email || current || "");
  const [password, setPassword] = useState("");
  const [formerEmail, setFormer] = useState("");
  const [invitation, setInvitation] = useState("");
  const [challengeId, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reclaim, setReclaim] = useState(false);
  const [wait, setWait] = useState(0);
  const [complete, setComplete] = useState(false);
  const support = purpose === "support";
  const recover = purpose === "recover";
  const target = email.trim().toLowerCase();
  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);
  useEffect(() => {
    onBusyChange?.(busy);
  }, [busy, onBusyChange]);
  useEffect(() => {
    return () => {
      onBusyChange?.(false);
    };
  }, [onBusyChange]);
  async function run(send: boolean) {
    setBusy(true);
    setError("");
    try {
      const ticket = support ? { invitation: invitation.trim() } : {};
      if (send) {
        const data = await submit(
          "/auth/email/request",
          {
            purpose,
            email: target,
            ...ticket,
            ...(recover ? { formerEmail: formerEmail.trim() } : {}),
            ...(password && !support ? { password: password.trim() } : {}),
          },
          token,
        );
        setChallenge(data.challengeId);
        setWait(60);
        setCode("");
        setReclaim(false);
        return;
      }
      const proof = { challengeId, code };
      const result = signup
        ? await submit("/users", { ...signup, ...proof, reclaim })
        : await submit(
            "/auth/email/confirm",
            {
              ...proof,
              purpose,
              ...(purpose === "account" && reclaim ? { reclaim: true } : {}),
              ...ticket,
              ...(support ? { newPassword: password.trim() } : {}),
            },
            token,
          );
      if (result.id === "confirmReclaim") {
        setReclaim(true);
        return;
      }
      if (done) done(result.token, result.user || result);
      else setComplete(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  if (complete)
    return (
      <p role="status" className="text-body-secondary small mb-0">
        Your email is verified. Sign in with your new address.
      </p>
    );
  const submitLabel = busy
    ? "Please wait…"
    : !challengeId
      ? "Send code"
      : reclaim
        ? signup
          ? "Create separate account"
          : "Claim address for this account"
        : signup
          ? "Verify and create account"
          : "Verify email";
  const resolvedCancelLabel =
    cancelLabel || (signup ? "Edit signup details" : "Sign out");
  return (
    <form
      className={`email-flow${compact ? " email-flow--compact" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        void run(!challengeId);
      }}
    >
      <fieldset disabled={busy}>
        {challengeId ? (
          <>
            <p role="status" className="text-body-secondary small mb-3">
              Enter the six-digit code sent to{" "}
              <strong className="text-body">{target}</strong>. It expires in 10
              minutes.
            </p>
            <InputText
              label="Verification code"
              required
              autoFocus
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              disabled={busy}
              value={code}
              onChange={(value: string) => {
                setCode(value);
                setReclaim(false);
              }}
            />
            {reclaim && (
              <div
                role="alert"
                className="alert alert-warning py-2 px-3 small mb-3"
              >
                An unverified account uses this address.{" "}
                {signup
                  ? "Creating a separate account will remove this address from it. If it’s yours, go back and sign in to keep your data."
                  : "Claiming it removes the address from that account. Your current account keeps its data. No data will be transferred."}
              </div>
            )}
          </>
        ) : (
          <>
            {recover && (
              <InputText
                label="Previous email"
                type="email"
                autoComplete="email"
                required
                disabled={busy}
                value={formerEmail}
                onChange={setFormer}
              />
            )}
            {support && (
              <InputText
                label="Invitation from support"
                required
                disabled={busy}
                value={invitation}
                onChange={setInvitation}
              />
            )}
            {signup ? (
              <p className="text-body-secondary small mb-3">
                Send a verification code to{" "}
                <strong className="text-body">{email}</strong>?
              </p>
            ) : (
              <InputText
                label={current ? "Email address" : "New email address"}
                required
                type="email"
                autoComplete="email"
                disabled={busy}
                value={email}
                onChange={setEmail}
              />
            )}
            {!signup && (recover || support || target !== current) && (
              <InputText
                label={
                  support
                    ? "New password"
                    : recover
                      ? "Original password"
                      : "Current password"
                }
                type="password"
                showPasswordToggle
                required
                minLength={support ? 8 : 1}
                autoComplete={support ? "new-password" : "current-password"}
                disabled={busy}
                value={password}
                onChange={setPassword}
              />
            )}
          </>
        )}
        {error && (
          <div role="alert" className="alert alert-danger py-2 px-3 small mb-3">
            {error}
          </div>
        )}
        {compact ? (
          <div className="d-flex flex-wrap justify-content-end gap-2 pt-3 mt-3 border-top">
            {challengeId && (
              <>
                <Button
                  type="button"
                  mode="outline-secondary"
                  disabled={busy || wait > 0}
                  onClick={() => void run(true)}
                >
                  Resend code{wait > 0 ? " in " + wait + "s" : ""}
                </Button>
                {!signup && (
                  <Button
                    type="button"
                    mode="outline-secondary"
                    disabled={busy}
                    onClick={() => {
                      setChallenge("");
                      setError("");
                      setReclaim(false);
                    }}
                  >
                    Edit details
                  </Button>
                )}
              </>
            )}
            {cancel && (
              <Button
                type="button"
                mode="secondary"
                icon="close"
                disabled={busy}
                onClick={cancel}
              >
                {resolvedCancelLabel}
              </Button>
            )}
            <Button
              type="submit"
              mode="primary"
              icon={challengeId ? "check" : "paper-plane"}
              isLoading={busy}
              disabled={busy}
            >
              {submitLabel}
            </Button>
          </div>
        ) : (
          <div className="d-grid gap-2 mt-2">
            <Button
              type="submit"
              mode="primary"
              icon={challengeId ? "check" : "paper-plane"}
              isLoading={busy}
              disabled={busy}
            >
              {submitLabel}
            </Button>
            {challengeId && (
              <>
                <Button
                  type="button"
                  mode="outline-secondary"
                  disabled={busy || wait > 0}
                  onClick={() => void run(true)}
                >
                  Resend code{wait > 0 ? " in " + wait + "s" : ""}
                </Button>
                {!signup && (
                  <Button
                    type="button"
                    mode="outline-secondary"
                    disabled={busy}
                    onClick={() => {
                      setChallenge("");
                      setError("");
                      setReclaim(false);
                    }}
                  >
                    Edit details
                  </Button>
                )}
              </>
            )}
            {cancel && (
              <Button
                type="button"
                mode="secondary"
                disabled={busy}
                onClick={cancel}
              >
                {resolvedCancelLabel}
              </Button>
            )}
          </div>
        )}
      </fieldset>
    </form>
  );
}
export function Recovery() {
  const [recover, setRecover] = useState(false);
  const [support, setSupport] = useState(false);
  return (
    <section className="email-help mt-3">
      <details onToggle={(event) => setRecover(event.currentTarget.open)}>
        <summary>Recover a previous account</summary>
        <p className="text-body-secondary small">
          If someone claimed your unverified address, enter your former sign-in
          details and a different email you control.
        </p>
        {recover && <EmailFlow purpose="recover" />}
      </details>
      <details>
        <summary>Forgot your password before verifying?</summary>
        <p className="text-body-secondary small">
          Contact{" "}
          {supportEmail ? (
            <a href={"mailto:" + supportEmail}>{supportEmail}</a>
          ) : (
            "account support"
          )}{" "}
          to confirm ownership. Never share passwords or codes. If ownership
          cannot be confirmed, create a new account.
        </p>
        <details onToggle={(event) => setSupport(event.currentTarget.open)}>
          <summary>Use a support invitation</summary>
          {support && <EmailFlow purpose="support" />}
        </details>
      </details>
    </section>
  );
}
