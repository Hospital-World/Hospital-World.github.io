import { useState, useEffect, useRef } from "react";
import { systems, categories, systemCounts, routes } from "./content";
import { Icon } from "./Visuals";

export function SystemTotals() {
  return (
    <div className="system-totals">
      <div>
        <strong>{systems.length}</strong>Systems
      </div>
      <div>
        <strong>{categories.length}</strong>Categories
      </div>
    </div>
  );
}
function Orbit({ number }) {
  // A family of engraved orbital patterns, seeded by the element number.
  const turns = 2 + (number % 4);
  const phase = number * 0.73;
  return (
    <svg
      className="orbit"
      aria-hidden="true"
      viewBox="-64 -64 128 128"
      fill="none"
    >
      <g>
        {Array.from({ length: 48 }, (_, i) => {
          const t = (i * Math.PI) / 48;
          const wave = Math.cos(turns * 2 * t + phase);
          return (
            <ellipse
              key={i}
              rx={21 + 6 * Math.sin(t * 2 + phase) + 4 * wave}
              ry={47 + 9 * wave}
              stroke="currentColor"
              strokeOpacity={0.28 + (0.51 * (1 + Math.sin(4 * t + phase))) / 2}
              strokeWidth=".58"
              transform={`rotate(${(180 * i) / 48})`}
            />
          );
        })}
      </g>
    </svg>
  );
}

// Move only the visible cards on the compositor, then commit the native
// scroll position in one frame so trackpad and touch scrolling stay native.
function slide(el, index, duration) {
  const target = el.children[index];
  if (!target || el.dataset.sliding) return;
  const left = Math.min(target.offsetLeft, el.scrollWidth - el.clientWidth);
  const distance = left - el.scrollLeft;
  if (!distance) return;
  if (!duration || Math.abs(distance) > el.children[1].offsetLeft + 2) {
    el.scrollTo({ left, behavior: "instant" });
    return;
  }
  el.dataset.sliding = "true";
  const cards = Array.from(el.children).filter(
    (card) =>
      card.offsetLeft + card.offsetWidth > Math.min(left, el.scrollLeft) &&
      card.offsetLeft < Math.max(left, el.scrollLeft) + el.clientWidth,
  );
  const animations = cards.map((card) =>
    card.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(" + -distance + "px)" },
      ],
      { duration, easing: "cubic-bezier(.42, 0, .22, 1)", fill: "both" },
    ),
  );
  const commit = () => {
    if (!el.dataset.sliding) return;
    delete el.dataset.sliding;
    animations.forEach((a) => a.cancel());
    el.scrollTo({ left, behavior: "instant" });
    for (const event of ["wheel", "pointerdown", "focusin"])
      el.removeEventListener(event, commit);
  };
  animations[0].onfinish = commit;
  for (const event of ["wheel", "pointerdown", "focusin"])
    el.addEventListener(event, commit, { passive: true });
}

