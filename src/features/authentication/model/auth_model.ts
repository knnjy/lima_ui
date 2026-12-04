import { supabase } from "../../../app/providers/supabase_client";

export async function signIn(email: string, password: string) {
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signUp(email: string, password: string) {
  const redirectUrl = new URL("/verify-email", window.location.origin);
  redirectUrl.searchParams.set("email", email);

  return supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: redirectUrl.toString(),
    },
  });
}

export async function getCurrentUser() {
  return supabase.auth.getUser();
}

export async function isEmailVerified(expectedEmail: string) {
  if (!expectedEmail.trim()) {
    return { verified: false, error: null };
  }

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();
  if (sessionError) {
    return { verified: false, error: sessionError };
  }

  if (!sessionData.session) {
    const callbackUrl = new URL(window.location.href);
    const code = callbackUrl.searchParams.get("code");

    if (code) {
      const { error: exchangeError } =
        await supabase.auth.exchangeCodeForSession(code);
      if (exchangeError) {
        return { verified: false, error: exchangeError };
      }
    } else {
      const callbackTokens = new URLSearchParams(callbackUrl.hash.slice(1));
      const accessToken = callbackTokens.get("access_token");
      const refreshToken = callbackTokens.get("refresh_token");

      if (accessToken && refreshToken) {
        const { error: setSessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (setSessionError) {
          return { verified: false, error: setSessionError };
        }
      }
    }
  }

  const { data: currentSession, error: currentSessionError } =
    await supabase.auth.getSession();
  if (currentSessionError) {
    return { verified: false, error: currentSessionError };
  }

  if (!currentSession.session) {
    return { verified: false, error: null };
  }

  const { data, error } = await supabase.auth.getUser();

  if (error) {
    return { verified: false, error };
  }

  if (data.user?.email?.trim().toLowerCase() !== expectedEmail.trim().toLowerCase()) {
    return { verified: false, error: null };
  }

  const confirmedAt =
    data.user?.email_confirmed_at ??
    data.user?.confirmed_at ??
    null;

  return { verified: Boolean(confirmedAt), error: null };
}

export async function resendVerificationEmail(email: string) {
  return supabase.auth.resend({
    type: "signup",
    email,
  });
}

export async function signOut() {
  return supabase.auth.signOut({ scope: "local" });
}
