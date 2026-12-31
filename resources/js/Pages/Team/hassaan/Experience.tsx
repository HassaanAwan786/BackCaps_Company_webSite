import { EXPERIENCE, HONOURS } from "./content";

export function Experience() {
  return (
    <>
      <section id="experience" data-stop="experience" className="hr-stop hr-long">
        <div className="hr-copy">
          <h2>Experience</h2>
          <ol className="hr-jobs">
            {EXPERIENCE.map((job) => (
              <li key={job.role}>
                <h3>{job.role}</h3>
                <p className="hr-note">
                  {job.href ? <a href={job.href} target="_blank" rel="noopener noreferrer">{job.place}</a> : job.place}, {job.years}
                </p>
                <ul>{job.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="honours" data-stop="honours" className="hr-stop hr-wide">
        <div className="hr-copy">
          <h2>Honours and awards</h2>
          <ul className="hr-honours">
            {HONOURS.map(([name, where, year]) => (
              <li key={name}><strong>{name}</strong><span>{where}</span><time>{year}</time></li>
            ))}
          </ul>
          <p className="hr-note">
            Outside work I've organised student seminars on cyberbullying, digital rights and personal development, and
            completed 65 hours of community service. I speak English, Urdu, Punjabi and beginner French.
          </p>
        </div>
      </section>
    </>
  );
}
