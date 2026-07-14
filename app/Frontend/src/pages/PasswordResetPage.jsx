import PasswordResetForm from "../components/auth/PasswordResetForm.jsx";

export default function PasswordResetPage() {
  return (
    <div className="page auth-page">
      <section className="auth-panel" aria-labelledby="reset-title">
        <p className="eyebrow">Account</p>
        <h1 id="reset-title">Reset password</h1>
        <PasswordResetForm />
      </section>
    </div>
  );
}