function Deck({ list }) {
  const rail = useRef(null);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [reduced, setReduced] = useState(false);
  const canCycle = list.length > 3;
  const loop = canCycle && !reduced;
  const playing = loop && !paused;
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const [start, setStart] = useState(0),
    [visible, setVisible] = useState(1);
  useEffect(() => {
    const el = rail.current;
    const measure = () => {
      const step =
        el.firstElementChild.getBoundingClientRect().width +
        parseFloat(getComputedStyle(el).columnGap);
      setVisible(Math.round(el.clientWidth / step));
      // The trailing cards match the first viewport. Reset without a visual cut.
      if (loop && el.scrollLeft >= list.length * step - 1) {
        el.scrollTo({ left: 0, behavior: "instant" });
      }
      setStart(Math.round(el.scrollLeft / step));
    };
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    resize.observe(el.firstElementChild);
    el.addEventListener("scroll", measure);
    return () => {
      resize.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [loop, list.length]);
  useEffect(() => {
    if (!playing || interacting) return;
    const el = rail.current;
    let timer;
    function schedule() {
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(advance, 4000);
    }
    function advance() {
      if (el.matches(":focus-within")) return;
      const index = Math.round(el.scrollLeft / el.children[1].offsetLeft);
      slide(el, index + 1, 1100);
      schedule();
    }
    schedule();
    el.addEventListener("scroll", schedule);
    el.addEventListener("focusout", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearTimeout(timer);
      el.removeEventListener("scroll", schedule);
      el.removeEventListener("focusout", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [playing, interacting]);
  function move(index, focus = false) {
    const el = rail.current;
    const bounded = Math.max(
      0,
      Math.min(index, loop && !focus ? list.length : list.length - 1),
    );
    const target = el.children[bounded];
    if (focus) target.focus({ preventScroll: true });
    slide(el, bounded, reduced ? 0 : 560);
  }
  function keys(e) {
    const current =
      e.target === rail.current
        ? start
        : Array.from(rail.current.children).indexOf(e.target);
    const next = {
      ArrowRight: current + 1,
      ArrowLeft: current - 1,
      Home: 0,
      End: list.length - 1,
    }[e.key];
    if (typeof next === "number") {
      e.preventDefault();
      move(next, true);
    }
  }
  const count = Math.min(visible, list.length);
  const end = ((start + count - 1) % list.length) + 1;
  const cards = loop ? list.concat(list.slice(0, visible)) : list;
  return (
    <>
      <div
        ref={rail}
        className="element-rail"
        role="region"
        aria-label="Hospital software"
        onKeyDown={keys}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setInteracting(true);
        }}
        onPointerLeave={() => setInteracting(false)}
        onPointerDown={() => setInteracting(true)}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse") setInteracting(false);
        }}
        onPointerCancel={() => setInteracting(false)}
      >
        {cards.map((s, i) => (
          <a
            className="element-card"
            data-kind={s.category}
            href={"./software/" + s.slug + "/"}
            key={i}
            aria-hidden={i >= list.length || undefined}
            tabIndex={i >= list.length ? -1 : undefined}
          >
            <div className="element-meta">
              <span>{s.symbol}</span>
              <Icon name="out" size={19} />
            </div>
            <div className="element-art">
              <h2>
                {s.category} <span>{s.id}</span>
              </h2>
              <Orbit number={s.number} />
            </div>
          </a>
        ))}
      </div>
      <div className="deck-controls">
        <span aria-live={playing ? "off" : "polite"}>
          {count > 1 ? start + 1 + "–" : ""}
          {end} / {list.length}
        </span>
        <div>
          <i
            style={{
              width:
                (100 * Math.min(count, list.length - start)) / list.length +
                "%",
              left: (100 * start) / list.length + "%",
            }}
          />
          {end <= start && (
            <i style={{ left: 0, width: (100 * end) / list.length + "%" }} />
          )}
        </div>
        {canCycle && !reduced && (
          <button
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            onClick={() => setPaused((v) => !v)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              aria-hidden="true"
              fill="currentColor"
            >
              <path
                d={
                  paused
                    ? "M5 3L15 9L5 15Z"
                    : "M5 4h2.6v10H5zM10.4 4H13v10h-2.6z"
                }
              />
            </svg>
          </button>
        )}
        <button
          className="deck-prev"
          aria-label="Previous system"
          disabled={!start}
          onClick={() => move(start - 1)}
        >
          <Icon name="arrow" />
        </button>
        <button
          aria-label="Next system"
          disabled={!loop && end === list.length}
          onClick={() => move(start + 1)}
        >
          <Icon name="arrow" />
        </button>
      </div>
    </>
  );
}

export default function Catalog() {
  const [cat, setCat] = useState(""),
    [q, setQ] = useState("");
  useEffect(() => {
    const category = new URLSearchParams(location.search).get("category");
    if (categories.includes(category)) setCat(category);
  }, []);
  function change(value) {
    setCat(value);
    const url = new URL(location.href);
    if (value) url.searchParams.set("category", value);
    else url.searchParams.delete("category");
    history.replaceState(null, "", url);
  }
  const list = systems.filter(
    (s) =>
      (!cat || cat === s.category) &&
      [s.symbol, s.name, s.category]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <div className="catalog">
      <div className="catalog-title">
        <div className="lead">
          <span className="eyebrow">Hospital World</span>
          <h1>{routes.software}</h1>
          <p className="catalog-notice" role="note">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <rect x="5" y="10" width="14" height="11" rx="3" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
            </svg>
            <span>
              All systems are listed under anonymous IDs. We share a system’s
              name only after we approve your request to use it.
            </span>
          </p>
        </div>
        <SystemTotals />
      </div>
      <div className="catalog-bar">
        <div role="group" aria-label="System category" className="catalog-tabs">
          {["", ...categories].map((c) => (
            <button key={c} aria-pressed={cat === c} onClick={() => change(c)}>
              {c || "All"}
              <span>{c ? systemCounts[c] : systems.length}</span>
            </button>
          ))}
        </div>
        <div className="filters">
          <label>
            <Icon name="search" size={16} />
            <input
              type="search"
              aria-label="Search by number, symbol or category"
              placeholder="Search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
        </div>
      </div>
      {list.length ? (
        <Deck key={JSON.stringify([cat, q])} list={list} />
      ) : (
        <div className="catalog-empty">
          <p>No matching systems.</p>
          <button
            className="button"
            onClick={() => {
              change("");
              setQ("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      <div className="systems-contact">
        <div>
          <h2>Interested in using this software?</h2>
          <p>
            Tell us which system you’d like to use and what you plan to test.
            We’ll discuss access options with you.
          </p>
        </div>
        <a
          className="button primary"
          href={
            "mailto:rongshengwang@link.cuhk.edu.cn?subject=" +
            encodeURIComponent(
              "Hospital Software access request" + (cat ? " — " + cat : ""),
            )
          }
        >
          Contact us <Icon name="out" size={17} />
        </a>
      </div>
    </div>
  );
}
