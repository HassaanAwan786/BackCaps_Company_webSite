import { LINKS } from "./content";

export function Footer() {
  return (
    <footer className="hr-foot">
      <p>© 2026 Muhammad Hassaan. Co-founder and COO at <a href={LINKS.company}>BackCAPS</a>.</p>
      <p>Mountains made from aerial images and terrain data: <a href="https://www.swisstopo.admin.ch/en">©swisstopo</a>, <a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a>.</p>
      <a href="#home">Back to the start</a>
    </footer>
  );
}
