const HEALTH_LABELS = [
  [80, 'Thriving'],
  [60, 'Feeling good'],
  [40, 'A bit drained'],
  [20, 'Not feeling well'],
  [0,  'Critically low'],
];

function healthLabel(h) {
  return (HEALTH_LABELS.find(([min]) => h >= min) || HEALTH_LABELS.at(-1))[1];
}

export default function Stats({ game }) {
  const {
    level, health, currentStreak, longestStreak,
    totalCompleted, totalFailed, todayCompleted,
  } = game;

  const failRate = totalCompleted + totalFailed > 0
    ? Math.round((totalFailed / (totalCompleted + totalFailed)) * 100)
    : 0;

  return (
    <section className="stats-panel">
      <h3 className="stats-title">Stats</h3>

      <div className="stats-grid">
        <div className="stat-card s-streak">
          <div className="stat-value">{currentStreak}</div>
          <div className="stat-label">Day streak</div>
        </div>
        <div className="stat-card s-today">
          <div className="stat-value">{todayCompleted}</div>
          <div className="stat-label">Today</div>
        </div>
        <div className="stat-card s-total">
          <div className="stat-value">{totalCompleted}</div>
          <div className="stat-label">All sessions</div>
        </div>
        <div className="stat-card s-best">
          <div className="stat-value">{longestStreak}</div>
          <div className="stat-label">Best streak</div>
        </div>
      </div>

      <div className="stats-footer">
        <span className="health-tag">{healthLabel(health)}</span>
        {totalFailed > 0 && (
          <span className="fail-tag">{failRate}% give-up rate</span>
        )}
      </div>

      <div className="stats-sub">
        Level {level} · {totalCompleted} session{totalCompleted !== 1 ? 's' : ''} completed
      </div>
    </section>
  );
}
