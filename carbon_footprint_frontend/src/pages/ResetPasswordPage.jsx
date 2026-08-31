import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import "../App.css";
import { useAuth } from "../context/AuthContext";
import { resetPassword } from "../services/api";

function ResetPasswordPage() {
  const navigate = useNavigate();
  const { user, completeFirstLogin, logout } = useAuth();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  // Only signed-in users land here, and only while their
  // mandatory first-time reset is still outstanding.
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!user.firstLogin && !done) {
    return <Navigate to={user.role === "ROLE_ADMIN" ? "/admin/dashboard" : "/user/dashboard"} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword({ email: user.email, newPassword });
      completeFirstLogin();
      setDone(true);
    } catch (err) {
      setError(err.message || "Could not reset password.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinue = () => {
    navigate(user.role === "ROLE_ADMIN" ? "/admin/dashboard" : "/user/dashboard", { replace: true });
  };

  return (
    <div className="registration-page">
      <div className="registration-left">
        <div className="registration-logo">
          <span>🌿</span>
          <div>
            <strong>CarbonTrack</strong>
            <small>Carbon Footprint Monitoring</small>
          </div>
        </div>

        <div className="registration-left-content">
          <p className="registration-small-title">FIRST-TIME LOGIN</p>
          <h1>
            Let's secure
            <span> your account. </span>
          </h1>
          <p>
            You signed in with a temporary password. Choose a new
            password to finish setting up your account before you
            continue.
          </p>
          <div className="registration-benefits">
            <div><span>✓</span> Keeps your account secure</div>
            <div><span>✓</span> Required only once</div>
            <div><span>✓</span> Takes less than a minute</div>
          </div>
        </div>

        <p className="registration-left-footer">
          Small choices. Meaningful impact.
        </p>
      </div>

      <div className="registration-right">
        <div className="registration-form-wrapper">
          {!done && (
            <>
              <div className="registration-heading">
                <p className="registration-step-text">RESET PASSWORD</p>
                <h2>Set a New Password</h2>
                <p>Signed in as <strong>{user.email}</strong>. Enter your temporary password and choose a new one.</p>
              </div>

              {error && (
                <div
                  style={{
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    color: "#b91c1c",
                    borderRadius: "10px",
                    padding: "12px 16px",
                    marginBottom: "18px",
                    fontSize: "14px",
                  }}
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="registration-form-group">
                  <label htmlFor="newPassword">
                    New Password <span>*</span>
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    required
                  />
                </div>

                <div className="registration-form-group">
                  <label htmlFor="confirmPassword">
                    Confirm New Password <span>*</span>
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    required
                  />
                </div>

                <div className="registration-form-actions">
                  <button
                    type="button"
                    className="registration-back-home"
                    onClick={() => {
                      logout();
                      navigate("/login");
                    }}
                  >
                    ← Cancel &amp; log out
                  </button>

                  <button type="submit" className="registration-next-btn" disabled={submitting}>
                    {submitting ? "Updating…" : "Update Password"}
                    <span>→</span>
                  </button>
                </div>
              </form>
            </>
          )}

          {done && (
            <>
              <div className="registration-heading">
                <p className="registration-step-text">ALL SET</p>
                <h2>Password Updated</h2>
                <p>Your password has been changed successfully. You can now continue into your account.</p>
              </div>

              <div className="registration-form-actions">
                <span />
                <button type="button" className="registration-next-btn" onClick={handleContinue}>
                  Continue
                  <span>→</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
