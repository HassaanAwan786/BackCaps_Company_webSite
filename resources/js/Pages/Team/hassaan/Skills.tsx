import { LEADERSHIP, SKILLS } from "./content";

export function Skills() {
  return (
    <section id="skills" data-stop="skills" className="hr-stop">
      <div className="hr-copy">
        <h2>What I carry</h2>
        <dl className="hr-load">
          {[...SKILLS, { title: "Leadership", items: LEADERSHIP }].map((s) => (
            <div key={s.title}><dt>{s.title}</dt><dd>{s.items}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  );
}
