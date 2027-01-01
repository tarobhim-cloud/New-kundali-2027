const STARS = [
  { x: 4, y: 12, r: 1.4, d: '0s' },
  { x: 10, y: 42, r: 1.0, d: '1.1s' },
  { x: 16, y: 20, r: 1.6, d: '2.3s' },
  { x: 22, y: 74, r: 1.1, d: '0.6s' },
  { x: 28, y: 10, r: 1.3, d: '3.0s' },
  { x: 34, y: 58, r: 1.2, d: '1.7s' },
  { x: 41, y: 84, r: 1.5, d: '2.1s' },
  { x: 48, y: 16, r: 1.1, d: '0.5s' },
  { x: 54, y: 46, r: 0.9, d: '2.8s' },
  { x: 61, y: 22, r: 1.7, d: '1.4s' },
  { x: 67, y: 78, r: 1.2, d: '2.6s' },
  { x: 74, y: 12, r: 1.4, d: '0.9s' },
  { x: 80, y: 56, r: 1.1, d: '2.0s' },
  { x: 86, y: 30, r: 1.6, d: '3.3s' },
  { x: 92, y: 68, r: 1.3, d: '1.5s' },
  { x: 96, y: 14, r: 1.2, d: '2.4s' },
  { x: 7, y: 86, r: 1.3, d: '1.8s' },
  { x: 19, y: 48, r: 0.9, d: '2.2s' },
  { x: 31, y: 92, r: 1.2, d: '0.7s' },
  { x: 45, y: 64, r: 1.0, d: '2.9s' },
  { x: 58, y: 90, r: 1.5, d: '1.2s' },
  { x: 71, y: 40, r: 1.1, d: '2.5s' },
  { x: 83, y: 84, r: 1.6, d: '0.3s' },
  { x: 90, y: 44, r: 1.0, d: '3.5s' },
];

export function CelestialBackground() {
  return (
    <div
      className="celestial-bg pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Ambient Drifting Cosmic Nebula Orbs */}
      <div
        className="celestial-drift-1 absolute -left-32 -top-32 h-[560px] w-[560px] rounded-full blur-[95px]"
        style={{ background: 'radial-gradient(circle, var(--orb-1), transparent 70%)' }}
      />
      <div
        className="celestial-drift-2 absolute -right-28 top-12 h-[520px] w-[520px] rounded-full blur-[100px]"
        style={{ background: 'radial-gradient(circle, var(--orb-2), transparent 70%)' }}
      />
      <div
        className="celestial-drift-1 absolute -bottom-36 left-1/3 h-[540px] w-[540px] rounded-full blur-[105px]"
        style={{ background: 'radial-gradient(circle, var(--orb-3), transparent 70%)' }}
      />

      {/* Centered Grand Vedic Zodiac Mandala behind Form */}
      <svg
        viewBox="0 0 900 900"
        className="absolute left-1/2 top-1/2 h-[920px] w-[920px] -translate-x-1/2 -translate-y-1/2 opacity-75"
      >
        <g className="celestial-spin-slow">
          <circle cx="450" cy="450" r="420" fill="none" stroke="var(--ring-stroke)" strokeWidth="1.2" />
          <circle cx="450" cy="450" r="380" fill="none" stroke="var(--ring-stroke)" strokeWidth="0.8" strokeDasharray="4 10" />
          <circle cx="450" cy="450" r="310" fill="none" stroke="var(--ring-stroke)" strokeWidth="1" />
          {/* 12 Zodiac spoke divisions */}
          {Array.from({ length: 12 }, (_, idx) => {
            const angle = (idx * 30 * Math.PI) / 180;
            return (
              <line
                key={idx}
                x1={450 + Math.cos(angle) * 310}
                y1={450 + Math.sin(angle) * 310}
                x2={450 + Math.cos(angle) * 420}
                y2={450 + Math.sin(angle) * 420}
                stroke="var(--ring-stroke)"
                strokeWidth="0.9"
              />
            );
          })}
          {/* Glowing Orbiting Nodes */}
          <circle cx="870" cy="450" r="4.5" fill="var(--gold)" fillOpacity="0.8" />
          <circle cx="450" cy="30" r="3.5" fill="var(--brand)" fillOpacity="0.7" />
          <circle cx="30" cy="450" r="4" fill="var(--gold)" fillOpacity="0.65" />
          <circle cx="450" cy="870" r="3" fill="var(--gold)" fillOpacity="0.55" />
        </g>

        <g className="celestial-spin-reverse">
          <circle cx="450" cy="450" r="245" fill="none" stroke="var(--ring-stroke)" strokeWidth="1" strokeDasharray="2 9" />
          <polygon
            points="450,205 695,450 450,695 205,450"
            fill="none"
            stroke="var(--ring-stroke)"
            strokeWidth="0.9"
          />
          <polygon
            points="277,277 623,277 623,623 277,623"
            fill="none"
            stroke="var(--ring-stroke)"
            strokeWidth="0.9"
          />
        </g>

        <g className="celestial-spin-mid">
          <circle cx="450" cy="450" r="140" fill="none" stroke="var(--ring-stroke)" strokeWidth="0.8" />
          <circle cx="590" cy="450" r="3" fill="var(--gold)" fillOpacity="0.75" />
          <circle cx="310" cy="450" r="2.5" fill="var(--brand)" fillOpacity="0.65" />
        </g>
      </svg>

      {/* Subtle Shooting Comet Streaks */}
      <div
        className="celestial-comet absolute left-[8%] top-[18%] h-[1.5px] w-36 rounded-full"
        style={{ background: 'linear-gradient(90deg, transparent, var(--gold), rgba(255,255,255,0.9))' }}
      />
      <div
        className="celestial-comet absolute left-[52%] top-[10%] h-[1.5px] w-28 rounded-full"
        style={{
          background: 'linear-gradient(90deg, transparent, var(--gold), rgba(255,255,255,0.8))',
          animationDelay: '5.5s',
        }}
      />

      {/* Twinkling Starfield */}
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        {STARS.map((st, idx) => (
          <circle
            key={idx}
            cx={st.x}
            cy={st.y}
            r={st.r * 0.14}
            fill="var(--star-color)"
            className="celestial-twinkle"
            style={{ animationDelay: st.d }}
          />
        ))}
      </svg>
    </div>
  );
}
