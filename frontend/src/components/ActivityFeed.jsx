import React from "react";

function formatTimeAgo(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getLogMeta(item) {
  switch (item.type) {
    case "task_completed":
      return {
        icon: "🎯",
        title: "Task Completed",
        detail: `+${item.meta?.xpGain || 10} XP earned`,
        class: "type-completed",
      };
    case "task_missed":
      return {
        icon: "⚠️",
        title: "Task Overdue Penalty",
        detail: "Energy dropped by 15",
        class: "type-missed",
      };
    case "interaction":
      return {
        icon: "💖",
        title: `Pet ${item.meta?.interactionType || "Interaction"}`,
        detail: "+1 XP earned",
        class: "type-interaction",
      };
    case "task_reopened":
      return {
        icon: "🔄",
        title: "Task Reopened",
        detail: "Task marked incomplete",
        class: "type-reopened",
      };
    default:
      return {
        icon: "📌",
        title: "Activity Logged",
        detail: item.type,
        class: "type-default",
      };
  }
}

function ActivityFeed({ history = [], loading, onRefresh }) {
  return (
    <div className="activity-feed-panel">
      <div className="panel-header">
        <h3>📜 Activity History</h3>
        <button onClick={onRefresh} disabled={loading} className="icon-refresh-btn">
          🔄 Refresh
        </button>
      </div>

      {loading ? (
        <div className="feed-loading">Loading activity history...</div>
      ) : history.length === 0 ? (
        <div className="feed-empty">
          <p>No pet activities recorded yet.</p>
          <small>Complete tasks or interact with your pet to see logs here!</small>
        </div>
      ) : (
        <div className="feed-list">
          {history.map((item, index) => {
            const meta = getLogMeta(item);
            return (
              <div key={item.id || index} className={`feed-item ${meta.class}`}>
                <span className="feed-icon">{meta.icon}</span>
                <div className="feed-content">
                  <div className="feed-title-row">
                    <span className="feed-title">{meta.title}</span>
                    <span className="feed-time">{formatTimeAgo(item.createdAt)}</span>
                  </div>
                  <span className="feed-detail">{meta.detail}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ActivityFeed;
