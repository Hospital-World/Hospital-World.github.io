import { useEffect, useState } from "react";
const icons = {
  arrow: "M4 12h16m-6-6 6 6-6 6",
  out: "M6 18 18 6M7 6h11v11",
  menu: "M3 8h18M3 16h18",
  close: "M5 5l14 14M5 19 19 5",
  HIS: "M4 21V4h16v17H4m6 0v-5h4v5M9 9h6m-3-3v6",
  EMR: "M6 3h9l4 4v14H6zm8 0v5h5M9 12h7m-7 4h5",
  LIS: "M9 3h6m-5 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8",
  PACS: "M3 4h18v16H3zM3 16l6-6 5 6 3-3 4 4M17 8h.2",
  FHIR: "M7 7l10 10M7 17 17 7M4 4h5v5H4zM15 4h5v5h-5zM4 15h5v5H4zM15 15h5v5h-5z",
  MCP: "M7 3v5m10-5v5M5 8h14v2a7 7 0 0 1-14 0zM12 17v4",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6",
};
export function Icon({ name, size = 18 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === "github" ? (
        <path
          stroke="none"
          fill="currentColor"
          d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.57.1.78-.25.78-.55v-2.15c-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.16.09 1.77 1.2 1.77 1.2 1.02 1.77 2.69 1.26 3.35.97.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.12-3.05 0 0 .97-.31 3.16 1.18a11.17 11.17 0 0 1 5.76 0c2.19-1.49 3.15-1.18 3.15-1.18.64 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.4-5.25 5.69.42.36.78 1.06.78 2.14v3.12c0 .31.21.66.79.55A11.5 11.5 0 0 0 12 .7Z"
        />
      ) : (
        <path d={icons[name]} />
      )}
    </svg>
  );
}
const seq = (n) => Array.from({ length: n }, (_, i) => i);
export function Decode({ text }) {
  const [frame, set] = useState(40);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0;
    set(0);
    const id = setInterval(() => {
      set(++n);
      if (n >= text.length) clearInterval(id);
    }, 45);
    return () => clearInterval(id);
  }, [text]);
  return (
    <span aria-label={text}>
      {[...text].map((c, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={i === frame ? "glitch" : ""}
        >
          {i < frame ? (
            c
          ) : i === frame ? (
            "≡"
          ) : (
            <span style={{ opacity: 0.08 }}>{c}</span>
          )}
        </span>
      ))}
    </span>
  );
}
export function Pattern({ id }) {
  return (
    <svg className={"pattern " + id} aria-hidden="true" viewBox="0 0 180 110">
      {seq(19).map((j) => (
        <g key={j} style={{ animationDelay: -j * 0.13 + "s" }}>
          <path
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth={id === "fhir" ? 2 : 2.76}
            opacity={0.35 + j * 0.035}
            d={seq(37)
              .map((i) => {
                let x = (i - 18) * 4.6,
                  y = (j - 9) * 4.6,
                  a = (i / 36) * Math.PI * 2,
                  b = (j / 18) * Math.PI * 2;
                if (id === "mcp") {
                  y = y * 0.56 + 20 * Math.sin(a * 1.5 + b * 0.42);
                }
                if (id === "fhir") {
                  x = 54 * Math.cos(a) * (1 + 0.27 * Math.cos(b));
                  y = 26 * Math.sin(a) + 16 * Math.sin(b) + 0.23 * x;
                }
                if (id === "his") {
                  x = ((i % 12) - 5.5) * 4.1 + (Math.floor(i / 12) - 1) * 50;
                  y = y * (0.6 + 0.36 * Math.sin(i * 0.42)) + x * 0.14;
                }
                if (id === "emr") {
                  y =
                    y * 0.44 +
                    Math.sin(a * 2) * 7 +
                    (i === 16 ? 27 : i === 18 ? -31 : i === 19 ? 18 : 0);
                }
                return `M${(90 + x).toFixed(1)} ${(55 + y).toFixed(1)}h.01`;
              })
              .join("")}
          />
        </g>
      ))}
    </svg>
  );
}
