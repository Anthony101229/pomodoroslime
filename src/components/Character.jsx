const SLIMES = {
  1: { body: '#6de06a', dark: '#3aad38', shine: '#c8f7c5' },
  2: { body: '#4cd8cc', dark: '#26a098', shine: '#a8f0ec' },
  3: { body: '#9c7cf4', dark: '#6040cc', shine: '#d8c8ff' },
  4: { body: '#f07ab8', dark: '#c04088', shine: '#ffd0ea' },
  5: { body: '#f5c828', dark: '#c08818', shine: '#fff5b0' },
};

const SHAPES = {
  healthy:  { cy: 104, rx: 64, ry: 72 },
  moderate: { cy: 112, rx: 70, ry: 62 },
  sick:     { cy: 126, rx: 78, ry: 48 },
  critical: { cy: 148, rx: 86, ry: 30 },
};

const FILTERS = {
  healthy: '',
  moderate: '',
  sick: 'saturate(0.5) brightness(0.9)',
  critical: 'saturate(0.2) brightness(0.82)',
};

function getHS(h) {
  return h >= 70 ? 'healthy' : h >= 40 ? 'moderate' : h >= 20 ? 'sick' : 'critical';
}

// Dead simple face — just circles and one arc. No complex paths.
function Face({ cx, eyeY, lx, rx, eyeR, mouthY, healthState }) {
  const r = eyeR;

  if (healthState === 'healthy') {
    return (
      <g>
        <circle cx={lx} cy={eyeY} r={r} fill="#2a2a2a" />
        <circle cx={lx - r * 0.28} cy={eyeY - r * 0.32} r={r * 0.34} fill="white" />

        <circle cx={rx} cy={eyeY} r={r} fill="#2a2a2a" />
        <circle cx={rx - r * 0.28} cy={eyeY - r * 0.32} r={r * 0.34} fill="white" />

        {/* Smile */}
        <path
          d={`M${cx - r * 1.5} ${mouthY} Q${cx} ${mouthY + r * 1.4} ${cx + r * 1.5} ${mouthY}`}
          stroke="#2a2a2a" strokeWidth="2.5" fill="none" strokeLinecap="round"
        />
      </g>
    );
  }

  if (healthState === 'moderate') {
    return (
      <g>
        <circle cx={lx} cy={eyeY} r={r} fill="#2a2a2a" />
        <circle cx={lx - r * 0.28} cy={eyeY - r * 0.3} r={r * 0.3} fill="white" />

        <circle cx={rx} cy={eyeY} r={r} fill="#2a2a2a" />
        <circle cx={rx - r * 0.28} cy={eyeY - r * 0.3} r={r * 0.3} fill="white" />

        {/* Gentle smile */}
        <path
          d={`M${cx - r * 1.1} ${mouthY} Q${cx} ${mouthY + r * 0.6} ${cx + r * 1.1} ${mouthY}`}
          stroke="#2a2a2a" strokeWidth="2.5" fill="none" strokeLinecap="round"
        />
      </g>
    );
  }

  if (healthState === 'sick') {
    return (
      <g>
        <circle cx={lx} cy={eyeY} r={r * 0.88} fill="#2a2a2a" />
        <circle cx={lx - r * 0.22} cy={eyeY - r * 0.24} r={r * 0.26} fill="white" />

        <circle cx={rx} cy={eyeY} r={r * 0.88} fill="#2a2a2a" />
        <circle cx={rx - r * 0.22} cy={eyeY - r * 0.24} r={r * 0.26} fill="white" />

        {/* Frown */}
        <path
          d={`M${cx - r * 1.2} ${mouthY + r * 0.5} Q${cx} ${mouthY - r * 0.4} ${cx + r * 1.2} ${mouthY + r * 0.5}`}
          stroke="#2a2a2a" strokeWidth="2.5" fill="none" strokeLinecap="round"
        />
      </g>
    );
  }

  // Critical — sad + two simple tear dots
  return (
    <g>
      <circle cx={lx} cy={eyeY} r={r * 0.8} fill="#2a2a2a" />
      <circle cx={lx - r * 0.22} cy={eyeY - r * 0.25} r={r * 0.24} fill="white" />

      <circle cx={rx} cy={eyeY} r={r * 0.8} fill="#2a2a2a" />
      <circle cx={rx - r * 0.22} cy={eyeY - r * 0.25} r={r * 0.24} fill="white" />

      {/* Tear drops — just two small circles */}
      <circle cx={lx} cy={eyeY + r * 1.5} r={r * 0.32} fill="#74b9ff" opacity="0.9" />
      <circle cx={rx} cy={eyeY + r * 1.5} r={r * 0.32} fill="#74b9ff" opacity="0.9" />

      {/* Bigger frown */}
      <path
        d={`M${cx - r * 1.3} ${mouthY + r * 0.6} Q${cx} ${mouthY - r * 0.2} ${cx + r * 1.3} ${mouthY + r * 0.6}`}
        stroke="#2a2a2a" strokeWidth="2.5" fill="none" strokeLinecap="round"
      />
    </g>
  );
}

function Drip({ cx, topY, color, w = 9, h = 26 }) {
  const r = w / 2;
  return (
    <g opacity="0.85">
      <rect x={cx - r} y={topY} width={w} height={h} rx={r} fill={color} />
      <circle cx={cx} cy={topY + h} r={r * 1.2} fill={color} />
    </g>
  );
}

