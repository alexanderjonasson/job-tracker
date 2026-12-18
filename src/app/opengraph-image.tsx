import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The picture shown when a link to Job Tracker is shared: a few rows from
// the demo list, with stage tracks and a follow-up reminder.
export const alt = "Job Tracker: a list of job applications with their stages, one marked 18 days without an answer.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const [regular, bold] = await Promise.all([
  readFile(join(process.cwd(), "assets/fonts/IBMPlexSans-400-latin.woff")),
  readFile(join(process.cwd(), "assets/fonts/IBMPlexSans-700-latin.woff")),
]);

// The light theme colours from globals.css; the image can't read CSS variables
const paper = "#f2f5f8";
const ink = "#18212d";
const muted = "#526073";
const rule = "#dbe2ea";
const ruleStrong = "#b8c3d0";
const accent = "#1f5e4b";
const colours = { applied: "#5f6d82", interview: "#9a6512", offer: "#1f5e4b" };
const waiting = "#8a5a0b";

const rows = [
  { company: "Kestrel Games", role: "Web Developer", stage: "Interview", reached: 2, colour: colours.interview },
  { company: "Fjord Logistics", role: "React Developer", stage: "Applied", reached: 1, colour: colours.applied, wait: 18 },
  { company: "Lumen Health", role: "Junior Full-stack Developer", stage: "Applied", reached: 1, colour: colours.applied },
  { company: "Granite Software", role: "Next.js Developer", stage: "Offer", reached: 3, colour: colours.offer },
];

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: paper, color: ink, fontFamily: "IBM Plex Sans", padding: "0 72px", alignItems: "center", gap: 64 }}>
      <div style={{ display: "flex", flexDirection: "column", width: 420 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 700 }}>
          <svg width="56" height="24" viewBox="0 0 28 12">
            <circle cx="3" cy="6" r="3" fill={accent} />
            <circle cx="14" cy="6" r="3" fill={accent} />
            <circle cx="25" cy="6" r="2.25" fill="none" stroke={accent} strokeWidth="1.5" />
          </svg>
          Job Tracker
        </div>
        <div style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.08, marginTop: 28, letterSpacing: -1 }}>
          Know where every application stands
        </div>
        <div style={{ fontSize: 24, color: muted, marginTop: 22, lineHeight: 1.35 }}>
          And which ones need a follow-up. Live demo with example data.
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "#fff", border: `1px solid ${rule}`, borderRadius: 14, padding: "12px 32px" }}>
        {rows.map((row, i) => (
          <div key={row.company} style={{ display: "flex", alignItems: "center", height: 104, borderTop: i ? `1px solid ${rule}` : "none" }}>
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <span style={{ fontSize: 26, fontWeight: 700 }}>{row.company}</span>
              <span style={{ fontSize: 20, color: muted, marginTop: 2 }}>{row.role}</span>
              {row.wait && <span style={{ fontSize: 18, fontWeight: 700, color: waiting, marginTop: 4 }}>{row.wait} days, no answer</span>}
            </div>
            {/* The stage track from the app: filled dots for stages reached */}
            <div style={{ display: "flex", flexDirection: "column", width: 140 }}>
              <div style={{ display: "flex", alignItems: "center" }}>
                {[1, 2, 3].map((n) => (
                  <div key={n} style={{ display: "flex", alignItems: "center" }}>
                    {n > 1 && <div style={{ width: 22, height: 2, background: n <= row.reached ? row.colour : rule }} />}
                    <div style={{ width: 14, height: 14, borderRadius: 7, background: n <= row.reached ? row.colour : "#fff", border: `2px solid ${n <= row.reached ? row.colour : ruleStrong}` }} />
                  </div>
                ))}
              </div>
              <span style={{ fontSize: 20, color: row.colour, marginTop: 6 }}>{row.stage}</span>
            </div>
          </div>
        ))}
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "IBM Plex Sans", data: regular, style: "normal", weight: 400 },
        { name: "IBM Plex Sans", data: bold, style: "normal", weight: 700 },
      ],
    },
  );
}
