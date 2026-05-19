function pad(n) { return String(n).padStart(2, '0'); }
function fmt(s) { return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; }

const MODE_LABELS = { idle: 'Ready', work: 'Focus', break: 'Rest' };
const MODE_COLORS = { idle: '#afafaf', work: '#58CC02', break: '#1CB0F6' };

function DurationControl({ label, value, onChange, min = 1, max = 60 }) {
  return (
    <div className="dur-control">
      <span className="dur-label">{label}</span>
      <div className="dur-row">
        <button
          className="dur-btn"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
        >−</button>
        <span className="dur-value">{value}<span className="dur-unit">m</span></span>
        <button
          className="dur-btn"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
        >+</button>
      </div>
    </div>
  );
}

export default function Timer({
  mode, timeLeft, isRunning, cycleCount,
  settings, onSettingsChange,
  onStartWork, onPauseResume, onAbandon, onSkipBreak,
}) {
  const totalSecs =
    mode === 'work'  ? settings.workMins * 60 :
    mode === 'break' && cycleCount % 4 === 0 ? settings.longBreakMins * 60 :
    mode === 'break' ? settings.shortBreakMins * 60 :
    settings.workMins * 60;

  const pct = mode === 'idle' ? 0 : Math.min(1, (totalSecs - timeLeft) / totalSecs);

  const R = 72;
  const circ = 2 * Math.PI * R;
  const offset = circ - pct * circ;
  const modeColor = MODE_COLORS[mode];

  const filledPips = mode === 'idle' ? cycleCount % 4 :
                     mode === 'work' ? cycleCount % 4 :
                     (cycleCount % 4 || (cycleCount > 0 ? 4 : 0));

  return (
    <section className="timer-panel">
      <div className="timer-mode-row">
        <span className="timer-mode-badge" style={{ color: mode === 'idle' ? undefined : modeColor }}>
          {MODE_LABELS[mode]}
        </span>
        <div className="cycle-pips">
          {Array.from({ length: 4 }).map((_, i) => (
            <span
              key={i}
              className={`pip ${i < filledPips ? 'pip-filled' : ''}`}
              style={i < filledPips ? { background: modeColor } : {}}
            />
          ))}
        </div>
      </div>

      <div className="ring-wrap">
        <svg viewBox="0 0 160 160" className="ring-svg">
          <circle cx="80" cy="80" r={R} fill="none" stroke="#e5e5e5" strokeWidth="11" />
          <circle
            cx="80" cy="80" r={R} fill="none"
            stroke={modeColor} strokeWidth="11"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 80 80)"
            style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.4s ease' }}
          />
        </svg>
        <div className="ring-inner">
          <div className="timer-digits">{fmt(timeLeft)}</div>
          {mode !== 'idle' && (
            <div className="timer-sub" style={{ color: modeColor, opacity: 1 }}>
              {mode === 'work' ? 'focus' : cycleCount % 4 === 0 ? 'long break' : 'short break'}
            </div>
          )}
        </div>
      </div>

      <div className="timer-controls">
        {mode === 'idle' && (
          <button className="btn btn-start" onClick={onStartWork}>
            Start Session
          </button>
        )}
        {mode === 'work' && (
          <>
            <button className="btn btn-pause" onClick={onPauseResume}>
              {isRunning ? 'Pause' : 'Resume'}
            </button>
            <button className="btn btn-abandon" onClick={onAbandon}>
              Give Up
            </button>
          </>
        )}
        {mode === 'break' && (
          <>
            <button className="btn btn-pause" onClick={onPauseResume}>
              {isRunning ? 'Pause' : 'Resume'}
            </button>
            <button className="btn btn-skip" onClick={onSkipBreak}>
              Skip
            </button>
          </>
        )}
      </div>

      {mode === 'idle' && (
        <div className="settings-panel">
          <div className="settings-title">Timer Settings</div>
          <div className="settings-grid">
            <DurationControl
              label="Work"
              value={settings.workMins}
              onChange={v => onSettingsChange({ ...settings, workMins: v })}
            />
            <DurationControl
              label="Short Break"
              value={settings.shortBreakMins}
              onChange={v => onSettingsChange({ ...settings, shortBreakMins: v })}
              max={30}
            />
            <DurationControl
              label="Long Break"
              value={settings.longBreakMins}
              onChange={v => onSettingsChange({ ...settings, longBreakMins: v })}
              max={60}
            />
          </div>
        </div>
      )}

      {mode === 'idle' && cycleCount > 0 && (
        <p className="timer-hint">Session {cycleCount} done — keep it up!</p>
      )}
    </section>
  );
}
