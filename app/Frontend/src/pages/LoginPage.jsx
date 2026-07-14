import LoginForm from "../components/auth/LoginForm.jsx";

export default function LoginPage({ initialMode = "login" }) {
  const isSignup = initialMode === "signup";

  return (
    <div className="page auth-page">
      <section className="auth-panel" aria-labelledby="login-title">
        <p className="eyebrow">Account</p>
        <h1 id="login-title">{isSignup ? "Create account" : "Member access"}</h1>
        <LoginForm initialMode={initialMode} />
      </section>
    </div>
  );
}
