import { useEffect, useRef, useState } from "react";
import { power } from "../../../power.js";
import { WORLD } from "./content";

const STILLS = "/assets/images/team/portfolio/hassaan/route/";
// Which picture stands in for the world at each stop, when it cannot be drawn live.
const PICTURES = [
  { name: "still-night", from: "home" },
  { name: "still-road", from: "whatido" },
  { name: "still-dawn", from: "more" },
  { name: "still-map", from: "certificates" },
];

type Anchor = { y: number; at: number };

/** Turns a scroll position into a place on the route: each [data-stop] is one stop. */
function measure(stops: HTMLElement[]): Anchor[] {
  const vh = window.innerHeight;
  const max = document.documentElement.scrollHeight - vh;
  const list: Anchor[] = [];
  stops.forEach((el, i) => {
    const box = el.getBoundingClientRect();
    const top = box.top + window.scrollY;
    const middle = top + box.height / 2 - vh / 2;
    // A section taller than the window keeps its view, with a slight drift, while it is read.
    const spare = Math.max(0, box.height - vh) / 2;
    if (spare > 40) list.push({ y: middle - spare, at: i - 0.1 }, { y: middle + spare, at: i + 0.1 });
    else list.push({ y: middle, at: i });
  });
  list[0] = { y: 0, at: 0 };
  list[list.length - 1] = { y: max, at: stops.length - 1 };
  for (let i = 1; i < list.length; i++) list[i].y = Math.max(list[i].y, list[i - 1].y + 1);
  return list;
}

function place(anchors: Anchor[], y: number) {
  let i = 0;
  while (i < anchors.length - 2 && y > anchors[i + 1].y) i++;
  const [a, b] = [anchors[i], anchors[i + 1]];
  return a.at + (b.at - a.at) * Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y)));
}

export function Route() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"waiting" | "live" | "still">("waiting");
  const [picture, setPicture] = useState(0);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".hr")!;
    const stops = [...root.querySelectorAll<HTMLElement>("[data-stop]")];
    const names = stops.map((el) => el.dataset.stop!);
    const starts = PICTURES.map((p) => names.indexOf(p.from));
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let anchors = measure(stops);
    let world: any = null;
    let gone = false;
    let started = false;

    const update = () => {
      const at = place(anchors, window.scrollY);
      world?.go(at);
      setPicture(Math.max(0, starts.filter((from) => at > from - 0.5).length - 1));
    };
    const remeasure = () => { anchors = measure(stops); world?.size(); update(); };

    const stop = () => {
      world?.dispose();
      world = null;
      root.dataset.mode = "still";
      setMode("still");
    };
    const start = async () => {
      if (started || gone) return;
      if (calm.matches || power.level < 1) { stop(); return; }
      started = true;
      try {
        const { createWorld } = await import("./world/scene.js");
        if (gone) return;
        const made = await createWorld(canvas.current!, {
          names, level: power.level, content: WORLD,
          onSlow: (why: string) => { power.lower(0, why); stop(); },
        });
        if (gone || calm.matches) { made.dispose(); if (!gone) stop(); return; }
        world = made;
        (window as any).__route = made;
        world.go(place(anchors, window.scrollY), true);
        root.dataset.mode = "live";
        setMode("live");
        remeasure();
      } catch (error) {
        console.warn("The 3D road could not start, showing pictures instead.", error);
        if (!gone) stop();
      }
    };

    // Menu links stop where the words are in full view, not at the empty edge of a section.
    const jump = (id: string, focus: boolean) => {
      const target = document.getElementById(id);
      if (!target) return false;
      const section = target.matches("[data-stop]") ? target : target.querySelector<HTMLElement>("[data-stop]")!;
      const words = section.querySelector<HTMLElement>(".hr-copy")!.getBoundingClientRect();
      const box = section.getBoundingClientRect();
      const [vh, bar] = [window.innerHeight, 96];
      const top = id === "home" ? 0
        : words.height > vh - bar - 24 ? window.scrollY + words.top - bar
          : window.scrollY + box.top + box.height / 2 - vh / 2;
      window.scrollTo({ top });
      if (focus) { section.tabIndex = -1; section.focus({ preventScroll: true }); }
      return true;
    };
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const id = link.hash.slice(1);
      if (!jump(id, true)) return;
      e.preventDefault();
      if (location.hash !== link.hash) history.pushState(history.state, "", link.hash);
    };
    const arrive = () => { jump(location.hash.slice(1) || "home", false); };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") world?.lean((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    const calmed = () => { if (calm.matches) stop(); };
    const watcher = new ResizeObserver(remeasure);
    watcher.observe(root);
    window.addEventListener("resize", remeasure);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    calm.addEventListener("change", calmed);
    root.addEventListener("click", click);
    window.addEventListener("hashchange", arrive);
    if (location.hash) arrive();
    update();
    // The words come first; the world starts once the page has settled.
    const timer = window.setTimeout(start, 60);

    return () => {
      gone = true;
      window.clearTimeout(timer);
      watcher.disconnect();
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("scroll", update);
      window.removeEventListener("pointermove", move);
      calm.removeEventListener("change", calmed);
      root.removeEventListener("click", click);
      window.removeEventListener("hashchange", arrive);
      world?.dispose();
    };
  }, []);

  return (
    <div className="hr-world" aria-hidden="true">
      {PICTURES.map((p, i) => (
        // Only the first picture is needed before the world is live.
        (i === 0 || mode === "still") && (
          <picture key={p.name} className={i === picture || (i === 0 && mode !== "still") ? "on" : ""}>
            <source media="(max-width: 899px)" srcSet={`${STILLS}${p.name}-tall.webp`} />
            <img src={`${STILLS}${p.name}.webp`} alt="" />
          </picture>
        )
      ))}
      <canvas ref={canvas} className={mode === "live" ? "on" : ""} />
      <div className="hr-shade" />
    </div>
  );
}
