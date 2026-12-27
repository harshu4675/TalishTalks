import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { onUnauthorized, requestTokenProvider } from "../api/http.js";
import {
  abandonSession,
  fetchProfile,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
} from "./authService.js";
import { hasStoredToken, readToken, writeUser } from "./session.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [status, setStatus] = useState(
    () => (hasStoredToken() ? "initialising" : "unauthenticated"),
  );
  const [user, setUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    requestTokenProvider.setTokenReader(readToken);
    return () => requestTokenProvider.setTokenReader(() => null);
  }, []);

  const adoptSession = useCallback((nextUser) => {
    if (!mounted.current) return;
    setUser(nextUser);
    setStatus("authenticated");
    setError(null);
  }, []);

  const discardSession = useCallback(() => {
    if (!mounted.current) return;
    abandonSession();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  useEffect(() => {
    let cancelled = false;

    const restore = async () => {
      if (!hasStoredToken()) {
        if (!cancelled) setStatus("unauthenticated");
        return;
      }

      try {
        const profile = await fetchProfile();
        if (cancelled) return;
        adoptSession(profile);
      } catch {
        if (cancelled) return;
        abandonSession();
        setUser(null);
        setStatus("unauthenticated");
      }
    };

    restore();
    return () => {
      cancelled = true;
    };
  }, [adoptSession]);

  useEffect(() => {
    return onUnauthorized(() => {
      discardSession();
    });
  }, [discardSession]);

  const register = useCallback(
    async (payload) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const { user: nextUser, message } = await registerRequest(payload);
        adoptSession(nextUser);
        return { user: nextUser, message };
      } catch (caught) {
        if (mounted.current) setError(caught);
        throw caught;
      } finally {
        if (mounted.current) setIsSubmitting(false);
      }
    },
    [adoptSession],
  );

  const login = useCallback(
    async (payload) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const { user: nextUser, message } = await loginRequest(payload);
        adoptSession(nextUser);
        return { user: nextUser, message };
      } catch (caught) {
        if (mounted.current) setError(caught);
        throw caught;
      } finally {
        if (mounted.current) setIsSubmitting(false);
      }
    },
    [adoptSession],
  );

  const logout = useCallback(async () => {
    setIsSubmitting(true);
    try {
      await logoutRequest();
    } finally {
      discardSession();
      if (mounted.current) setIsSubmitting(false);
    }
  }, [discardSession]);

  const updateUser = useCallback((patch) => {
    setUser((current) => {
      if (!current) return current;
      const next = { ...current, ...patch };
      writeUser(next);
      return next;
    });
  }, []);

  const setProfile = useCallback((nextUser) => {
    if (!nextUser) return;
    setUser(nextUser);
    writeUser(nextUser);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({
      status,
      user,
      error,
      isSubmitting,
      isAuthenticated: status === "authenticated",
      isInitialising: status === "initialising",
      register,
      login,
      logout,
      updateUser,
      setProfile,
      clearError,
    }),
    [status, user, error, isSubmitting, register, login, logout, updateUser, setProfile, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthContext };
export default AuthProvider;
