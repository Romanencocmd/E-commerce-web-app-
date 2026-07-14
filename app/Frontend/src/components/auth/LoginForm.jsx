import { AlertCircle, CheckCircle2, LogIn, MailCheck, RefreshCw, UserPlus, XCircle } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { getPasswordChecks, isPasswordReady } from "../../utils/passwordValidation.js";
import { removeSentenceDots } from "../../utils/removeSentenceDots.js";
import Button from "../ui/Button.jsx";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const birthDatePattern = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const profileExtrasStorageKey = "marketly-profile-extras";
const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Prefer not to say", value: "hidden" },
];
const captchaCharacters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function createCaptchaChallenge() {
  return Array.from({ length: 6 }, () => captchaCharacters[Math.floor(Math.random() * captchaCharacters.length)]).join("");
}

function formatBirthDateInput(value) {
  const digits = value.replace(/\D/g, "").slice(0, 8);

  if (digits.length <= 1) {
    return digits;
  }

  if (digits.length <= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
}

function parseBirthDate(value) {
  const match = birthDatePattern.exec(value.trim());

  if (!match) {
    return null;
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const parsedDate = new Date(year, month - 1, day);

  if (parsedDate.getFullYear() !== year || parsedDate.getMonth() !== month - 1 || parsedDate.getDate() !== day) {
    return null;
  }

  if (parsedDate > new Date()) {
    return null;
  }

  return parsedDate;
}

function splitName(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
}

function saveSignupProfileExtras(email, extras) {
  if (!email || typeof window === "undefined") {
    return;
  }

  try {
    const storedProfiles = JSON.parse(window.localStorage.getItem(profileExtrasStorageKey) || "{}");
    window.localStorage.setItem(
      profileExtrasStorageKey,
      JSON.stringify({
        ...storedProfiles,
        [email]: {
          ...(storedProfiles[email] || {}),
          ...extras,
        },
      }),
    );
  } catch {
  }
}

function validateCredentialsForm({ captchaAnswer, captchaChallenge, email, isSignup, name, password }) {
  const errors = {};

  if (!emailPattern.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }

  if (isSignup && name.trim().length < 2) {
    errors.name = "Enter at least 2 characters";
  }

  if (isSignup) {
    if (!isPasswordReady(password)) {
      errors.password = "Complete every password rule";
    }
  } else if (!password) {
    errors.password = "Enter your password";
  }

  if (captchaAnswer.trim().toUpperCase() !== captchaChallenge) {
    errors.captcha = "Enter the security code";
  }

  return errors;
}

function validateDetailsForm({ birthDate, firstName, gender, lastName }) {
  const errors = {};

  if (firstName.trim().length < 2) {
    errors.firstName = "Enter at least 2 characters";
  }

  if (lastName.trim().length < 2) {
    errors.lastName = "Enter your last name";
  }

  if (!parseBirthDate(birthDate)) {
    errors.birthDate = "Use dd/mm/yyyy";
  }

  if (!gender) {
    errors.gender = "Choose a gender option";
  }

  return errors;
}

export default function LoginForm({ initialMode = "login" }) {
  const { login, resendVerificationEmail, signup, verifyEmail } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [birthDate, setBirthDate] = useState("");
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [captchaChallenge, setCaptchaChallenge] = useState(createCaptchaChallenge);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [gender, setGender] = useState("male");
  const [lastName, setLastName] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [signupStep, setSignupStep] = useState("credentials");
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationChallenge, setVerificationChallenge] = useState(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [notice, setNotice] = useState("");

  const isSignup = initialMode === "signup";
  const isVerificationStep = Boolean(verificationChallenge);
  const isSignupDetailsStep = isSignup && signupStep === "details" && !isVerificationStep;
  const isSignupCredentialsStep = isSignup && signupStep === "credentials" && !isVerificationStep;
  const passwordChecks = isSignupCredentialsStep ? getPasswordChecks(password) : [];
  const postAuthPath = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search || ""}`
    : "/";

  function refreshCaptcha() {
    setCaptchaChallenge(createCaptchaChallenge());
    setCaptchaAnswer("");
    setFieldErrors((currentErrors) => ({ ...currentErrors, captcha: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setFieldErrors({});

    if (isVerificationStep) {
      await handleVerificationSubmit();
      return;
    }

    if (isSignupCredentialsStep) {
      const errors = validateCredentialsForm({ captchaAnswer, captchaChallenge, email, isSignup, name, password });

      if (Object.keys(errors).length) {
        setFieldErrors(errors);
        return;
      }

      const nameParts = splitName(name);
      setFirstName((currentFirstName) => currentFirstName || nameParts.firstName);
      setLastName((currentLastName) => currentLastName || nameParts.lastName);
      setSignupStep("details");
      return;
    }

    const errors = isSignupDetailsStep
      ? validateDetailsForm({ birthDate, firstName, gender, lastName })
      : validateCredentialsForm({ captchaAnswer, captchaChallenge, email, isSignup, name, password });

    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);

    try {
      if (isSignup) {
        const finalName = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
        const registration = await signup({
          birthDate: birthDate.trim(),
          email: email.trim(),
          name: finalName,
          password,
        });

        saveSignupProfileExtras(registration.user.email, {
          gender,
          nickname: email.trim().split("@")[0],
        });

        if (registration.requiresVerification) {
          setVerificationChallenge({
            devVerificationCode: registration.devVerificationCode,
            email: registration.user.email,
            expiresMinutes: registration.verificationExpiresMinutes,
            message: registration.message,
          });
          setPassword("");
          setNotice(registration.message);
          return;
        }
      } else {
        await login({ email: email.trim(), password });
      }

      refreshCaptcha();
      navigate(postAuthPath, { replace: true });
    } catch (submissionError) {
      setError(submissionError.message || "Account request failed");
      refreshCaptcha();
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDetailsBack() {
    setError("");
    setNotice("");
    setFieldErrors({});
    setSignupStep("credentials");
  }

  async function handleVerificationSubmit() {
    if (!/^\d{6}$/.test(verificationCode.trim())) {
      setFieldErrors({ verificationCode: "Enter the 6-digit code" });
      return;
    }

    setIsSubmitting(true);

    try {
      await verifyEmail({ email: verificationChallenge.email, code: verificationCode.trim() });
      navigate(postAuthPath, { replace: true });
    } catch (verificationError) {
      setError(verificationError.message || "Email verification failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendCode() {
    setError("");
    setNotice("");
    setIsResending(true);

    try {
      const challenge = await resendVerificationEmail({ email: verificationChallenge.email });
      setVerificationChallenge((currentChallenge) => ({
        ...currentChallenge,
        devVerificationCode: challenge.devVerificationCode,
        expiresMinutes: challenge.verificationExpiresMinutes,
      }));
      setVerificationCode("");
      setNotice("A fresh verification code is ready");
    } catch (resendError) {
      setError(resendError.message || "Could not resend verification code");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {isVerificationStep ? (
        <>
          <div className="verification-panel">
            <MailCheck aria-hidden="true" />
            <div>
              <strong>Verify {verificationChallenge.email}</strong>
              <span>Enter the 6-digit code to activate your account</span>
            </div>
          </div>
          {verificationChallenge.devVerificationCode ? (
            <div className="verification-code-card">
              <span>Local test code</span>
              <strong>{verificationChallenge.devVerificationCode}</strong>
              <small>Expires in {verificationChallenge.expiresMinutes || 15} minutes</small>
            </div>
          ) : null}
          <label className="field">
            Verification code
            <input
              type="text"
              value={verificationCode}
              onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              autoComplete="one-time-code"
              inputMode="numeric"
              required
            />
            {fieldErrors.verificationCode ? <span className="field-error">{fieldErrors.verificationCode}</span> : null}
          </label>
        </>
      ) : isSignupCredentialsStep ? (
        <>
          <label className="field">
            Name
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              autoComplete="name"
              required
            />
            {fieldErrors.name ? <span className="field-error">{fieldErrors.name}</span> : null}
          </label>
        </>
      ) : isSignupDetailsStep ? (
        <>
          <label className="field">
            First name
            <input
              type="text"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              placeholder="First name"
              autoComplete="given-name"
              required
            />
            {fieldErrors.firstName ? <span className="field-error">{fieldErrors.firstName}</span> : null}
          </label>
          <label className="field">
            Last name
            <input
              type="text"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              placeholder="Last name"
              autoComplete="family-name"
              required
            />
            {fieldErrors.lastName ? <span className="field-error">{fieldErrors.lastName}</span> : null}
          </label>
          <label className="field">
            Birth date
            <input
              type="text"
              value={birthDate}
              onChange={(event) => setBirthDate(formatBirthDateInput(event.target.value))}
              placeholder="__/__/____"
              autoComplete="bday"
              inputMode="numeric"
              required
            />
            {fieldErrors.birthDate ? <span className="field-error">{fieldErrors.birthDate}</span> : null}
          </label>
          <div className="field">
            <span>Gender</span>
            <div className="auth-segmented" role="group" aria-label="Gender">
              {genderOptions.map((option) => (
                <button
                  aria-pressed={gender === option.value}
                  className={gender === option.value ? "active" : ""}
                  key={option.value}
                  onClick={() => setGender(option.value)}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
            {fieldErrors.gender ? <span className="field-error">{fieldErrors.gender}</span> : null}
          </div>
        </>
      ) : null}
      {!isVerificationStep && !isSignupDetailsStep ? (
        <>
          <label className="field">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
            {fieldErrors.email ? <span className="field-error">{fieldErrors.email}</span> : null}
          </label>
          <label className="field">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
            />
            {fieldErrors.password ? <span className="field-error">{fieldErrors.password}</span> : null}
          </label>
          {!isSignup ? (
            <Link className="auth-side-link" to="/password-reset">
              Forgot password ?
            </Link>
          ) : null}
          {isSignupCredentialsStep ? (
            <>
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
          <div className="captcha-panel" aria-label="Security check">
            <div className="captcha-code" aria-label={`Security code ${captchaChallenge}`}>
              {captchaChallenge.split("").map((character, index) => (
                <span key={`${character}-${index}`}>{character}</span>
              ))}
            </div>
            <button aria-label="Refresh security code" onClick={refreshCaptcha} type="button">
              <RefreshCw aria-hidden="true" />
            </button>
          </div>
          <label className="field">
            Security code
            <input
              autoComplete="off"
              inputMode="text"
              onChange={(event) => setCaptchaAnswer(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
              placeholder="Enter code"
              type="text"
              value={captchaAnswer}
              required
            />
            {fieldErrors.captcha ? <span className="field-error">{fieldErrors.captcha}</span> : null}
          </label>
        </>
      ) : null}
      {notice ? <p className="form-success">{removeSentenceDots(notice)}</p> : null}
      {error ? (
        <p className="form-alert">
          <AlertCircle aria-hidden="true" />
          {removeSentenceDots(error)}
        </p>
      ) : null}
      <div className="auth-action-row">
        {isSignupDetailsStep ? (
          <Button onClick={handleDetailsBack} type="button" variant="secondary">
            Back
          </Button>
        ) : null}
        <Button
          className={isSignup && !isVerificationStep ? "signup-button" : ""}
          icon={isVerificationStep ? MailCheck : isSignup ? UserPlus : LogIn}
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "Working"
            : isVerificationStep
              ? "Verify email"
              : isSignupCredentialsStep
                ? "Continue"
                : isSignup
                  ? "Create account"
                  : "Enter account"}
        </Button>
        {isVerificationStep ? (
          <Button icon={RefreshCw} onClick={handleResendCode} type="button" variant="secondary" disabled={isResending}>
            {isResending ? "Sending" : "Resend"}
          </Button>
        ) : null}
      </div>
      {isSignup && !isVerificationStep ? (
        <p className="auth-switch-copy">
          Have an account? <Link to="/login">Sign in</Link>
        </p>
      ) : null}
    </form>
  );
}
