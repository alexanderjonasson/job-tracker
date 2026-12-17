import { ImageResponse } from "next/og";

// The home screen icon: the same dots and tile as icon.svg, as a PNG
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#1f5e4b" }}>
      <svg width="180" height="180" viewBox="0 0 32 32">
        <circle cx="7" cy="16" r="3.5" fill="#fff" />
        <circle cx="16" cy="16" r="3.5" fill="#fff" />
        <circle cx="25" cy="16" r="2.75" fill="none" stroke="#fff" strokeWidth="1.75" />
      </svg>
    </div>,
    size,
  );
}
