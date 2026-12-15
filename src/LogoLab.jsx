import { mark, knotPath, point } from "./symbol";
import { useEffect, useState, useRef } from "react";
const options = ["Meridian", "Fold", "Knot"];
const tau = Math.PI * 2;
function icon(name) {
  if (name === "Meridian")
    return `<g transform="rotate(-27 16 16)" fill="white"><path d="${mark}"/></g>`;
  if (name === "Fold")
    return '<path d="M1 7H8L12 20L16 7H21L24 19L27 7H32L26 26H20L18 16L14 26H7Z" fill="white"/>';
  return `<path d="${knotPath}" fill="none" stroke="white" stroke-width="4.4"/>`;
}
function small(name, tab = false) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
    (tab ? '<rect width="32" height="32" fill="#090909" rx="7"/>' : "") +
    icon(name) +
    "</svg>"
  );
}
function gradient(ctx, x, y, u, v, colors) {
  const g = ctx.createLinearGradient(x, y, u, v);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function meridian(c, t) {
  c.rotate(-0.48 + 0.12 * Math.sin(t * 0.75));
  c.save();
  c.beginPath();
  c.arc(0, 0, 110, 0, tau);
  c.clip();
  // Curved cuts remain inside a circular silhouette at every tilt.
  const bend = 34 + 16 * Math.sin(t * 0.8);
  for (let j = 0; j < 5; j++) {
    const y = -110 + j * 47 + 10,
      b = y + 39;
    const arc = (h, x) => h + bend * ((x / 110) ** 2 - 0.46);
    c.beginPath();
    for (let x = -112; x <= 112; x += 2)
      c.lineTo(x, j === 0 ? -115 : arc(y, x));
    for (let x = 112; x >= -112; x -= 2) c.lineTo(x, j === 4 ? 115 : arc(b, x));
    c.closePath();
    const shift = 35 * Math.sin(t + j * 0.29);
    c.fillStyle = gradient(c, -145 + shift, y, 145 + shift, b + 24, [
      "#535d70",
      "#acbbcf",
      "#fff",
      "#d3dae4",
      "#7d8999",
      "#fcfeff",
    ]);
    c.fill();
    c.strokeStyle = "#ffffff66";
    c.lineWidth = 0.55;
    c.stroke();
  }
  c.restore();
}
function fold(c, t) {
  const w = 5 * Math.sin(t * 0.76);
  c.translate(0, 2);
  const points = [
    [-105, -68],
    [-55, 68],
    [0, -68 + w],
    [55, 68],
    [105, -68],
  ];
  for (let i of [0, 2, 1, 3]) {
    const [x, y] = points[i],
      [u, v] = points[i + 1],
      d = 23;
    c.beginPath();
    c.moveTo(x - d, y);
    c.lineTo(x + d, y);
    c.lineTo(u + d, v);
    c.lineTo(u - d, v);
    c.closePath();
    const delta = Math.cos(t * 1.1 + i) * 24;
    c.fillStyle =
      i % 2
        ? gradient(c, x - 18, y + delta, u + 35, v + delta, [
            "#8c99aa",
            "#c7d2e0",
            "#fff",
            "#e6ebf2",
            "#adb7c4",
          ])
        : gradient(c, x + delta, y, u + delta, v, [
            "#dce4ee",
            "#94a0af",
            "#4a5667",
            "#101318",
          ]);
    c.fill();
    c.lineWidth = 0.65;
    c.strokeStyle = "#ffffff44";
    c.stroke();
  }
}
function knot(c, t) {
  c.rotate(0.18 * Math.sin(t * 0.55));
  const count = 340;
  const list = Array.from({ length: count }, (_, i) =>
    point((i * tau) / count, t * 0.75),
  );
  const order = list.map((_, i) => i).sort((a, b) => list[a][2] - list[b][2]);
  for (const i of order) {
    const [x, y, z] = list[i],
      [u, v] = list[(i + 1) % count];
    const d = Math.hypot(v - y, u - x),
      nx = (y - v) / d,
      ny = (u - x) / d;
    const w = 16 + z * 0.049,
      light = 0.75 + 0.22 * Math.sin(t + ((i * tau) / count) * 3);
    const colors = [0.4, 0.89, 1, 0.91, 0.72, 0.5, 0.37, 0.54, 0.89].map(
      (k, j) => {
        const n = Math.round(k * light * 255 + 8 * Math.sin(j * 0.82 + t));
        return "rgb(" + n + "," + (n + 6) + "," + (n + 15) + ")";
      },
    );
    c.strokeStyle = gradient(
      c,
      x - nx * w,
      y - ny * w,
      x + nx * w,
      y + ny * w,
      colors,
    );
    c.lineWidth = w * 2;
    c.beginPath();
    c.moveTo(x - ny, y + nx);
    c.lineTo(u + ny, v - nx);
    c.stroke();
  }
}
const draw = { Meridian: meridian, Fold: fold, Knot: knot };
export function Artwork({ name }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current,
      ctx = el.getContext("2d"),
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    let id,
      visible = false,
      last = 0,
      t = 0;
    function paint() {
      const size = Math.ceil(
        el.clientWidth * Math.min(2, window.devicePixelRatio || 1),
      );
      if (size < 1) return;
      if (el.width !== size) el.width = el.height = size;
      ctx.setTransform(size / 288, 0, 0, size / 288, size / 2, size / 2);
      ctx.clearRect(-144, -144, 288, 288);
      draw[name](ctx, t);
    }
    function frame(now) {
      if (now - last >= 40) {
        t += Math.min(50, now - last) * 0.001;
        last = now;
        paint();
      }
      id = requestAnimationFrame(frame);
    }
    function sync() {
      cancelAnimationFrame(id);
      paint();
      if (!document.hidden && visible && !motion.matches)
        id = requestAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    const resize = new ResizeObserver(paint);
    resize.observe(el);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    sync();
    return () => {
      resize.disconnect();
      observer.disconnect();
      cancelAnimationFrame(id);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [name]);
  return (
    <canvas key={name} className="sculpture" aria-label={name} ref={ref} />
  );
}
export function LogoLab() {
  const [name, setName] = useState(
    () =>
      options.find((n) => location.hash === "#" + n.toLowerCase()) ||
      options[0],
  );
  useEffect(() => {
    const link = document.querySelector("link[rel=icon]");
    const old = link.href;
    link.href = "data:image/svg+xml," + encodeURIComponent(small(name, true));
    const marks = [...document.querySelectorAll(".brand-mark")];
    const previous = marks.map((m) => m.innerHTML);
    marks.forEach((m) => {
      m.setAttribute("viewBox", "0 0 32 32");
      m.innerHTML = icon(name);
    });
    return () => {
      link.href = old;
      marks.forEach((m, i) => {
        m.setAttribute("viewBox", "0 0 32 32");
        m.innerHTML = previous[i];
      });
    };
  }, [name]);
  return (
    <div className="lab">
      <Artwork name={name} />
      <div className="variants" aria-label="Logo preview">
        {options.map((n) => (
          <button
            key={n}
            aria-pressed={name === n}
            onClick={() => {
              setName(n);
              history.replaceState(null, "", "#" + n.toLowerCase());
            }}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
