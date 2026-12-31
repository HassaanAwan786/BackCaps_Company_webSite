import { Github, Linkedin, Mail } from "lucide-react";
import { LINKS } from "./content";

export function Hero() {
  return (
    <section id="home" data-stop="home" className="hr-stop hr-hero">
      <div className="hr-copy">
        <h1>Muhammad Hassaan</h1>
        <p className="hr-lead">
          Software engineer, and co-founder and COO of <a href={LINKS.company}>BackCAPS</a>. I build machine learning
          and logistics systems, and I teach the people who will build the next ones.
        </p>
        <div className="hr-actions">
          <a className="hr-sign" href="#projects">See my projects</a>
          <a className="hr-link" href="#contact">Get in touch</a>
        </div>
        <ul className="hr-icons">
          <li><a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={20} /></a></li>
          <li><a href={LINKS.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github size={20} /></a></li>
          <li><a href={LINKS.mailto} aria-label="Email"><Mail size={20} /></a></li>
        </ul>
      </div>
    </section>
  );
}
