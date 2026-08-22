import React, { useState } from "react";

function PetInteractions({ onInteract, loading, cooldownError }) {
  const [activeAction, setActiveAction] = useState(null);

  const actions = [
    { type: "pet", label: "Pet", icon: "💖", boost: "+3 Energy", description: "Give love" },
    { type: "feed", label: "Feed", icon: "🍎", boost: "+6 Energy", description: "Healthy snack" },
    { type: "play", label: "Play", icon: "⚽", boost: "+8 Energy", description: "Quick fetch" },
  ];

  async function handleActionClick(type) {
    if (loading || activeAction) return;
    setActiveAction(type);
    try {
      await onInteract(type);
    } finally {
      setActiveAction(null);
    }
  }

  return (
    <div className="pet-interactions">
      <h3>Pet Care Actions</h3>
      <p className="interactions-subtitle">Interact with your pet to boost energy & gain XP (5-min cooldown)</p>

      {cooldownError && (
        <div className="cooldown-banner">
          <span>⏳</span>
          <span>{cooldownError}</span>
        </div>
      )}

      <div className="interaction-buttons">
        {actions.map((action) => (
          <button
            key={action.type}
            className="action-btn"
            onClick={() => handleActionClick(action.type)}
            disabled={loading || !!activeAction}
          >
            <span className="action-icon">{action.icon}</span>
            <span className="action-label">{action.label}</span>
            <span className="action-boost">{action.boost}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default PetInteractions;
