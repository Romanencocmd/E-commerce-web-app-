import { AlertCircle, CheckCircle2, KeyRound, MailCheck, Send, XCircle } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { confirmPasswordReset, requestPasswordReset } from "../../api/authApi.js";
import { getPasswordChecks, isPasswordReady } from "../../utils/passwordValidation.js";
import { removeSentenceDots } from "../../utils/removeSentenceDots.js";
import Button from "../ui/Button.jsx";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function PasswordResetForm() {
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [password, setPassword] = useState("");
  const [resetChallenge, setResetChallenge] = useState(null);
  const [resetComplete, setResetComplete] = useState(false);
  const [error, setError] = useState("");
  const passwordChecks = getPasswordChecks(password);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setFieldErrors({});

    if (!resetChallenge) {
      if (!emailPattern.test(email.trim())) {
        setFieldErrors({ email: "Enter a valid email address" });
        return;
      }

      setIsSubmitting(true);

      try {
        const challenge = await requestPasswordReset({ email: email.trim() });
        setResetChallenge(challenge);
        setNotice(challenge.message);
      } catch (requestError) {
        setError(requestError.message || "Could not start password reset");
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    const errors = {};

    if (!/^\d{6}$/.test(code.trim())) {
      errors.code = "Enter the 6-digit code";
    }

    if (!isPasswordReady(password)) {
      errors.password = "Complete every password rule";
    }

    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      const resetResult = await confirmPasswordReset({
        code: code.trim(),
        email: email.trim(),
        password,
      });
      setPassword("");
      setCode("");
      setResetComplete(true);
      setNotice(resetResult.message || "Password reset completed");
    } catch (resetError) {
      setError(resetError.message || "Could not reset password");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {!resetComplete ? (
        <>
          <label className="field">
            Email
            <input
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              readOnly={Boolean(resetChallenge)}
              required
              type="email"
              value={email}
            />
            {fieldErrors.email ? <span className="field-error">{fieldErrors.email}</span> : null}
          </label>
          {resetChallenge ? (
            <>
              <div className="verification-panel">
                <MailCheck aria-hidden="true" />
                <div>
                  <strong>Check {email}</strong>
                  <span>Enter the 6-digit code from the reset email</span>
                </div>
              </div>
              {resetChallenge.devResetCode ? (
                <div className="verification-code-card">
                  <span>Local test code</span>
                  <strong>{resetChallenge.devResetCode}</strong>
                  <small>Expires in {resetChallenge.resetExpiresMinutes || 15} minutes</small>
                </div>
              ) : null}
              <label className="field">
                Reset code
                <input
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  required
                  type="text"
                  value={code}
                />
                {fieldErrors.code ? <span className="field-error">{fieldErrors.code}</span> : null}
              </label>
              <label className="field">
                New password
                <input
                  autoComplete="new-password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="New password"
                  required
                  type="password"
                  value={password}
                />
                {fieldErrors.password ? <span className="field-error">{fieldErrors.password}</span> : null}
              </label>
              <ul className="password-checklist" aria-label="Password requirements">
                {passwordChecks.map(({ key, label, valid }) => {
                  const Icon = valid ? CheckCircle2 : XCircle;

                  return (
                    <li className={valid ? "valid" : ""} key={key}>
                      <Icon aria-hidden="true" />
                      <span>{label}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : null}
        </>
      ) : (
        <div className="verification-panel">
          <KeyRound aria-hidden="true" />
          <div>
            <strong>Password updated</strong>
            <span>You can sign in with your new password</span>
          </div>
        </div>
      )}
      {notice ? <p className="form-success">{removeSentenceDots(notice)}</p> : null}
      {error ? (
        <p className="form-alert">
          <AlertCircle aria-hidden="true" />
          {removeSentenceDots(error)}
        </p>
      ) : null}
      {!resetComplete ? (
        <Button icon={resetChallenge ? KeyRound : Send} type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Working" : resetChallenge ? "Reset password" : "Send reset code"}
        </Button>
      ) : (
        <Button as={Link} className="signup-button" icon={KeyRound} to="/login">
          Sign in
        </Button>
      )}
      <p className="auth-switch-copy">
        Remember password? <Link to="/login">Sign in</Link>
      </p>
    </form>
  );
}
