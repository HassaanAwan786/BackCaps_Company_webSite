import { LINKS } from "./content";

export function Footer() {
  return (
    <footer className="hr-foot">
      <p>© 2026 Muhammad Hassaan. Co-founder and COO at <a href={LINKS.company}>BackCAPS</a>.</p>
      <a href="#home">Back to the start</a>
    </footer>
  );
}
