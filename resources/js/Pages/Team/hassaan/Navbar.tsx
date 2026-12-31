import { useEffect, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { LINKS, NAV } from "./content";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const watcher = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-49% 0px -49% 0px" },
    );
    NAV.forEach(({ id }) => { const el = document.getElementById(id); if (el) watcher.observe(el); });
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className={`hr-bar${open ? " open" : ""}`}>
      <a className="hr-skip" href="#about">Skip to content</a>
      <a className="hr-name" href="#home">Muhammad Hassaan</a>
      <button className="hr-menu" aria-expanded={open} aria-controls="hr-nav" onClick={() => setOpen(!open)}>
        {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
        <span className="hr-hidden">Menu</span>
      </button>
      <nav id="hr-nav" aria-label="Page">
        {NAV.map(({ id, label }) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined} onClick={() => setOpen(false)}>{label}</a>
        ))}
        <a className="hr-cv" href={LINKS.cv} download><Download size={16} aria-hidden /> Download CV</a>
      </nav>
    </header>
  );
}
