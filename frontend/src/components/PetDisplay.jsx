import React from "react";

const STAGE_CONFIG = {
  egg: { name: "Egg Stage", nextLevel: 3, description: "Warming in the nest! Hatches at Level 3." },
  child: { name: "Hatchling", nextLevel: 6, description: "Growing fast! Evolves into Adult at Level 6." },
  adult: { name: "Companion Fox", nextLevel: 10, description: "Loyal helper! Evolves into Legendary at Level 10." },
  legendary: { name: "Celestial Dragon", nextLevel: null, description: "Ultimate Companion Reached!" },
};

// Single Cohesive Diary Entry Caption (Fraunces serif)
function getDiaryEntry(pet) {
  const stageName = STAGE_CONFIG[pet.evolutionStage]?.name || "companion";
  const streak = pet.streakCount || 0;

  switch (pet.mood) {
    case "excited":
      return `"Your ${stageName} is full of joy today! You're on a ${streak}-day focus streak."`;
    case "happy":
      return `"Your ${stageName} is content & smiling. Day ${streak} of your focus journey."`;
    case "neutral":
      return `"Your ${stageName} is resting quietly, waiting for your next focus task."`;
    case "sad":
      return `"Your ${stageName} feels a bit lonely today... Complete a goal to cheer them up!"`;
    case "exhausted":
      return `"Your ${stageName} is tired! Finish overdue tasks or feed them to restore energy."`;
    case "sleeping":
      return `"Your ${stageName} is snuggled up taking a quiet nap. (Streak: ${streak}d)"`;
    default:
      return `"Your ${stageName} is warming in the nest, ready for your focus goals."`;
  }
}

