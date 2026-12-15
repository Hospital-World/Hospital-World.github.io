import { useEffect, useRef } from "react";

const tau = Math.PI * 2;
const layers = 25;

// Project a ring of ellipses and a stack of planes.
function orbit(u, t) {
  const a = tau * u + t * 0.12;
  const x = 39 * Math.cos(a),
    y = 24 * Math.sin(a);
  return `translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 22 * Math.sin(t)})`;
}
function planes(u, t) {
  const h = u - 0.5;
  const a = 45 + h * (33 + 26 * Math.sin(t));
  return `translate(0 ${h * 48}) scale(1 .4) rotate(${a})`;
}
const designs = {
  "introducing-hospitalworld": [orbit, "transform", -18],
  "hospital-workflows": [planes, "transform", 9],
};

export default function ResearchCover({ slug }) {
  const ref = useRef(null);
  const [geometry, attribute, angle] =
    designs[slug] || designs["introducing-hospitalworld"];
  const count = geometry === orbit ? 36 : layers;
  const position = (i) => i / (geometry === orbit ? count : count - 1);

  useEffect(() => {
    const svg = ref.current,
      lines = Array.from(svg.firstElementChild.children);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame,
      visible = false,
      last = 0,
      time = 0;
    const paint = (now) => {
      if (now - last >= 40) {
        time += Math.min(now - last, 60) * 0.00068;
        last = now;
        lines.forEach((line, i) =>
          line.setAttribute(attribute, geometry(position(i), time)),
        );
      }
      frame = requestAnimationFrame(paint);
    };
    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !reduce.matches && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(paint);
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(svg);
    reduce.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      reduce.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [geometry, attribute, count]);

  return (
    <svg
      ref={ref}
      className="research-cover"
      viewBox="-96 -56 192 112"
      fill="none"
      stroke="currentColor"
      strokeWidth=".85"
      aria-hidden="true"
    >
      <g transform={`rotate(${angle})`}>
        {Array.from({ length: count }, (_, i) => {
          const u = position(i),
            shape = geometry(u, 0);
          const opacity =
            0.32 +
            0.58 * (geometry === orbit ? (1 + Math.cos(tau * u + 1)) * 0.5 : u);
          if (geometry === orbit)
            return (
              <ellipse
                key={i}
                transform={shape}
                rx="18"
                ry="24"
                opacity={opacity}
              />
            );
          return (
            <rect
              key={i}
              transform={shape}
              x="-43"
              y="-43"
              width="86"
              height="86"
              rx="8"
              opacity={opacity}
            />
          );
        })}
      </g>
    </svg>
  );
}
