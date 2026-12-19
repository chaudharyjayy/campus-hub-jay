import { useId } from 'react';

// A stack of cross-sections along a tilted, looping spine. Each page has its own bend.
export default function Orbit({ seed = '' }: { seed?: string }) {
  const id = useId().replace(/[^a-z0-9]/gi, '');
  const phase = seed.length * 0.73;
  const round = (n: number) => Math.round(n * 100) / 100;
  return (
    <div className="orbit" aria-hidden="true">
      <svg viewBox="0 0 420 284" fill="none">
        <defs>
          <radialGradient id={id + 'rim'} cx=".3" cy=".24" r=".86">
            <stop stopColor="#a7ceff" />
            <stop offset=".36" stopColor="#627cff" />
            <stop offset=".69" stopColor="#405cff" />
            <stop offset="1" stopColor="#162da9" />
          </radialGradient>
          <radialGradient id={id + 'sun'} cx=".32" cy=".2" r=".8">
            <stop stopColor="#ffba94" />
            <stop offset=".65" stopColor="#ff7048" />
            <stop offset="1" stopColor="#e54b2e" />
          </radialGradient>
        </defs>
        <g className="orbit-track">
          <ellipse cx="210" cy="142" rx="204" ry="84" transform="rotate(-19 210 142)" stroke="currentColor" strokeOpacity=".38" strokeDasharray="2 5"/>
          <circle cx="346" cy="42" r="17" fill="var(--mint)" />
          <path d="M55 68h22m-11-11v22M348 212h16m-8-8v16" stroke="currentColor" strokeWidth="1.5"/>
        </g>
        <g className="orbit-coil">
          {Array.from({length: 132}, (_, i) => {
            const t = i / 131 * Math.PI * 2;
            const a = t + 1.1;
            const bend = Math.sin(2 * a + phase);
            const x = 207 + 112 * Math.cos(a) + 13 * bend;
            const y = 141 + 65 * Math.sin(a) - 36 * Math.cos(a) + 12 * Math.sin(3 * a);
            return <ellipse key={i} cx={round(x)} cy={round(y)} rx={round(30 + 12 * bend)}
              ry={round(51 + 7 * Math.cos(3 * a))} transform={`rotate(${round(55 * Math.sin(a + phase) + i * 1.37)} ${round(x)} ${round(y)})`}
              fill={`url(#${id}rim)`} stroke="#d5e2ff" strokeOpacity=".72" strokeWidth=".85" />;
          })}
        </g>
        <circle className="orbit-sun" cx="93" cy="192" r="39" fill={`url(#${id}sun)`} />
        <path d="M312 105q1 21 20 22-19 1-20 22-1-21-20-22 19-1 20-22Z" fill="var(--canvas)" />
      </svg>
    </div>
  );
}
