import React from "react";

const ALL_ACHIEVEMENTS = [
  { key: "first_task", title: "First Steps", description: "Complete your first task.", icon: "🌱" },
  { key: "streak_3", title: "On a Roll", description: "Reach a 3-day completion streak.", icon: "🔥" },
  { key: "streak_7", title: "Habit Formed", description: "Reach a 7-day completion streak.", icon: "⚡" },
  { key: "level_5", title: "Growing Strong", description: "Reach level 5 with your pet.", icon: "🐣" },
  { key: "level_10", title: "Legendary Companion", description: "Reach level 10 with your pet.", icon: "🐲" },
  { key: "tasks_25", title: "Task Crusher", description: "Complete 25 tasks in total.", icon: "👑" },
];

function AchievementsView({ unlockedAchievements = [], loading, onRefresh }) {
  const unlockedKeys = new Set(unlockedAchievements.map((a) => a.key));

  return (
    <div className="achievements-panel">
      <div className="panel-header">
        <div>
          <h2>🏆 Milestones & Achievements</h2>
          <p className="subtitle">Earn trophies as you boost your productivity and care for your pet.</p>
        </div>
        <button onClick={onRefresh} className="icon-refresh-btn">
          🔄 Refresh
        </button>
      </div>

      {loading ? (
        <div className="achievements-loading">Checking unlocked achievements...</div>
      ) : (
        <div className="achievements-grid">
          {ALL_ACHIEVEMENTS.map((def) => {
            const isUnlocked = unlockedKeys.has(def.key);
            const unlockedData = unlockedAchievements.find((a) => a.key === def.key);

            return (
              <div
                key={def.key}
                className={`achievement-card ${isUnlocked ? "unlocked" : "locked"}`}
              >
                <div className="achievement-badge">
                  <span className="badge-icon">{def.icon}</span>
                  {isUnlocked && <span className="unlocked-check">✓</span>}
                </div>

                <div className="achievement-content">
                  <h4 className="achievement-title">{def.title}</h4>
                  <p className="achievement-desc">{def.description}</p>
                  <span className="achievement-status">
                    {isUnlocked ? (
                      <span className="status-unlocked">
                        Unlocked {unlockedData?.unlockedAt ? new Date(unlockedData.unlockedAt).toLocaleDateString() : ""}
                      </span>
                    ) : (
                      <span className="status-locked">🔒 Locked</span>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AchievementsView;
