import { hydrateRoot } from "react-dom/client";
import App from "./App";
const root = document.getElementById("app");
hydrateRoot(root, <App route={root.dataset.route} />);

import { liquidPath, dropletPath } from "./symbol";
function animateTab() {
  const link = document.querySelector("link[rel=icon]");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (!link || motion.matches || document.hidden || !window.Path2D) return;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const original = link.href,
    shape = new Path2D(liquidPath + dropletPath);
  let start = performance.now(),
    last = -100;
  function tick(now) {
    const t = Math.min(1, (now - start) / 1450);
    if (t >= 1 || motion.matches || document.hidden) {
      link.href = original;
      return;
    }
    if (now - last > 80) {
      last = now;
      ctx.setTransform(2, 0, 0, 2, 32, 32);
      ctx.clearRect(-16, -16, 32, 32);
      ctx.rotate((-72 * (1 - t) ** 3 * Math.PI) / 180);

      ctx.fillStyle = dark.matches ? "#f2f5fa" : "#101114";
      ctx.strokeStyle = dark.matches ? "#101114" : "#f2f5fa";
      ctx.lineWidth = 0.75;
      ctx.translate(-16, -16);
      ctx.stroke(shape);
      ctx.fill(shape);
      link.href = canvas.toDataURL();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
if (!root.dataset.route && !new URLSearchParams(location.search).has("logos"))
  animateTab();
