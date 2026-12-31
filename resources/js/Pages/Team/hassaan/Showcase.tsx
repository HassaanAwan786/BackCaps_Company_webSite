import { useEffect, useRef } from "react";
import showcase from "../../../../data/showcase.json";
import "../../../../css/films.css";

const pictures = "/assets/site/work/";

/** Projects with a small 3D stage each. The scenes and the player are shared with the company site. */
export function Showcase() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let left = false;
    import("../../../shelf.js").then(({ shelf }) => {
      if (left || !root.current) return;
      root.current.querySelectorAll("[data-shelf]:not([data-ready])").forEach((stage) => {
        stage.setAttribute("data-ready", "");
        shelf(stage as HTMLElement, { calm });
      });
    });
    // The page is drawn after the browser has looked for the address's section, so look again.
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id && root.current?.querySelector(`#${CSS.escape(id)}`);
    const timer = target ? window.setTimeout(() => target.scrollIntoView({ behavior: "instant" as ScrollBehavior }), 350) : 0;
    return () => {
      left = true;
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <section
      id="showcase"
      className="py-16 sm:py-20 md:py-28 relative"
      style={{ background: "#050510", color: "#f2f5fb", "--ink": "#f2f5fb", "--slate": "#a3b1c9", "--line": "rgba(255,255,255,.12)", "--accent": "#00d4ff" } as React.CSSProperties}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="mb-12 sm:mb-16" style={{ fontSize: "clamp(1.6rem, 4vw, 3rem)", fontWeight: 800, letterSpacing: "-0.02em", color: "#fff" }}>
          Recent work
        </h2>
        <div className="showcase" ref={root}>
          {showcase.hassaan.map((project) => (
            <article id={project.id} key={project.id}>
              <div className="shelf shelf-only" data-shelf data-pictures={pictures}>
                <div className="shelf-view" data-scene-name={project.scene}>
                  <img className="on" src={`${pictures}shelf-${project.scene}.webp`} alt="" width={1200} height={750} loading="lazy" decoding="async" />
                  <button type="button" className="shelf-pause" aria-label={`Pause the moving picture of ${project.name}`} aria-pressed="false" hidden>
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path className="hold" d="M3 2h4v12H3zM9 2h4v12H9z" /><path className="go" d="M4 2l10 6-10 6z" /></svg>
                  </button>
                </div>
              </div>
              <div>
                <h3>{project.name}</h3>
                <p className="about-it">{project.text}</p>
                <ul className="points">
                  {project.points.map(([lead, text]) => <li key={lead}><strong>{lead}</strong> {text}</li>)}
                </ul>
                <dl>
                  {project.facts.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
                </dl>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-12" style={{ color: "#a3b1c9", fontSize: "1rem" }}>The scenes are illustrations. They don’t show the products’ own screens.</p>
      </div>
    </section>
  );
}
