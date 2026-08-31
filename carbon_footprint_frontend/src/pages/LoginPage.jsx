import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../App.css";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../services/api";

const GOOGLE_SCRIPT_SRC = "https://accounts.google.com/gsi/client";

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  const existing = document.querySelector(`script[src="${GOOGLE_SCRIPT_SRC}"]`);
  if (existing) {
    return new Promise((resolve, reject) => {
      const timeout = window.setTimeout(() => reject(new Error("Google Sign-In took too long to load.")), 10000);
      existing.addEventListener("load", () => { window.clearTimeout(timeout); resolve(); }, { once: true });
      existing.addEventListener("error", () => { window.clearTimeout(timeout); reject(new Error("Google Sign-In could not be loaded.")); }, { once: true });
    });
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GOOGLE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Google Sign-In could not be loaded."));
    document.head.appendChild(script);
  });
}

function LoginPage() {
  const navigate = useNavigate();
  const { login, completeGoogleLogin } = useAuth();
  const googleButtonRef = useRef(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(true);
  const [redirectHandling, setRedirectHandling] = useState(false);
  const [error, setError] = useState("");
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

  const finishLogin = useCallback((result) => {
    if (result.firstLogin) {
      navigate("/reset-password");
    } else {
      navigate(result.role === "ROLE_ADMIN" ? "/admin/dashboard" : "/user/dashboard");
    }
  }, [navigate]);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;

    const params = new URLSearchParams(hash);
    const token = params.get("google_token");
    const googleError = params.get("google_error");

    if (!token && !googleError) return;

    // Remove the token/error from the visible URL immediately.
    window.history.replaceState(
      null,
      document.title,
      `${window.location.pathname}${window.location.search}`
    );

    if (googleError) {
      setError(googleError);
      return;
    }

    setRedirectHandling(true);
    try {
      const result = completeGoogleLogin({
        accessToken: token,
        role: params.get("role") || "ROLE_USER",
        id: params.get("id") ? Number(params.get("id")) : null,
        name: params.get("name") || params.get("email") || "User",
        email: params.get("email") || "",
        firstLogin: params.get("firstLogin") === "true",
      });
      finishLogin(result);
    } catch (err) {
      setError(err.message || "Google sign-in could not be completed.");
      setRedirectHandling(false);
    }
  }, [completeGoogleLogin, finishLogin]);

  useEffect(() => {
    let cancelled = false;
    if (!googleClientId || googleClientId === "your-google-oauth-web-client-id") {
      setGoogleLoading(false);
      return undefined;
    }

    loadGoogleScript()
      .then(() => {
        if (cancelled || !googleButtonRef.current || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: googleClientId,
          ux_mode: "redirect",
          login_uri: `${API_BASE_URL}/api/auth/google/redirect`,
          color_scheme: "light",
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        googleButtonRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(googleButtonRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          width: Math.min(440, googleButtonRef.current.clientWidth || 440),
          logo_alignment: "left",
        });
        setGoogleLoading(false);
      })
      .catch((err) => {
        if (!cancelled) {
          setGoogleLoading(false);
          setError(err.message || "Google Sign-In is unavailable right now.");
        }
      });

    return () => { cancelled = true; };
  }, [googleClientId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const result = await login(email, password);
      finishLogin(result);
    } catch (err) {
      setError(err.message || "Invalid email/username or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="registration-page login-page-professional">
      <div className="registration-left">
        <Link to="/" className="registration-logo"><span>🌿</span><div><strong>CarbonTrack</strong><small>Carbon Footprint Monitoring</small></div></Link>
        <div className="registration-left-content">
          <p className="registration-small-title">WELCOME BACK</p>
          <h1>Pick up right where<span> you left off.</span></h1>
          <p>Log in to CarbonTrack to keep track of your environmental impact and sustainable habits.</p>
          <div className="registration-benefits"><div><span>✓</span>Track your everyday activities</div><div><span>✓</span>Understand your carbon footprint</div><div><span>✓</span>Receive sustainability insights</div></div>
        </div>
        <p className="registration-left-footer">Small choices. Meaningful impact.</p>
      </div>

      <div className="registration-right">
        <div className="registration-form-wrapper login-form-wrapper">
          <div className="registration-heading">
            <p className="registration-step-text">SECURE ACCOUNT ACCESS</p>
            <h2>Log In to Your Account</h2>
            <p>Use your CarbonTrack credentials or continue securely with your verified Google account.</p>
          </div>

          {error && <div className="login-error" role="alert"><span>!</span><div>{error}</div></div>}

          <div className="google-login-card">
            <div className="google-button-slot">
              {googleLoading && !redirectHandling && <span className="google-loading">Loading Google Sign-In…</span>}
              {redirectHandling && <span className="google-loading">Completing Google sign-in…</span>}
              {!googleLoading && (!googleClientId || googleClientId === "your-google-oauth-web-client-id") && <span className="google-config-note">Google Sign-In is ready after adding <code>VITE_GOOGLE_CLIENT_ID</code>.</span>}
              <div ref={googleButtonRef} aria-label="Continue with Google" />
            </div>
          </div>

          <div className="login-divider"><span>OR</span></div>

          <form onSubmit={handleSubmit}>
            <div className="registration-form-group"><label htmlFor="email">Email Address <span>*</span></label><input id="email" type="text" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address or username" required autoFocus /></div>
            <div className="registration-form-group"><label htmlFor="password">Password <span>*</span></label><input id="password" type="password" name="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required autoComplete="current-password" /></div>
            <div className="registration-form-actions"><Link to="/" className="registration-back-home">← Back to Home</Link><button type="submit" className="registration-next-btn" disabled={submitting}>{submitting ? "Signing in…" : "Log In"}<span>→</span></button></div>
          </form>

          <p className="login-register-copy">New to CarbonTrack? <Link to="/register">Create an account</Link></p>
          <p className="login-security-note"><span>✓</span>Your credentials are securely handled by CarbonTrack. Google sign-in uses Google's verified identity token.</p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
