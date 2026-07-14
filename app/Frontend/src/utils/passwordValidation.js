export function getPasswordChecks(password) {
  return [
    {
      key: "min",
      label: "Password contains more than 8 characters",
      valid: password.length > 8,
    },
    {
      key: "lowercase",
      label: "Password contains at least one lowercase letter",
      valid: /[a-z]/.test(password),
    },
    {
      key: "uppercase",
      label: "Password contains at least one uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      key: "number",
      label: "Password contains at least one numeric",
      valid: /\d/.test(password),
    },
    {
      key: "special",
      label: "Password contains at least one special character",
      valid: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

export function isPasswordReady(password) {
  return getPasswordChecks(password).every((check) => check.valid);
}
