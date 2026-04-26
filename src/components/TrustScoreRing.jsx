export default function TrustScoreRing({ score = 0, size = 80 }) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const fontSize = size < 60 ? size * 0.22 : size * 0.2;

  // Color based on score
  const color = score >= 80 ? '#f5a623' : score >= 60 ? '#6c3bf5' : score >= 40 ? '#00d2fd' : '#948ea2';

  return (
    <div className="trust-ring" style={{ width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size}>
        {/* Track */}
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#333345" strokeWidth={5} />
        {/* Progress */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth={5}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color}80)`, transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)' }}
        />
      </svg>
      <div className="score-label">
        <div className="score-number" style={{ fontSize, color }}>{score}</div>
        <div className="score-unit" style={{ fontSize: fontSize * 0.55 }}>/ 100</div>
      </div>
    </div>
  );
}
