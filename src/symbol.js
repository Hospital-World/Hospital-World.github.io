export const mark =
  "M5 7Q16 -5 27 7Q16 4 5 7M3 11Q16 5 29 11L30 16Q16 9 2 16ZM2 19Q16 12 30 19L28 24Q16 17 4 24ZM6 26Q16 21 26 26Q16 34 6 26";

const tau = Math.PI * 2;
// Normalized 3D clover curve, two turns around its centre.
export function point(t, p = 0) {
  const r = 75 + 33 * Math.cos(3 * t),
    a = t * 2;
  const x = Math.sin(a) * r,
    y = -Math.cos(a) * r,
    z = 32 * Math.sin(3 * t);
  const tilt = 0.28 * Math.sin(p);
  return [
    x * Math.cos(tilt) + z * Math.sin(tilt),
    y + 8,
    z * Math.cos(tilt) - x * Math.sin(tilt),
  ];
}
const points = Array.from({ length: 150 }, (_, i) =>
  point((i * tau) / 150)
    .slice(0, 2)
    .map((n) => (16 + n * 0.125).toFixed(2))
    .join(" "),
);
export const knotPath = "M" + points.join("L") + "Z";
export const liquidPath =
  "M4 20C8 16 12 17 12 12C12 9 9 6 13 2.8C18 -1 23 4 19 8C17 10 14 10 15 13C16 16 20 11 25 12C33 13 31 24 24 22C20 21 18 17 15 20C13 22 15 26 11 29C4 34 -2 26 4 20Z";
export const dropletPath =
  "M24.2 5.2C25.7 3.7 28.7 2.1 28.8 3.7C29 6.3 27.6 9.2 25.3 9.1C23 9 22.7 6.8 24.2 5.2Z";