// Hand-Drawn Style SVG Character Illustrations
function PetCharacterVisual({ stage, mood }) {
  const isSleeping = mood === "sleeping";
  const isExcited = mood === "excited";
  const isHappy = mood === "happy";
  const isSad = mood === "sad" || mood === "exhausted";

  if (stage === "egg") {
    return (
      <svg className="pet-svg-art" viewBox="0 0 100 100" fill="none">
        {/* Woven Nest Base */}
        <ellipse cx="50" cy="82" rx="36" ry="12" fill="#D99B26" stroke="#2B2420" strokeWidth="2.5" />
        <ellipse cx="50" cy="80" rx="30" ry="9" fill="#F0E8D5" />

        {/* Egg Body */}
        <path
          d="M50 15 C30 15 22 45 22 68 C22 80 34 85 50 85 C66 85 78 80 78 68 C78 45 70 15 50 15 Z"
          fill="#FAF3E7"
          stroke="#2B2420"
          strokeWidth="2.5"
        />

        {/* Hand-drawn Speckles */}
        <circle cx="38" cy="45" r="4" fill="#D97A4C" opacity="0.6" />
        <circle cx="60" cy="55" r="5" fill="#7A8B5E" opacity="0.6" />
        <circle cx="48" cy="68" r="3" fill="#D99B26" opacity="0.6" />

        {/* Face Expressions */}
        {isSleeping ? (
          <g stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round">
            <path d="M38 52 Q43 56 48 52" fill="none" />
            <path d="M52 52 Q57 56 62 52" fill="none" />
          </g>
        ) : isExcited || isHappy ? (
          <g fill="#2B2420">
            <circle cx="42" cy="50" r="3.5" />
            <circle cx="58" cy="50" r="3.5" />
            <path d="M46 58 Q50 64 54 58" fill="none" stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="36" cy="54" rx="3" ry="2" fill="#D97A4C" opacity="0.5" />
            <ellipse cx="64" cy="54" rx="3" ry="2" fill="#D97A4C" opacity="0.5" />
          </g>
        ) : isSad ? (
          <g fill="#2B2420">
            <circle cx="42" cy="50" r="3" />
            <circle cx="58" cy="50" r="3" />
            <path d="M46 62 Q50 56 54 62" fill="none" stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ) : (
          <g fill="#2B2420">
            <circle cx="42" cy="50" r="3" />
            <circle cx="58" cy="50" r="3" />
            <line x1="46" y1="58" x2="54" y2="58" stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
      </svg>
    );
  }

  if (stage === "child") {
    return (
      <svg className="pet-svg-art" viewBox="0 0 100 100" fill="none">
        {/* Ears */}
        <path d="M28 35 L20 15 L40 28 Z" fill="#D99B26" stroke="#2B2420" strokeWidth="2.5" />
        <path d="M72 35 L80 15 L60 28 Z" fill="#D99B26" stroke="#2B2420" strokeWidth="2.5" />

        {/* Head & Body */}
        <circle cx="50" cy="55" r="32" fill="#FAF3E7" stroke="#2B2420" strokeWidth="2.5" />
        <ellipse cx="50" cy="62" rx="20" ry="16" fill="#F0E8D5" />

        {/* Eyes & Mouth */}
        {isSleeping ? (
          <g stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round">
            <path d="M34 50 Q40 56 46 50" fill="none" />
            <path d="M54 50 Q60 56 66 50" fill="none" />
          </g>
        ) : isExcited || isHappy ? (
          <g fill="#2B2420">
            <circle cx="38" cy="48" r="4" />
            <circle cx="62" cy="48" r="4" />
            <path d="M44 58 Q50 66 56 58" fill="none" stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="32" cy="54" rx="4" ry="2.5" fill="#D97A4C" opacity="0.4" />
            <ellipse cx="68" cy="54" rx="4" ry="2.5" fill="#D97A4C" opacity="0.4" />
          </g>
        ) : isSad ? (
          <g fill="#2B2420">
            <circle cx="38" cy="48" r="3.5" />
            <circle cx="62" cy="48" r="3.5" />
            <path d="M44 62 Q50 56 56 62" fill="none" stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ) : (
          <g fill="#2B2420">
            <circle cx="38" cy="48" r="3.5" />
            <circle cx="62" cy="48" r="3.5" />
            <line x1="44" y1="58" x2="56" y2="58" stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
      </svg>
    );
  }

  // Adult / Legendary Stage
  return (
    <svg className="pet-svg-art" viewBox="0 0 100 100" fill="none">
      {/* Legendary Horns */}
      {stage === "legendary" && (
        <path d="M50 10 L44 24 L56 24 Z" fill="#D99B26" stroke="#2B2420" strokeWidth="2" />
      )}

      {/* Ears */}
      <path d="M24 35 L12 10 L38 25 Z" fill="#D97A4C" stroke="#2B2420" strokeWidth="2.5" />
      <path d="M76 35 L88 10 L62 25 Z" fill="#D97A4C" stroke="#2B2420" strokeWidth="2.5" />

      {/* Head */}
      <circle cx="50" cy="52" r="34" fill="#FAF3E7" stroke="#2B2420" strokeWidth="2.5" />
      <path d="M32 52 Q50 78 68 52 Q50 86 32 52 Z" fill="#F0E8D5" stroke="#2B2420" strokeWidth="1.5" />

      {/* Eyes & Mouth */}
      {isSleeping ? (
        <g stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round">
          <path d="M34 46 Q40 52 46 46" fill="none" />
          <path d="M54 46 Q60 52 66 46" fill="none" />
        </g>
      ) : isExcited || isHappy ? (
        <g fill="#2B2420">
          <circle cx="38" cy="45" r="4" />
          <circle cx="62" cy="45" r="4" />
          <polygon points="50,52 46,56 54,56" fill="#2B2420" />
          <path d="M42 62 Q50 70 58 62" fill="none" stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ) : isSad ? (
        <g fill="#2B2420">
          <circle cx="38" cy="45" r="3.5" />
          <circle cx="62" cy="45" r="3.5" />
          <polygon points="50,52 47,56 53,56" fill="#2B2420" />
          <path d="M44 65 Q50 60 56 65" fill="none" stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ) : (
        <g fill="#2B2420">
          <circle cx="38" cy="45" r="3.5" />
          <circle cx="62" cy="45" r="3.5" />
          <polygon points="50,52 47,56 53,56" fill="#2B2420" />
          <line x1="44" y1="62" x2="56" y2="62" stroke="#2B2420" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

function PetDisplay({ pet, loading, floatingText }) {
  if (loading || !pet) {
    return (
      <div className="pet-card">
        <div style={{ textAlign: "center", padding: "40px", color: "var(--text-muted)", fontStyle: "italic" }}>
          <p>Opening your pet diary...</p>
        </div>
      </div>
    );
  }

  const stage = STAGE_CONFIG[pet.evolutionStage] || STAGE_CONFIG.egg;
  const energyPercent = Math.min(100, Math.max(0, Math.round(pet.energy)));

  // XP Calculations
  const xpIntoLevel = pet.xpIntoLevel ?? (pet.xp % 100);
  const xpNeededForLevel = pet.xpNeededForLevel ?? 100;
  const xpPercent = Math.min(100, Math.max(0, Math.round((xpIntoLevel / xpNeededForLevel) * 100)));

  return (
    <div className="pet-card">
      {/* SINGLE DIARY CAPTION (Fraunces serif) */}
      <div className="pet-diary-caption">
        {getDiaryEntry(pet)}
      </div>

      {/* HABITAT STAGE */}
      <div className={`pet-avatar-stage mood-${pet.mood}`}>
        {floatingText && (
          <div className="floating-text-particle">{floatingText}</div>
        )}

        {/* Mood Particles */}
        {pet.mood === "sleeping" && <span className="mood-particle particle-zzz">💤</span>}
        {(pet.mood === "excited" || pet.mood === "happy") && <span className="mood-particle particle-sparkle">✨</span>}
        {(pet.mood === "sad" || pet.mood === "exhausted") && <span className="mood-particle particle-tear">💧</span>}

        <div className="pet-character-box">
          <PetCharacterVisual stage={pet.evolutionStage} mood={pet.mood} />
        </div>
      </div>

      {/* ENERGY PROGRESS METER */}
      <div className="pet-stat-group">
        <div className="stat-label">
          <span>⚡ Energy</span>
          <span>{energyPercent}%</span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill energy-fill"
            style={{ width: `${energyPercent}%` }}
          />
        </div>
      </div>

      {/* LEVEL & XP PROGRESS METER */}
      <div className="pet-stat-group">
        <div className="stat-label">
          <span>⭐ Level {pet.level}</span>
          <span>{xpIntoLevel} / {xpNeededForLevel} XP</span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill xp-fill"
            style={{ width: `${xpPercent}%` }}
          />
        </div>
      </div>

      <div className="pet-footer-info">
        <small>{stage.description}</small>
      </div>
    </div>
  );
}

export default PetDisplay;
