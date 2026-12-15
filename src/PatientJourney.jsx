import { memo, useEffect, useRef, useState } from "react";

// An illustrative hospital stay. Each item refers to a data type, never a patient.
const phases = [
  [
    "Admission",
    [
      [0, "Admission note"],
      [1, "Nursing intake"],
    ],
  ],
  [
    "Workup",
    [
      [2, "Test order"],
      [3, "Lab result"],
    ],
  ],
  [
    "Imaging",
    [
      [4, "Image series"],
      [5, "Imaging report"],
    ],
  ],
  [
    "Treatment",
    [
      [7, "Procedure note"],
      [6, "Pathology report"],
    ],
  ],
  [
    "Discharge",
    [
      [2, "Medication list"],
      [0, "Care summary"],
    ],
  ],
];
const change = 6,
  transition = 1.45,
  returnAt = 16,
  cycle = returnAt + transition;
// Retrace only the portrait transition, keeping the completed timeline intact.
const sceneTime = (t) => (t < returnAt ? t : change + cycle - t);
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => {
  const k = clamp(x);
  return k * k * (3 - 2 * k);
};
// Original silhouette drawn in profile. The engraved lines dissolve at the
// shoulders, keeping the outline legible when the timeline scales it down.
const profile =
  "M-142 142 C-128 96 -58 100 -48 60 C-40 27 -64 17 -78 -10 C-109 -70 -74 -129 -15 -133 C30 -137 66 -112 72 -78 Q74 -68 78 -59 C81 -52 74 -48 77 -41 L94 -16 Q98 -9 84 -8 Q79 -7 81 -1 Q87 5 78 8 Q85 12 78 17 Q74 20 77 27 Q81 42 65 44 C53 46 34 39 31 51 C25 90 53 91 86 109 Q108 122 112 142Z";
