import { useEffect, useMemo, useState } from "react";
import {
  deleteCurrentUser,
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  resendVerificationEmail,
  updateCurrentUser,
  verifyEmail,
} from "../api/authApi.js";
import { AuthContext } from "./authContextValue.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadUser() {
      try {
        const currentUser = await fetchCurrentUser();

        if (isMounted) {
          setUser(currentUser);
        }
      } catch (error) {
        console.warn("Could not restore the authenticated session:", error);

        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsAuthLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      isAuthLoading,
      user,
      isAuthenticated: Boolean(user),
      login: async (credentials) => {
        const authenticatedUser = await loginUser(credentials);
        setUser(authenticatedUser);
        return authenticatedUser;
      },
      signup: async (credentials) => {
        const registration = await registerUser(credentials);

        if (!registration.requiresVerification) {
          setUser(registration.user);
        }

        return registration;
      },
      verifyEmail: async (payload) => {
        const verification = await verifyEmail(payload);
        setUser(verification.user);
        return verification;
      },
      resendVerificationEmail,
      updateProfile: async (profile) => {
        const updatedUser = await updateCurrentUser(profile);
        setUser(updatedUser);
        return updatedUser;
      },
      completeSignup: (verifiedUser) => {
        setUser(verifiedUser);
      },
      deleteAccount: async () => {
        await deleteCurrentUser();
        setUser(null);
      },
      logout: async () => {
        await logoutUser();
        setUser(null);
      },
    }),
    [isAuthLoading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
