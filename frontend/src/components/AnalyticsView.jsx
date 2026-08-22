import React from "react";

function AnalyticsView({ analytics, loading, onRefresh }) {
  if (loading || !analytics) {
    return <div className="analytics-loading">Loading analytics summary...</div>;
  }

  const {
    totalTasks = 0,
    completedTasks = 0,
    pendingTasks = 0,
    completionRate = 0,
    streakCount = 0,
    longestStreak = 0,
    petLevel = 1,
    petMood = "neutral",
    completedByPriority = { low: 0, medium: 0, high: 0 },
  } = analytics;

  return (
    <div className="analytics-panel">
      <div className="panel-header">
        <h2>📊 Productivity Analytics</h2>
        <button onClick={onRefresh} className="icon-refresh-btn">
          🔄 Refresh
        </button>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card highlight-card">
          <span className="card-icon">🎯</span>
          <div className="card-data">
            <span className="card-value">{completionRate}%</span>
            <span className="card-label">Completion Rate</span>
          </div>
        </div>

        <div className="analytics-card">
          <span className="card-icon">🔥</span>
          <div className="card-data">
            <span className="card-value">{streakCount}d</span>
            <span className="card-label">Current Streak</span>
            <small>Record: {longestStreak}d</small>
          </div>
        </div>

        <div className="analytics-card">
          <span className="card-icon">⭐</span>
          <div className="card-data">
            <span className="card-value">Lvl {petLevel}</span>
            <span className="card-label">Pet Level</span>
            <small>Mood: {petMood}</small>
          </div>
        </div>

        <div className="analytics-card">
          <span className="card-icon">📋</span>
          <div className="card-data">
            <span className="card-value">{completedTasks} / {totalTasks}</span>
            <span className="card-label">Tasks Completed</span>
            <small>{pendingTasks} pending</small>
          </div>
        </div>
      </div>

      <div className="priority-breakdown-section">
        <h3>Completed Tasks by Priority</h3>
        <div className="priority-bars">
          <div className="priority-bar-item">
            <div className="bar-label">
              <span>High Priority</span>
              <span>{completedByPriority.high || 0} completed</span>
            </div>
            <div className="bar-track">
              <div
                className="bar-fill high-fill"
                style={{
                  width: `${completedTasks ? ((completedByPriority.high || 0) / completedTasks) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          <div className="priority-bar-item">
            <div className="bar-label">
              <span>Medium Priority</span>
              <span>{completedByPriority.medium || 0} completed</span>
            </div>
            <div className="bar-track">
              <div
                className="bar-fill medium-fill"
                style={{
                  width: `${completedTasks ? ((completedByPriority.medium || 0) / completedTasks) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          <div className="priority-bar-item">
            <div className="bar-label">
              <span>Low Priority</span>
              <span>{completedByPriority.low || 0} completed</span>
            </div>
            <div className="bar-track">
              <div
                className="bar-fill low-fill"
                style={{
                  width: `${completedTasks ? ((completedByPriority.low || 0) / completedTasks) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsView;
