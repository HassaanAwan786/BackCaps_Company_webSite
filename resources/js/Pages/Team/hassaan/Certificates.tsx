import { CERTIFICATES } from "./content";

const seq = (n: number) => Array.from({ length: n }, (_, i) => i);

// One drawing for each subject. These are illustrations, not copies of any issuer's certificate.
const ART: Record<string, JSX.Element> = {
  // A satellite pass over a grid of places.
  swath: (
    <g>
      {seq(84).map((i) => {
        const [c, r] = [i % 14, Math.floor(i / 14)];
        const near = Math.abs(c - 4 - r * 0.9);
        return <rect key={i} x={c * 26 + 20} y={r * 26 + 22} width="19" height="19" opacity={near < 1 ? 1 : near < 2.4 ? 0.5 : 0.14} />;
      })}
    </g>
  ),
  // Orbits left open.
  orbit: (
    <g fill="none" strokeWidth="5" strokeLinecap="round">
      {seq(4).map((i) => <circle key={i} cx="200" cy="100" r={24 + i * 22} strokeDasharray={`${(24 + i * 22) * 5.1} 999`} transform={`rotate(${i * 74} 200 100)`} opacity={1 - i * 0.17} />)}
      <circle cx="200" cy="100" r="8" className="fill" stroke="none" />
    </g>
  ),
  network: (
    <g>
      {[[3, 4], [4, 5], [5, 3]].flatMap(([a, b], l) => seq(a).flatMap((i) => seq(b).map((j) => (
        <line key={`${l}${i}${j}`} x1={65 + l * 90} y1={100 + (i - (a - 1) / 2) * 36} x2={155 + l * 90} y2={100 + (j - (b - 1) / 2) * 36} strokeWidth="1.5" opacity=".45" />
      ))))}
      {[3, 4, 5, 3].flatMap((n, l) => seq(n).map((i) => <circle key={`${l}-${i}`} cx={65 + l * 90} cy={100 + (i - (n - 1) / 2) * 36} r="8" />))}
    </g>
  ),
  steps: <g>{seq(9).map((i) => <rect key={i} x={36 + i * 37} y={160 - i * 16} width="29" height={i * 16 + 14} opacity={0.25 + i * 0.09} />)}</g>,
  // Noise that settles into a signal.
  wave: (
    <g strokeWidth="5" strokeLinecap="round">
      {seq(30).map((i) => {
        const calm = i / 29;
        const h = 10 + 58 * Math.abs(Math.sin(i * 12.9) * (1 - calm) + Math.sin(i * 0.52) * calm);
        return <line key={i} x1={26 + i * 12} x2={26 + i * 12} y1={100 - h} y2={100 + h} opacity={0.35 + calm * 0.65} />;
      })}
    </g>
  ),
  loop: (
    <g fill="none" strokeWidth="9" strokeLinecap="round">
      {seq(3).map((i) => <path key={i} d={`M${66 + i * 92} 146 a46 46 0 1 1 46 0`} opacity={0.4 + i * 0.3} />)}
      <path d="M36 152 H348 M332 138 l18 14 l-18 14" />
    </g>
  ),
};

export function Certificates() {
  return (
    <section id="certificates" data-stop="certificates" className="hr-stop hr-wide">
      <div className="hr-copy">
        <h2>Certificates and programs</h2>
        <ul className="hr-plates">
          {CERTIFICATES.map((c, i) => (
            <li key={c.title} className={`plate-${i % 3}`}>
              <svg viewBox="0 0 400 200" aria-hidden="true">{ART[c.art]}</svg>
              <h3>{c.title}</h3>
              <p>{c.issuer}<time>{c.date}</time></p>
            </li>
          ))}
        </ul>
        <p className="hr-note">These cards were drawn for this page. They are not scans of the original certificates.</p>
      </div>
    </section>
  );
}
