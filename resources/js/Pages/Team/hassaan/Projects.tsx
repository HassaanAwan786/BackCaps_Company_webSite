import { ArrowUpRight } from "lucide-react";
import { MORE, PROJECTS } from "./content";

export function Projects() {
  return (
    <div id="projects">
      {PROJECTS.map((p, i) => (
        <section key={p.stop} data-stop={p.stop} className={`hr-stop hr-project${i % 2 ? " right" : ""}`} aria-label={p.name}>
          <div className="hr-copy">
            <h2>{p.name}</h2>
            <p className="hr-note">{p.kind}</p>
            <p>{p.text}</p>
            {p.facts.length > 0 && <ul className="hr-facts">{p.facts.map((f) => <li key={f}>{f}</li>)}</ul>}
            <p className="hr-tech">{p.tech}</p>
            <p className="hr-links">
              {p.links.map(([label, href]) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={16} aria-hidden /></a>
              ))}
            </p>
          </div>
          {/* In the 3D world this picture is on the hoarding, so it is only seen here without it. */}
          <img className="hr-shot" src={p.image} width="1280" height="738" alt={p.alt} loading="lazy" decoding="async" />
        </section>
      ))}

      <section data-stop="more" className="hr-stop hr-wide" aria-labelledby="hr-more">
        <div className="hr-copy">
          <h2 id="hr-more">Also built along the way</h2>
          <dl className="hr-more">
            {MORE.map(([name, text, href]) => (
              <div key={name}><dt>{href ? <a href={href}>{name}</a> : name}</dt><dd>{text}</dd></div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
