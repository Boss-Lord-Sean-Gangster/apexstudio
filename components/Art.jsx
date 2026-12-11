/* Product illustrations and the rolling tire (plain SVG, no client code) */

export function Tire({ className = "" }) {
  const treads = Array.from({ length: 36 }, (_, i) => i * 10);
  const spokes = Array.from({ length: 10 }, (_, i) => i * 36);
  return (
    <svg className={className} viewBox="0 0 400 400" aria-hidden="true">
      <defs>
        <radialGradient id="tireRubber" cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="#1b1a19" />
          <stop offset="92%" stopColor="#0b0b0b" />
          <stop offset="100%" stopColor="#000" />
        </radialGradient>
        <radialGradient id="tireRim" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#5a5753" />
          <stop offset="100%" stopColor="#1e1d1c" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="196" fill="url(#tireRubber)" />
      {treads.map((a) => (
        <rect key={a} x="194" y="4" width="12" height="22" rx="2" fill="#2a2928" transform={`rotate(${a} 200 200)`} />
      ))}
      <circle cx="200" cy="200" r="150" fill="none" stroke="#2c2b29" strokeWidth="6" />
      <text fontFamily="inherit" fontSize="17" fontWeight="600" letterSpacing="6" fill="#d9d2c6">
        <textPath href="#tireText" startOffset="0">APEX · RACE COMPOUND · SOFT · APEX · RACE COMPOUND · SOFT ·</textPath>
      </text>
      <path id="tireText" d="M200 200 m-168 0 a168 168 0 1 1 336 0 a168 168 0 1 1 -336 0" fill="none" />
      <circle cx="200" cy="200" r="132" fill="#D7261E" />
      <circle cx="200" cy="200" r="124" fill="url(#tireRim)" />
      {spokes.map((a) => (
        <path key={a} d="M196 92 L204 92 L210 170 L190 170 Z" fill="#cfc8bc" opacity=".85" transform={`rotate(${a} 200 200)`} />
      ))}
      <circle cx="200" cy="200" r="38" fill="#0E0E0E" />
      <circle cx="200" cy="200" r="16" fill="#D7261E" />
      {Array.from({ length: 5 }, (_, i) => (
        <circle key={i} cx="200" cy="176" r="4.5" fill="#cfc8bc" transform={`rotate(${i * 72} 200 200)`} />
      ))}
    </svg>
  );
}

export function Gloves() {
  return (
    <svg viewBox="0 0 400 500" aria-hidden="true">
      <g transform="rotate(-12 200 260)">
        <path d="M120 430 L120 250 Q118 230 130 222 L130 120 Q130 104 146 104 Q160 104 160 120 L160 200 L166 96 Q168 80 184 80 Q200 82 198 98 L194 196 L204 92 Q206 76 222 78 Q238 80 236 96 L228 200 L242 118 Q246 102 262 106 Q276 110 272 126 L258 236 L282 196 Q292 182 306 190 Q318 198 310 214 L262 318 Q252 340 246 360 L246 430 Z" fill="#0E0E0E" />
        <path d="M130 300 L246 300" stroke="#D7261E" strokeWidth="10" />
        <rect x="120" y="390" width="126" height="40" fill="#1f1e1d" />
        <path d="M150 250 h60" stroke="#EFEAE2" strokeWidth="3" opacity=".5" />
        <text x="140" y="370" fontSize="22" fontWeight="600" fill="#EFEAE2" letterSpacing="3">APEX</text>
      </g>
    </svg>
  );
}

export function Wheel() {
  return (
    <svg viewBox="0 0 400 400" aria-hidden="true">
      <path d="M60 170 Q60 110 120 110 L280 110 Q340 110 340 170 L340 220 Q340 300 260 300 L140 300 Q60 300 60 220 Z" fill="#0E0E0E" />
      <path d="M95 170 Q95 140 125 140 L275 140 Q305 140 305 170 L305 210 Q305 250 265 250 L135 250 Q95 250 95 210 Z" fill="#2a2928" />
      <rect x="160" y="160" width="80" height="44" rx="8" fill="#111" stroke="#D7261E" strokeWidth="2" />
      <text x="200" y="190" textAnchor="middle" fontSize="22" fontWeight="600" fill="#D7261E" fontFamily="monospace">P1 1:24</text>
      {[[120, 160], [120, 200], [280, 160], [280, 200]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="11" fill={i % 2 ? "#D7261E" : "#EFEAE2"} />
      ))}
      <circle cx="200" cy="232" r="8" fill="#EFEAE2" />
      <rect x="194" y="108" width="12" height="18" fill="#D7261E" />
    </svg>
  );
}

export function Visor() {
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true">
      <defs>
        <linearGradient id="visorTint" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a3a3a" />
          <stop offset=".45" stopColor="#111" />
          <stop offset=".55" stopColor="#5b1a14" />
          <stop offset="1" stopColor="#0E0E0E" />
        </linearGradient>
      </defs>
      <path d="M30 120 Q200 40 370 120 L352 200 Q200 150 48 200 Z" fill="url(#visorTint)" />
      <path d="M60 118 Q200 64 340 118" stroke="#fff" strokeOpacity=".35" strokeWidth="5" fill="none" />
      <circle cx="44" cy="160" r="12" fill="#cfc8bc" />
      <circle cx="356" cy="160" r="12" fill="#cfc8bc" />
    </svg>
  );
}
