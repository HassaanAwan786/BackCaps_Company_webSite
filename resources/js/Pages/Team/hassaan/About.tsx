import { EDUCATION, PORTRAIT } from "./content";

export function About() {
  return (
    <>
      <section id="about" data-stop="about" className="hr-stop hr-about">
        <div className="hr-copy">
          <h2>The leader who actually codes</h2>
          <p>
            My family runs a transport business, so I grew up around trucks, phone bookings and prices settled one call
            at a time. That became my final year project, then a company.
          </p>
          <p>
            I still write the code myself: frontends, APIs, databases and models. Because I understand the code, I can
            estimate honestly, spot risks early and explain both to people who don't write any.
          </p>
          <p>
            What I want to work out next is machine learning for transport and logistics: forecasting demand and
            congestion, routing and dispatch that learn, and models that stay reliable when patterns shift.
          </p>
        </div>
        <img className="hr-portrait" src={PORTRAIT} width="720" height="987" alt="Muhammad Hassaan in a dark jacket, looking to the side with one hand at his temple" />
      </section>

      {EDUCATION.map((e, i) => (
        <section key={e.stop} data-stop={e.stop} className={`hr-stop${i % 2 ? " right" : ""}`} aria-label={`Education: ${e.town}`}>
          <div className="hr-copy">
            {i === 0 && <p className="hr-note">I studied my way up the GT Road, one town at a time.</p>}
            <h2>{e.town}</h2>
            <p className="hr-sub">{e.title}<span>{e.school}, <time>{e.years}</time></span></p>
            <p>{e.text}</p>
          </div>
        </section>
      ))}
    </>
  );
}
