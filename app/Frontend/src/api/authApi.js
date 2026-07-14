import { acceptAccessToken, clearAccessToken, requestJson } from "./apiClient.js";

const LEGACY_LOCAL_AUTH_KEYS = [
  "marketly-local-auth-user",
  "marketly-local-password-reset",
  "marketly-local-verification",
];


function clearLegacyLocalAuth() {
  if (typeof window === "undefined") {
    return;
  }

  LEGACY_LOCAL_AUTH_KEYS.forEach((key) => window.localStorage.removeItem(key));
}


function getAuthPayload(payload) {
  return {
    ...payload,
    avatar_url: payload.avatarUrl ?? payload.avatar_url,
    birth_date: payload.birthDate ?? payload.birth_date,
  };
}


function normalizeUser(user) {
  if (!user) {
    return null;
  }

  return {
    ...user,
    avatarUrl: user.avatar_url ?? user.avatarUrl ?? null,
    birthDate: user.birth_date ?? user.birthDate ?? null,
    isEmailVerified: user.is_email_verified ?? user.isEmailVerified ?? true,
  };
}


function normalizeAuthResponse(data) {
  return {
    ...data,
    devVerificationCode: data.dev_verification_code,
    expiresIn: data.expires_in,
    requiresVerification: data.requires_verification ?? false,
    user: normalizeUser(data.user),
    verificationExpiresMinutes: data.verification_expires_minutes,
  };
}


function normalizePasswordResetResponse(data) {
  return {
    ...data,
    devResetCode: data.dev_reset_code ?? null,
    resetExpiresMinutes: data.reset_expires_minutes ?? 15,
  };
}


export async function loginUser(payload) {
  const data = await requestJson("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  clearLegacyLocalAuth();
  acceptAccessToken(data);
  return normalizeUser(data.user);
}


export async function registerUser(payload) {
  const data = await requestJson("/auth/register", {
    method: "POST",
    body: JSON.stringify(getAuthPayload(payload)),
  });
  clearLegacyLocalAuth();
  return normalizeAuthResponse(data);
}


export async function verifyEmail(payload) {
  const data = await requestJson("/auth/verify-email", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  acceptAccessToken(data);
  return normalizeAuthResponse(data);
}


export async function resendVerificationEmail(payload) {
  const data = await requestJson("/auth/resend-verification", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  return {
    ...data,
    devVerificationCode: data.dev_verification_code,
    requiresVerification: data.requires_verification ?? true,
    verificationExpiresMinutes: data.verification_expires_minutes,
  };
}


export async function requestPasswordReset(payload) {
  const data = await requestJson("/auth/password-reset/request", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return normalizePasswordResetResponse(data);
}


export async function confirmPasswordReset(payload) {
  const data = await requestJson("/auth/password-reset/confirm", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  clearAccessToken();
  return data;
}


export async function fetchCurrentUser() {
  clearLegacyLocalAuth();

  try {
    return normalizeUser(await requestJson("/auth/me", {}, { authRequired: true }));
  } catch (error) {
    if (error.status === 401) {
      clearAccessToken();
      return null;
    }

    throw error;
  }
}


export async function updateCurrentUser(payload) {
  return normalizeUser(
    await requestJson(
      "/auth/me",
      {
        method: "PATCH",
        body: JSON.stringify(getAuthPayload(payload)),
      },
      { authRequired: true },
    ),
  );
}


export async function deleteCurrentUser() {
  await requestJson("/auth/me", { method: "DELETE" }, { authRequired: true });
  clearAccessToken();
  clearLegacyLocalAuth();
}


export async function logoutUser() {
  try {
    await requestJson("/auth/logout", { method: "POST" }, { authRequired: true });
  } finally {
    clearAccessToken();
    clearLegacyLocalAuth();
  }
}
