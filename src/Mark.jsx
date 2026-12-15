import { useId } from "react";
import { liquidPath, dropletPath } from "./symbol";
export function BrandMark({ size = 28 }) {
  const id = useId();
  return (
    <svg
      className="brand-mark"
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 32 32"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".85" y2="1">
          <stop stopColor="#8491a8" />
          <stop offset=".32" stopColor="#fff" />
          <stop offset=".57" stopColor="#dae1ee" />
          <stop offset=".79" stopColor="#8794ac" />
          <stop offset="1" stopColor="#f8fcff" />
        </linearGradient>
      </defs>
      <path d={liquidPath} fill={"url(#" + id + ")"} />
      <path d={dropletPath} fill={"url(#" + id + ")"} />
    </svg>
  );
}
