import { useState } from "react";
import "./admin.css";

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      className={"admin-toggle" + (checked ? " on" : "")}
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      aria-label={checked ? "Enabled" : "Disabled"}
    >
      <span />
    </button>
  );
}

function AdminSettings() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [compactTables, setCompactTables] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [activityReminders, setActivityReminders] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = (event) => {
    event.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const resetDefaults = () => {
    setEmailAlerts(true);
    setCompactTables(false);
    setAutoRefresh(true);
    setActivityReminders(false);
  };

  return (
    <div className="admin-settings-page">
      <div className="admin-page-header-row">
        <div>
          <span className="admin-eyebrow">Workspace preferences</span>
          <h1 className="admin-page-title">Settings</h1>
          <p className="admin-page-subtitle">
            Configure notifications, dashboard behaviour and the admin workspace.
          </p>
        </div>
        <div className="admin-settings-status">
          <span className="admin-settings-status-dot" />
          Admin workspace
        </div>
      </div>

      {saved && (
        <div className="admin-alert admin-alert-success">
          Your preferences have been saved for this session.
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="admin-settings-grid">
          <section className="admin-panel admin-settings-card">
            <div className="admin-settings-card-heading">
              <div className="admin-settings-card-icon">✉</div>
              <div>
                <span>Communication</span>
                <h3>Notifications</h3>
              </div>
            </div>

            <div className="admin-setting-row">
              <div>
                <p className="admin-setting-title">New registration alerts</p>
                <p className="admin-setting-desc">
                  Notify you when a new user submits a registration request.
                </p>
              </div>
              <Toggle checked={emailAlerts} onChange={setEmailAlerts} />
            </div>

            <div className="admin-setting-row">
              <div>
                <p className="admin-setting-title">Activity reminders</p>
                <p className="admin-setting-desc">
                  Show reminders when sustainability activity data needs attention.
                </p>
              </div>
              <Toggle checked={activityReminders} onChange={setActivityReminders} />
            </div>
          </section>

          <section className="admin-panel admin-settings-card">
            <div className="admin-settings-card-heading">
              <div className="admin-settings-card-icon">▦</div>
              <div>
                <span>Interface</span>
                <h3>Display &amp; data</h3>
              </div>
            </div>

            <div className="admin-setting-row">
              <div>
                <p className="admin-setting-title">Compact tables</p>
                <p className="admin-setting-desc">
                  Reduce table row height for a denser management view.
                </p>
              </div>
              <Toggle checked={compactTables} onChange={setCompactTables} />
            </div>

            <div className="admin-setting-row">
              <div>
                <p className="admin-setting-title">Auto-refresh dashboard</p>
                <p className="admin-setting-desc">
                  Keep overview metrics refreshed while the console is open.
                </p>
              </div>
              <Toggle checked={autoRefresh} onChange={setAutoRefresh} />
            </div>
          </section>

          <section className="admin-panel admin-settings-card admin-settings-wide">
            <div className="admin-settings-card-heading">
              <div className="admin-settings-card-icon">✓</div>
              <div>
                <span>Recommended configuration</span>
                <h3>CarbonTrack admin workspace</h3>
              </div>
            </div>

            <div className="admin-settings-checklist">
              <div><span>01</span><p>Keep registration alerts enabled so pending users are reviewed quickly.</p></div>
              <div><span>02</span><p>Use Activity Categories as the visual master-data hub for Transport, Electricity, Food and Shopping.</p></div>
              <div><span>03</span><p>Use compact tables only when you need to manage a large number of records.</p></div>
            </div>
          </section>
        </div>

        <div className="admin-settings-actions">
          <button type="button" className="admin-btn-secondary" onClick={resetDefaults}>
            Reset defaults
          </button>
          <button type="submit" className="admin-btn-primary">
            Save preferences
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminSettings;