function StageDeco({ stage, cx, topY }) {
  if (stage === 3) {
    return <text x={cx - 9} y={topY - 6} fontSize="18" fill="#ffc800">★</text>;
  }
  if (stage === 4) {
    const b = topY - 2;
    return (
      <g>
        <path d={`M${cx-16} ${b} L${cx-19} ${b-17} L${cx-8} ${b-11} L${cx} ${b-21} L${cx+8} ${b-11} L${cx+19} ${b-17} L${cx+16} ${b} Z`}
          fill="#ffc800" />
        <rect x={cx-16} y={b-6} width={32} height={5} rx="2.5" fill="#e6ac00" />
        <circle cx={cx} cy={b-14} r="3" fill="#FF4B4B" />
      </g>
    );
  }
  if (stage === 5) {
    const b = topY - 2;
    return (
      <g>
        <circle cx={cx} cy={b - 18} r={20} fill="#ffc800" opacity="0.15">
          <animate attributeName="r" values="16;24;16" dur="2.5s" repeatCount="indefinite" />
        </circle>
        <path d={`M${cx-19} ${b} L${cx-23} ${b-21} L${cx-9} ${b-14} L${cx} ${b-27} L${cx+9} ${b-14} L${cx+23} ${b-21} L${cx+19} ${b} Z`}
          fill="#ffc800" />
        <rect x={cx-19} y={b-7} width={38} height={6} rx="3" fill="#e6ac00" />
        <circle cx={cx} cy={b-19} r="4" fill="#FF4B4B" />
        <circle cx={cx-12} cy={b-12} r="3" fill="#1CB0F6" />
        <circle cx={cx+12} cy={b-12} r="3" fill="#58CC02" />
      </g>
    );
  }
  return null;
}

export default function Character({ stage = 1, health = 100 }) {
  const slime = SLIMES[stage] || SLIMES[1];
  const healthState = getHS(health);
  const { cy, rx, ry } = SHAPES[healthState];
  const cx = 100;

  const eyeY = cy - ry * 0.14;
  const eyeSpread = Math.min(20, rx * 0.27);
  const eyeR = Math.max(8, Math.min(14, ry * 0.18));
  const mouthY = eyeY + eyeR * 3.5;
  const lx = cx - eyeSpread;
  const rx_e = cx + eyeSpread;
  const dripTopY = cy + ry - 12;

  return (
    <div
      className={`character-container hs-${healthState} stage-${stage}`}
      style={{ '--slime-color': slime.body, filter: FILTERS[healthState] }}
    >
      <svg viewBox="0 0 200 215" className="character-svg" overflow="visible">
        {/* Stage 5 aura */}
        {stage >= 5 && healthState === 'healthy' && (
          <ellipse cx={cx} cy={cy} rx={rx + 22} ry={ry + 16} fill="none"
            stroke={slime.body} strokeWidth="3" opacity="0.25">
            <animate attributeName="rx" values={`${rx+16};${rx+28};${rx+16}`} dur="3s" repeatCount="indefinite" />
            <animate attributeName="ry" values={`${ry+12};${ry+22};${ry+12}`} dur="3s" repeatCount="indefinite" />
          </ellipse>
        )}

        {/* Drop shadow */}
        <ellipse cx={cx} cy={cy + ry + 5} rx={rx * 0.68} ry={7} fill="#000" opacity="0.08" />

        {/* Body */}
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={slime.body} />

        {/* Depth shading */}
        <ellipse cx={cx} cy={cy + ry * 0.28} rx={rx * 0.8} ry={ry * 0.58}
          fill={slime.dark} opacity="0.2" />

        {/* Shine */}
        <ellipse
          cx={cx - rx * 0.25} cy={cy - ry * 0.32}
          rx={rx * 0.34} ry={ry * 0.24}
          fill={slime.shine} opacity="0.7"
          transform={`rotate(-28 ${cx - rx * 0.25} ${cy - ry * 0.32})`}
        />

        {/* Drips */}
        {healthState === 'sick' && (
          <>
            <Drip cx={cx - rx * 0.44} topY={dripTopY} color={slime.body} w={8} h={22} />
            <Drip cx={cx + rx * 0.44} topY={dripTopY} color={slime.body} w={7} h={19} />
          </>
        )}
        {healthState === 'critical' && (
          <>
            <Drip cx={cx - rx * 0.60} topY={dripTopY - 2} color={slime.body} w={11} h={32} />
            <Drip cx={cx - rx * 0.20} topY={dripTopY + 2} color={slime.body} w={8}  h={24} />
            <Drip cx={cx + rx * 0.20} topY={dripTopY + 2} color={slime.body} w={8}  h={26} />
            <Drip cx={cx + rx * 0.60} topY={dripTopY - 2} color={slime.body} w={11} h={30} />
          </>
        )}

        {/* Stage decoration */}
        <StageDeco stage={stage} cx={cx} topY={cy - ry} />

        {/* Face */}
        <Face
          cx={cx} eyeY={eyeY} lx={lx} rx={rx_e}
          eyeR={eyeR} mouthY={mouthY} healthState={healthState}
        />
      </svg>

      {healthState === 'healthy' && (
        <div className="sparkle-ring" aria-hidden="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="sparkle-dot" style={{ '--i': i }} />
          ))}
        </div>
      )}
    </div>
  );
}
