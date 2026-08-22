import React, { useEffect, useState } from "react";
import PetDisplay from "./components/PetDisplay";
import PetInteractions from "./components/PetInteractions";
import TaskManager from "./components/TaskManager";
import ActivityFeed from "./components/ActivityFeed";
import AnalyticsView from "./components/AnalyticsView";
import AchievementsView from "./components/AchievementsView";
import { petApi } from "./services/petApi";
import { getApiBaseUrl, setCustomApiUrl } from "./services/config";

function App() {
  const [pet, setPet] = useState(null);
  const [history, setHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [achievements, setAchievements] = useState([]);
  
  const [loadingPet, setLoadingPet] = useState(true);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [loadingAchievements, setLoadingAchievements] = useState(false);
  
  const [cooldownError, setCooldownError] = useState("");
  const [floatingText, setFloatingText] = useState("");
  const [activeTab, setActiveTab] = useState("tasks");
  const [toastMessage, setToastMessage] = useState(null);

  // Server connection modal state
  const [showServerModal, setShowServerModal] = useState(false);
  const [apiUrlInput, setApiUrlInput] = useState(getApiBaseUrl());
  const [serverStatus, setServerStatus] = useState("checking"); // 'connected', 'error', 'checking'

  async function checkServerHealth(targetUrl = getApiBaseUrl()) {
    setServerStatus("checking");
    let url = targetUrl.trim();
    if (url.endsWith("/")) url = url.slice(0, -1);
    if (!url.endsWith("/api") && !url.includes("/api/")) url = `${url}/api`;

    try {
      const res = await fetch(`${url}/health`, { signal: AbortSignal.timeout(6000) });
      if (res.ok) {
        setServerStatus("connected");
        return true;
      } else {
        setServerStatus("error");
        return false;
      }
    } catch {
      setServerStatus("error");
      return false;
    }
  }

  function handleSaveServerUrl(e) {
    e?.preventDefault();
    setCustomApiUrl(apiUrlInput);
    checkServerHealth(apiUrlInput);
    loadPet();
    refreshAuxiliaryData();
    setShowServerModal(false);
    triggerToast("Server Updated ⚙️", `Connected to ${apiUrlInput}`, "🌐");
  }

  function handleResetServerUrl() {
    setCustomApiUrl(null);
    const defaultUrl = getApiBaseUrl();
    setApiUrlInput(defaultUrl);
    checkServerHealth(defaultUrl);
    loadPet();
    refreshAuxiliaryData();
    setShowServerModal(false);
    triggerToast("Server Reset 🔄", "Reverted to default API URL", "⚙️");
  }

  // Fetch pet state
  async function loadPet() {
    try {
      setLoadingPet(true);
      const data = await petApi.getPet();
      setPet(data);
      setServerStatus("connected");
    } catch (err) {
      console.error("Failed to load pet:", err);
      setServerStatus("error");
    } finally {
      setLoadingPet(false);
    }
  }

  // Fetch activity history
  async function loadHistory() {
    try {
      setLoadingFeed(true);
      const data = await petApi.getHistory(50);
      setHistory(data);
    } catch (err) {
      console.error("Failed to load history:", err);
    } finally {
      setLoadingFeed(false);
    }
  }

  // Fetch analytics summary
  async function loadAnalytics() {
    try {
      setLoadingAnalytics(true);
      const data = await petApi.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error("Failed to load analytics:", err);
    } finally {
      setLoadingAnalytics(false);
    }
  }

  // Fetch achievements
  async function loadAchievements() {
    try {
      setLoadingAchievements(true);
      const data = await petApi.getAchievements();
      setAchievements(data);
    } catch (err) {
      console.error("Failed to load achievements:", err);
    } finally {
      setLoadingAchievements(false);
    }
  }

  function triggerFloatingText(text) {
    setFloatingText(text);
    setTimeout(() => setFloatingText(""), 2000);
  }

  function triggerToast(title, description, icon = "📜") {
    setToastMessage({ title, description, icon });
    setTimeout(() => setToastMessage(null), 5000);
  }

  // Helper to reload auxiliary state
  function refreshAuxiliaryData() {
    loadHistory();
    loadAnalytics();
    loadAchievements();
  }

  useEffect(() => {
    checkServerHealth();
    loadPet();
    refreshAuxiliaryData();
  }, []);

  // Handle manual pet interaction
  async function handleInteract(type) {
    setCooldownError("");
    try {
      const updatedPet = await petApi.interact(type);
      setPet(updatedPet);
      const boosts = { pet: "+3 Energy", feed: "+6 Energy", play: "+8 Energy" };
      triggerFloatingText(boosts[type] || "+Energy");
      refreshAuxiliaryData();
    } catch (err) {
      console.warn("Pet interaction failed:", err.message);
      setCooldownError(err.message || "Your companion needs a short rest before playing again.");
    }
  }

  // Callback when task state changes (created, deleted, completed)
  function handleTaskStateChanged() {
    refreshAuxiliaryData();
  }

  // Callback when pet updates via task completion
  function handlePetUpdate(updatedPet, message, newlyUnlocked = []) {
    if (updatedPet) setPet(updatedPet);
    if (message) triggerFloatingText(message);
    if (newlyUnlocked && newlyUnlocked.length > 0) {
      triggerToast("Achievement Stamped! 🌿", "You unlocked a new milestone in your journey journal!", "🐾");
    }
    refreshAuxiliaryData();
  }

  return (
    <div className="app-container">
      {/* HAND-STAMPED ACHIEVEMENT TOAST */}
      {toastMessage && (
        <div className="achievement-toast">
          <span className="toast-stamp-badge">UNLOCKED</span>
          <span className="toast-icon">{toastMessage.icon}</span>
          <div className="toast-content">
            <h4>{toastMessage.title}</h4>
            <p>{toastMessage.description}</p>
          </div>
          <button onClick={() => setToastMessage(null)}>×</button>
        </div>
      )}

      {/* BACKEND SERVER CONFIG MODAL */}
      {showServerModal && (
        <div className="modal-overlay" onClick={() => setShowServerModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>⚙️ Backend API Server Settings</h3>
              <button className="close-btn" onClick={() => setShowServerModal(false)}>×</button>
            </div>
            <form onSubmit={handleSaveServerUrl} className="server-config-form">
              <p className="server-config-desc">
                Set your deployed Render backend URL (or local API server) to connect your Productivity Pet journal.
              </p>
              <div className="form-group">
                <label>Backend API Base URL:</label>
                <input
                  type="url"
                  className="server-input"
                  value={apiUrlInput}
                  onChange={(e) => setApiUrlInput(e.target.value)}
                  placeholder="https://your-backend.onrender.com/api"
                  required
                />
              </div>
              <div className="status-indicator-box">
                <span>Status: </span>
                {serverStatus === "connected" && <strong className="status-online">🟢 Online & Connected</strong>}
                {serverStatus === "error" && <strong className="status-offline">🔴 Unreachable (Check URL or Render Cold-Start)</strong>}
                {serverStatus === "checking" && <strong className="status-checking">🟡 Testing connection...</strong>}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={handleResetServerUrl}>
                  Reset Default
                </button>
                <button type="submit" className="btn-primary">
                  Save & Connect
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header className="app-header">
        <div className="header-brand">
          <div className="brand-logo-sketch">
            <svg viewBox="0 0 24 24">
              <path d="M12 14c-2.76 0-5 2.24-5 5 0 .55.45 1 1 1h8c.55 0 1-.45 1-1 0-2.76-2.24-5-5-5zm-5-3c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm10 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm-8.5-5c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm7 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/>
            </svg>
          </div>
          <div>
            <h1>Productivity Pet</h1>
            <p className="brand-tagline">A cozy focus journal & pet raising companion</p>
          </div>
        </div>

        <nav className="nav-tabs">
          <button
            className={`tab-btn ${activeTab === "tasks" ? "active" : ""}`}
            onClick={() => setActiveTab("tasks")}
          >
            Tasks & Goals
          </button>
          <button
            className={`tab-btn ${activeTab === "analytics" ? "active" : ""}`}
            onClick={() => setActiveTab("analytics")}
          >
            Journal Stats
          </button>
          <button
            className={`tab-btn ${activeTab === "achievements" ? "active" : ""}`}
            onClick={() => setActiveTab("achievements")}
          >
            Milestones ({achievements.length})
          </button>
          <button
            className={`tab-btn ${activeTab === "activity" ? "active" : ""}`}
            onClick={() => setActiveTab("activity")}
          >
            Activity Log
          </button>
          <button
            className={`tab-btn server-btn ${serverStatus === "error" ? "server-btn-error" : ""}`}
            onClick={() => {
              setApiUrlInput(getApiBaseUrl());
              setShowServerModal(true);
            }}
            title="Backend Server Connection Settings"
          >
            ⚙️ Server {serverStatus === "connected" ? "🟢" : serverStatus === "error" ? "🔴" : "🟡"}
          </button>
        </nav>
      </header>

      {/* MAIN LAYOUT */}
      <div className="main-layout">
        {/* LEFT COLUMN: PET SIDEBAR */}
        <aside className="pet-sidebar">
          <PetDisplay
            pet={pet}
            loading={loadingPet}
            floatingText={floatingText}
          />
          <PetInteractions
            onInteract={handleInteract}
            loading={loadingPet}
            cooldownError={cooldownError}
          />
        </aside>

        {/* RIGHT COLUMN: DYNAMIC TABS CONTENT */}
        <main className="tab-content">
          {activeTab === "tasks" && (
            <TaskManager
              onTaskStateChanged={handleTaskStateChanged}
              onPetUpdate={handlePetUpdate}
            />
          )}

          {activeTab === "analytics" && (
            <AnalyticsView
              analytics={analytics}
              loading={loadingAnalytics}
              onRefresh={loadAnalytics}
            />
          )}

          {activeTab === "achievements" && (
            <AchievementsView
              unlockedAchievements={achievements}
              loading={loadingAchievements}
              onRefresh={loadAchievements}
            />
          )}

          {activeTab === "activity" && (
            <ActivityFeed
              history={history}
              loading={loadingFeed}
              onRefresh={loadHistory}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
