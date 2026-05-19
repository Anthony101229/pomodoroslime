import { useState, useEffect, useRef } from 'react';
import Character from './components/Character.jsx';
import Timer from './components/Timer.jsx';
import Stats from './components/Stats.jsx';

const EXP_PER_LEVEL = [100, 150, 200, 250, 300, 350, 400, 450, 500];
const getExpNeeded = (lvl) => EXP_PER_LEVEL[Math.min(lvl - 1, EXP_PER_LEVEL.length - 1)];
const getStage    = (lvl) => Math.min(5, Math.ceil(lvl / 2));

const STAGE_NAMES = ['', 'Slimeling', 'Young Slime', 'Slime', 'Elder Slime', 'Crystal Slime'];

const SAVE_KEY     = 'pomopet_v2';
const SETTINGS_KEY = 'pomopet_settings';

const DEFAULT_GAME = {
  level: 1, exp: 0, health: 100,
  totalCompleted: 0, totalFailed: 0,
  currentStreak: 0, longestStreak: 0,
  lastActiveDate: null, todayCompleted: 0,
};

const DEFAULT_SETTINGS = { workMins: 25, shortBreakMins: 5, longBreakMins: 15 };

function loadGame() {
  try { return { ...DEFAULT_GAME, ...JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') }; }
  catch { return { ...DEFAULT_GAME }; }
}

function loadSettings() {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; }
  catch { return { ...DEFAULT_SETTINGS }; }
}

function getTodayStr() { return new Date().toISOString().split('T')[0]; }

export default function App() {
  const [game, setGame] = useState(() => {
    const g = loadGame();
    const today = getTodayStr();
    if (g.lastActiveDate && g.lastActiveDate !== today) {
      const diff = Math.round((new Date(today) - new Date(g.lastActiveDate)) / 86_400_000);
      if (diff > 0) {
        g.health = Math.max(0, g.health - diff * 15);
        if (diff > 1) g.currentStreak = 0;
        g.todayCompleted = 0;
      }
    }
    return g;
  });

  const [settings, setSettings] = useState(loadSettings);

  const [timerMode, setTimerMode] = useState('idle');
  const [timeLeft, setTimeLeft] = useState(() => loadSettings().workMins * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [cycleCount, setCycleCount] = useState(0);

  const [toast, setToast] = useState(null);
  const [levelUpName, setLevelUpName] = useState(null);

  // Refs to avoid stale closures in setInterval
  const timerModeRef = useRef(timerMode);
  const cycleCountRef = useRef(cycleCount);
  const timeLeftRef = useRef(timeLeft);
  const shortBreakRef = useRef(settings.shortBreakMins);
  const longBreakRef = useRef(settings.longBreakMins);
  const intervalRef = useRef(null);
  const prevLevelRef = useRef(game.level);

  // Keep refs current every render
  timerModeRef.current = timerMode;
  cycleCountRef.current = cycleCount;
  shortBreakRef.current = settings.shortBreakMins;
  longBreakRef.current = settings.longBreakMins;

  // Persist
  useEffect(() => { localStorage.setItem(SAVE_KEY, JSON.stringify(game)); }, [game]);
  useEffect(() => { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }, [settings]);

  // Level-up detection
  useEffect(() => {
    if (game.level > prevLevelRef.current) {
      setLevelUpName(STAGE_NAMES[getStage(game.level)]);
      const t = setTimeout(() => setLevelUpName(null), 4000);
      prevLevelRef.current = game.level;
      return () => clearTimeout(t);
    }
    prevLevelRef.current = game.level;
  }, [game.level]);

  // Update idle timer when settings change
  useEffect(() => {
    if (timerMode === 'idle') {
      const secs = settings.workMins * 60;
      timeLeftRef.current = secs;
      setTimeLeft(secs);
    }
  }, [settings.workMins, timerMode]);

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleComplete = (mode, cycle) => {
    if (mode === 'work') {
      const newCycle = cycle + 1;
      setCycleCount(newCycle);
      cycleCountRef.current = newCycle;

      setGame(prev => {
        const today = getTodayStr();
        const isNewDay = prev.lastActiveDate !== today;
        const newStreak = prev.currentStreak + (isNewDay ? 1 : 0);
        const expGain = 25 + Math.min(20, Math.floor(newStreak / 3) * 5);
        let exp = prev.exp + expGain;
        let level = prev.level;
        while (level < 10 && exp >= getExpNeeded(level)) {
          exp -= getExpNeeded(level);
          level++;
        }
        return {
          ...prev, level, exp,
          health: Math.min(100, prev.health + 8),
          totalCompleted: prev.totalCompleted + 1,
          todayCompleted: (isNewDay ? 0 : prev.todayCompleted) + 1,
          currentStreak: newStreak,
          longestStreak: Math.max(prev.longestStreak, newStreak),
          lastActiveDate: today,
        };
      });

      const isLong = newCycle % 4 === 0;
      const secs = (isLong ? longBreakRef.current : shortBreakRef.current) * 60;
      timeLeftRef.current = secs;
      setTimeLeft(secs);
      setTimerMode('break');
      showToast(isLong ? 'Long break time! You earned it.' : 'Session done! Take a little break.', 'success');
    } else {
      const secs = settings.workMins * 60;
      timeLeftRef.current = secs;
      setTimeLeft(secs);
      setTimerMode('idle');
      showToast('Break over! Ready to focus again?', 'info');
    }
  };

  // Timer tick
  useEffect(() => {
    if (!isRunning) { clearInterval(intervalRef.current); return; }
    intervalRef.current = setInterval(() => {
      timeLeftRef.current -= 1;
      setTimeLeft(timeLeftRef.current);
      if (timeLeftRef.current <= 0) {
        clearInterval(intervalRef.current);
        setIsRunning(false);
        handleComplete(timerModeRef.current, cycleCountRef.current);
      }
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [isRunning]); // eslint-disable-line

  const startWork = () => {
    const secs = settings.workMins * 60;
    timeLeftRef.current = secs;
    setTimeLeft(secs);
    setTimerMode('work');
    setIsRunning(true);
  };

  const pauseResume = () => setIsRunning(r => !r);

  const abandonSession = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setTimerMode('idle');
    const secs = settings.workMins * 60;
    timeLeftRef.current = secs;
    setTimeLeft(secs);
    setGame(prev => ({ ...prev, health: Math.max(0, prev.health - 15), totalFailed: prev.totalFailed + 1 }));
    showToast('Session abandoned... your slime feels it.', 'danger');
  };

  const skipBreak = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setTimerMode('idle');
    const secs = settings.workMins * 60;
    timeLeftRef.current = secs;
    setTimeLeft(secs);
    showToast('Break skipped.', 'info');
  };

  const resetAll = () => {
    if (!window.confirm('Reset everything? Your slime will start over as a Slimeling.')) return;
    localStorage.removeItem(SAVE_KEY);
    setGame({ ...DEFAULT_GAME });
    setTimerMode('idle');
    const secs = settings.workMins * 60;
    timeLeftRef.current = secs;
    setTimeLeft(secs);
    setIsRunning(false);
    setCycleCount(0);
    cycleCountRef.current = 0;
    clearInterval(intervalRef.current);
  };

  const stage = getStage(game.level);
  const stageName = STAGE_NAMES[stage];
  const expNeeded = getExpNeeded(game.level);
  const healthPct = game.health;
  const healthColor = healthPct > 60 ? '#5ee8a0' : healthPct > 30 ? '#f5c428' : '#ff7090';

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="logo">PomoSlime</h1>
        <button className="reset-btn" onClick={resetAll} title="Reset progress">↺</button>
      </header>

      {levelUpName && (
        <div className="level-up-overlay">
          <div className="level-up-card">
            <h2>Level Up!</h2>
            <p>Your slime evolved into a<br/><strong>{levelUpName}</strong>!</p>
          </div>
        </div>
      )}

      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

      <main className="main-content">
        {/* Character panel */}
        <section className="character-panel">
          <div className="char-title-row">
            <span className="lv-chip">Lv.{game.level}</span>
            <span className="char-name">{stageName}</span>
          </div>

          <Character stage={stage} health={game.health} />

          <div className="bars">
            <div className="bar-row">
              <span className="bar-lbl">HP</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${healthPct}%`, background: healthColor }} />
              </div>
              <span className="bar-num">{healthPct}</span>
            </div>
            <div className="bar-row">
              <span className="bar-lbl">XP</span>
              <div className="bar-track">
                <div className="bar-fill exp-fill"
                  style={{ width: `${game.level >= 10 ? 100 : Math.min(100, (game.exp / expNeeded) * 100)}%` }} />
              </div>
              <span className="bar-num">
                {game.level >= 10 ? 'MAX' : `${game.exp}/${expNeeded}`}
              </span>
            </div>
          </div>
        </section>

        {/* Timer */}
        <Timer
          mode={timerMode}
          timeLeft={timeLeft}
          isRunning={isRunning}
          cycleCount={cycleCount}
          settings={settings}
          onSettingsChange={setSettings}
          onStartWork={startWork}
          onPauseResume={pauseResume}
          onAbandon={abandonSession}
          onSkipBreak={skipBreak}
        />

        {/* Stats */}
        <Stats game={game} />
      </main>
    </div>
  );
}