export function Patient() {
  return (
    <g>
      <defs>
        <clipPath id="pw-profile">
          <path d={profile} />
        </clipPath>
        <linearGradient id="pw-fade" x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset=".72" stopColor="white" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <mask
          id="pw-mask"
          maskUnits="userSpaceOnUse"
          x="-160"
          y="-150"
          width="320"
          height="300"
        >
          <rect
            x="-160"
            y="-150"
            width="320"
            height="300"
            fill="url(#pw-fade)"
          />
        </mask>
        <linearGradient id="pw-silver" x1="0" x2=".96" y1=".6" y2=".25">
          <stop stopColor="#242424" />
          <stop offset=".35" stopColor="#939596" />
          <stop offset=".78" stopColor="#edece7" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
        <radialGradient id="pw-face" cx=".68" cy=".36" r=".58">
          <stop stopColor="#121212" />
          <stop offset=".64" stopColor="#282828" />
          <stop offset="1" stopColor="#101010" />
        </radialGradient>
        <linearGradient
          id="pw-threads"
          gradientUnits="userSpaceOnUse"
          x1="-120"
          x2="100"
        >
          <stop stopColor="#262626" />
          <stop offset=".34" stopColor="#808080" />
          <stop offset=".8" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <linearGradient id="pw-light" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".28" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g mask="url(#pw-mask)">
        <path d={profile} fill="url(#pw-face)" />
        <g data-detail="" clipPath="url(#pw-profile)">
          <g stroke="url(#pw-threads)" fill="none" strokeWidth=".88">
            {Array.from({ length: 112 }, (_, i) => {
              const y = i * 3.2 - 170;
              const wave = Math.sin(i * 0.089);
              const shift = 38 * Math.cos(i * 0.053);
              return (
                <path
                  key={i}
                  opacity={0.75 + 0.23 * wave}
                  d={`M-151 ${y + shift} C-72 ${y - 66 * wave},-11 ${y + 85 * wave},47 ${y + shift * 0.9} S92 ${y - 25},130 ${y - 19}`}
                />
              );
            })}
          </g>
          <g fill="none" stroke="#f3f1eb" strokeWidth=".68">
            {Array.from({ length: 24 }, (_, i) => (
              <path
                key={i}
                d={profile}
                transform={`translate(${-i * 1.45} ${i * 0.28}) scale(${1 - i * 0.005})`}
                opacity={0.65 * (1 - i / 24) ** 2}
              />
            ))}
          </g>
          <rect
            data-sheen=""
            x="-150"
            y="-55"
            width="300"
            height="110"
            fill="url(#pw-light)"
          />
        </g>
        <path data-simple="" opacity="0" d={profile} fill="url(#pw-silver)" />
        <path
          d={profile}
          stroke="url(#pw-silver)"
          fill="none"
          strokeWidth="1.45"
        />
      </g>
    </g>
  );
}
function Glyph({ entry, x, y, size = 20 }) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${size / 24})`}
      fill="none"
      strokeWidth="1.6"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={entry[2]} />
    </g>
  );
}
const compactLabels = [
  "Clinical notes",
  "Nursing notes",
  "Orders & meds",
  "Lab results",
  "Imaging",
  "Reports",
  "Pathology",
  "Procedures",
];
const compactEvents = [
  ["Admit note", "Intake"],
  ["Test order", "Lab result"],
  ["Images", "Report"],
  ["Procedure", "Pathology"],
  ["Drug list", "Summary"],
];
const Diagram = memo(function Diagram({ items, narrow, active, preview, pin }) {
  function nodeProps(index, label, id) {
    return {
      className: "record-node",
      role: "button",
      tabIndex: 0,
      "aria-label": label,
      "aria-describedby": "record-caption",
      "data-active": active === id,
      onPointerEnter: (e) => {
        if (e.pointerType === "mouse") preview({ index, id });
      },
      onPointerLeave: () => preview(null),
      onFocus: (e) => {
        if (e.currentTarget.matches(":focus-visible")) preview({ index, id });
      },
      onBlur: () => preview(null),
      onClick: () => pin({ index, id }),
      onKeyDown: (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pin({ index, id });
        }
      },
    };
  }
  const w = narrow ? 340 : 1000,
    h = narrow ? 486 : 350;
  return (
    <svg
      className="patient-art"
      viewBox={`0 0 ${w} ${h}`}
      role="group"
      aria-label="Patient record types"
    >
      <defs>
        <radialGradient id="pw-glow">
          <stop stopColor="#dedbd2" stopOpacity=".13" />
          <stop offset="1" stopColor="#dedbd2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g data-overview="">
        {items.map((item, i) => {
          const col = i % 2,
            row = Math.floor(i / 2);
          const x = narrow ? 9 + col * 166 : 40 + col * 685,
            y = narrow ? [14, 65, 376, 427][row] : 29 + row * 80;
          const cw = narrow ? 156 : 235,
            ch = narrow ? 43 : 53;
          const sx = narrow
              ? x + (row === 0 || row === 3 ? (col ? 120 : 36) : col ? 54 : 102)
              : x + cw * (1 - col),
            sy = narrow ? y + (row < 2 ? ch : 0) : y + ch / 2;
          const d = narrow
            ? `M${sx} ${sy} Q${sx} 243 170 243`
            : `M${sx} ${sy} C${col ? 590 : 410} ${sy},${col ? 645 : 355} 175,500 175`;
          return (
            <g key={item[0]} data-source="" color="#c9c9c6">
              <path
                d={d}
                fill="none"
                stroke="currentColor"
                strokeOpacity=".22"
                strokeWidth="1"
              />
              <path
                d={d}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                pathLength="100"
                strokeDasharray="6 110"
                strokeLinecap="round"
              />
              <circle r="3.2" fill="#fff" />
            </g>
          );
        })}
        {items.map((item, i) => {
          const col = i % 2,
            row = Math.floor(i / 2);
          const x = narrow ? 9 + col * 166 : 40 + col * 685,
            y = narrow ? [14, 65, 376, 427][row] : 29 + row * 80;
          const cw = narrow ? 156 : 235,
            ch = narrow ? 43 : 53;
          return (
            <g
              {...nodeProps(i, item[0], item[0])}
              key={item[0]}
              color="#c9c9c6"
              transform={`translate(${x} ${y})`}
            >
              <rect
                width={cw}
                height={ch}
                rx="12"
                fill="#101010"
                stroke="currentColor"
                strokeOpacity=".15"
              />
              <Glyph
                entry={item}
                x={narrow ? 8 : 17}
                y={narrow ? 13 : 15}
                size={narrow ? 17 : 23}
              />
              <text
                x={narrow ? 30 : 52}
                y={ch / 2 + 1}
                fontSize={narrow ? 15 : 17}
                dominantBaseline="middle"
                fill="#e8e7e4"
              >
                {narrow ? compactLabels[i] : item[0]}
              </text>
            </g>
          );
        })}
      </g>
      <g data-timeline="" opacity="0" visibility="hidden">
        <path
          d={narrow ? "M44 74V450" : "M68 228H956"}
          stroke="#303030"
          strokeWidth="2"
        />
        <path
          data-axis=""
          d={narrow ? "M44 74V450" : "M68 228H956"}
          pathLength="100"
          stroke="#b3b3b0"
          strokeWidth="1.4"
          strokeDasharray="100"
        />
        {phases.map(([name, pairs], i) => {
          const x = narrow ? 44 : 216 + 175 * i,
            y = narrow ? 102 + i * 84 : 228;
          return (
            <g data-phase="" key={name} transform={`translate(${x} ${y})`}>
              <circle
                r="10"
                fill="#171717"
                stroke="#e6e3da"
                strokeWidth="1.5"
              />
              <circle r="4" fill="#faf8f1" />
              <text
                x={narrow ? 29 : 0}
                y={narrow ? -18 : 41}
                fill="white"
                fontWeight="550"
                fontSize={narrow ? 17 : 19}
                textAnchor={narrow ? "start" : "middle"}
              >
                {name}
              </text>
              {pairs.map(([type, label], j) => {
                const a = narrow ? 29 + j * 124 : 0,
                  b = narrow ? 10 : j ? -70 : -143;
                return (
                  <g key={label} data-entry="" color="#bfbfbc">
                    <path
                      d={narrow ? `M${a + 56} 29V35H16L7 7` : `M0 ${b}V-11`}
                      stroke="currentColor"
                      strokeOpacity=".37"
                      strokeDasharray="3 4"
                      fill="none"
                    />
                    <circle fill="currentColor" r="3.4" />
                    <g
                      {...nodeProps(type, label, label)}
                      transform={`translate(${narrow ? a : -82} ${b - 19})`}
                    >
                      <rect
                        width={narrow ? 119 : 164}
                        height="39"
                        rx="9"
                        fill="#121212"
                        stroke="currentColor"
                        strokeOpacity=".18"
                      />
                      <Glyph
                        entry={items[type]}
                        x={narrow ? 6 : 10}
                        y={narrow ? 12 : 10}
                        size={narrow ? 15 : 19}
                      />
                      <text
                        x={narrow ? 24 : 36}
                        y="21"
                        fill="#e8e7e4"
                        fontSize={narrow ? 15 : 14.5}
                        dominantBaseline="middle"
                      >
                        {narrow ? compactEvents[i][j] : label}
                      </text>
                    </g>
                  </g>
                );
              })}
            </g>
          );
        })}
      </g>
      <g
        data-person=""
        transform={`translate(${w / 2} ${h / 2}) scale(${narrow ? 0.65 : 1})`}
      >
        <circle r="185" fill="url(#pw-glow)" />
        <Patient />
      </g>
    </svg>
  );
});

// One clock drives both scenes, so pause, switching scenes and resizing keep the same frame.
function makePainter(root, narrow) {
  const overview = root.querySelector("[data-overview]"),
    timeline = root.querySelector("[data-timeline]"),
    person = root.querySelector("[data-person]"),
    detail = root.querySelector("[data-detail]"),
    simple = root.querySelector("[data-simple]"),
    sheen = root.querySelector("[data-sheen]"),
    axis = root.querySelector("[data-axis]");
  function particle(group) {
    const line = group.querySelector("path"),
      dot = group.querySelector("circle"),
      length = line.getTotalLength();
    const tail = group.querySelector("path[pathLength]");
    return (k) => {
      const p = line.getPointAtLength(length * k);
      dot.setAttribute("cx", p.x);
      dot.setAttribute("cy", p.y);
      dot.style.opacity = Math.sin(k * Math.PI);
      if (tail) tail.setAttribute("stroke-dashoffset", 6 - k * 106);
    };
  }
  const inputs = Array.from(root.querySelectorAll("[data-source]"), particle);
  const steps = Array.from(root.querySelectorAll("[data-phase]"), (node) => ({
    node,
    entries: Array.from(node.querySelectorAll("[data-entry]"), (el) => ({
      el,
      draw: particle(el),
    })),
  }));
  return (time) => {
    sheen.setAttribute("transform", `translate(0 ${(time % 4) * 100 - 200})`);
    const scene = sceneTime(time);
    const mix = ease((scene - change) / transition);
    const blend = (narrow ? 0.12 : 0) + mix * 0.73;
    simple.style.opacity = blend;
    detail.style.opacity = 1 - blend;
    overview.style.opacity = 1 - ease((scene - change) / 0.68);
    timeline.style.opacity = ease((scene - 6.9) / 0.55);
    overview.style.visibility = scene < 6.68 ? "visible" : "hidden";
    timeline.style.visibility = scene > 6.9 ? "visible" : "hidden";
    const x = narrow ? 170 - 126 * mix : 500 - 432 * mix,
      y = narrow ? 243 - 202 * mix : 175 - 34 * mix;
    const size = narrow ? 0.65 - 0.42 * mix : 1 - 0.51 * mix;
    person.setAttribute("transform", `translate(${x} ${y}) scale(${size})`);
    if (scene < 7)
      inputs.forEach((draw, i) => draw(clamp((time - 0.45 - i * 0.53) / 1.65)));
    const phase = (time - 7.35) / 1.32;
    axis.setAttribute(
      "stroke-dashoffset",
      100 *
        (1 -
          clamp(narrow ? (50 + 84 * phase) / 398 : (148 + 175 * phase) / 888)),
    );
    steps.forEach(({ node, entries }, i) => {
      const k = phase - i;
      node.style.opacity = 0.18 + 0.82 * ease((k + 0.1) * 4);
      entries.forEach(({ el, draw }, j) => {
        const progress = clamp((k - 0.31 * j) / 0.72);
        el.style.opacity = ease(progress * 2.6);
        el.style.visibility = progress > 0 ? "inherit" : "hidden";
        draw(progress);
      });
    });
  };
}
export default function PatientJourney({ items }) {
  const root = useRef(null),
    clock = useRef(0),
    paint = useRef(null);
  const [hover, preview] = useState(null),
    [pinned, setPinned] = useState(null);
  const active = hover ?? pinned;

  function clear() {
    preview(null);
    setPinned(null);
  }
  function pin(node) {
    preview(null);
    setPinned((prev) => (prev?.id === node.id ? null : node));
  }
  const [narrow, setNarrow] = useState(false),
    [playing, setPlaying] = useState(false),
    [second, setSecond] = useState(false),
    [inView, setInView] = useState(false);
  const running = playing && !active;
  useEffect(() => {
    const phone = matchMedia("(max-width: 830px)"),
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    const resize = () => setNarrow(phone.matches),
      preference = () => setPlaying(!motion.matches);
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(root.current);
    phone.addEventListener("change", resize);
    motion.addEventListener("change", preference);
    resize();
    preference();
    return () => {
      observer.disconnect();
      phone.removeEventListener("change", resize);
      motion.removeEventListener("change", preference);
    };
  }, []);
  useEffect(() => {
    paint.current = makePainter(root.current, narrow);
    paint.current(clock.current);
  }, [narrow]);
  useEffect(() => {
    if (!running || !inView) return;
    let last = performance.now(),
      frame;
    function tick(now) {
      clock.current = (clock.current + Math.min(80, now - last) / 1000) % cycle;
      last = now;
      paint.current(clock.current);
      setSecond(sceneTime(clock.current) >= 6.7);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, inView]);
  function seek(t, play = playing) {
    clear();
    clock.current = t;
    paint.current?.(t);
    setSecond(sceneTime(t) >= 6.7);
    setPlaying(play);
  }
  return (
    <div
      className="patient-journey"
      onKeyDown={(e) => {
        if (e.key === "Escape") clear();
      }}
      ref={root}
      role="group"
      aria-label="Illustration of one hospital stay"
    >
      <div className="patient-toolbar">
        <div className="patient-scenes">
          <button aria-pressed={!second} onClick={() => seek(0)}>
            One admission
          </button>
          <button
            aria-pressed={second}
            onClick={() => seek(playing ? 7.45 : 15)}
          >
            Care timeline
          </button>
        </div>
        <div className="patient-player">
          <small>Synthetic illustration</small>
          <button
            aria-label={running ? "Pause" : "Play"}
            onClick={() => seek(clock.current, !running)}
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              aria-hidden="true"
              fill="currentColor"
            >
              <path
                d={running ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M6 3L21 12L6 21Z"}
              />
            </svg>
          </button>
        </div>
      </div>
      <Diagram
        items={items}
        narrow={narrow}
        active={active?.id}
        preview={preview}
        pin={pin}
      />
      <p
        id="record-caption"
        className="record-caption"
        aria-live="polite"
        aria-atomic="true"
      >
        <span>
          {active ? (
            <>
              <strong>{items[active.index][0]}</strong>
              {items[active.index][1]}
            </>
          ) : second ? (
            "Select a record on the timeline to see what it adds to the patient’s history."
          ) : (
            "Select any of the eight record types to learn more. Coverage varies by encounter."
          )}
        </span>
        {pinned && (
          <button aria-label="Close description" onClick={clear}>
            ×
          </button>
        )}
      </p>
    </div>
  );
}
