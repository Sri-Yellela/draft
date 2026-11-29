// ⭐ 47q · D204 — the AtlasCourse board's twelve section drawings (scripts/sketches47l/course.mjs glyph()), ported: one small
// isometric picture per section (96 × 72), Region III's hatch on the right faces. Fills are classes (plate/coursePlate.css),
// never colours. Section n → its picture; an unknown n draws nothing.
const C30 = Math.cos(Math.PI / 6), SC = 15, OX = 46, OY = 26;
const P = (x, y, z) => [OX + (x - y) * C30 * SC, OY + (x + y) * 0.5 * SC - z * SC];
const pt = (a) => a.map((v) => v.toFixed(1)).join(" ");

function GlyphBox({ x, y, z, w = 0.9, d = 0.9, h = 1, top = "cg-top", left = "cg-top", right = "cg-hatch", sw = 1.3, dash = false, hot = false }) {
  const A = P(x, y, z + h), B = P(x + w, y, z + h), Cc = P(x + w, y + d, z + h), D = P(x, y + d, z + h);
  const E = P(x + w, y + d, z), F = P(x, y + d, z), G = P(x + w, y, z);
  const cls = `cg-edge${dash ? " cg-edge--dash" : ""}${hot ? " cg-edge--hot" : ""}`;
  return (
    <g className={cls} strokeWidth={sw}>
      <polygon className={left} points={`${pt(D)} ${pt(Cc)} ${pt(E)} ${pt(F)}`}/>
      <polygon className={right} points={`${pt(B)} ${pt(Cc)} ${pt(E)} ${pt(G)}`}/>
      <polygon className={top} points={`${pt(A)} ${pt(B)} ${pt(Cc)} ${pt(D)}`}/>
    </g>
  );
}
const GlyphLine = ({ a, b, dash = false, hot = false }) => <path className={`cg-line${dash ? " cg-line--dash" : ""}${hot ? " cg-line--hot" : ""}`} d={`M${pt(P(...a))} L${pt(P(...b))}`}/>;
const b = (x, y, z, h = 1, o = {}) => <GlyphBox x={x} y={y} z={z} h={h} {...o}/>;

const PARTS = {
  1: () => [b(0, 0, 0, 0.4), b(1, 0, 0, 0.9), b(2, 0, 0, 1.6)],
  2: () => [0, 1, 2, 3].map((i) => b(i * 0.95 - 0.6, 0.4, 0, 0.6)),
  3: () => [<GlyphLine key="l1" a={[0.45, 0.85, 0.5]} b={[1.5, 0.85, 0.5]}/>, <GlyphLine key="l2" a={[1.95, 0.85, 0.5]} b={[2.9, 0.85, 0.5]}/>, b(-0.5, 0.4, 0, 0.7), b(1.0, 0.4, 0, 0.7), b(2.5, 0.4, 0, 0.7)],
  4: () => [b(0.8, 0.4, 0, 0.55), b(0.8, 0.4, 0.6, 0.55), b(0.8, 0.4, 1.2, 0.55, { top: "cg-tint" })],
  5: () => [...[0, 1, 2, 3].map((i) => <GlyphBox key={`t${i}`} x={i * 0.95 - 0.6} y={0.4} z={0} h={0.18} right="cg-paper" left="cg-warm" sw={1.2}/>),
    b(0.4, 0.45, 0.18, 0.7), <GlyphBox key="hot" x={0.4} y={0.45} z={1.5} w={0.8} d={0.8} h={0.6} sw={1.6} hot/>],
  6: () => [<GlyphLine key="l1" a={[1.2, 0.4, 1.6]} b={[0.2, 1.4, 0.6]}/>, <GlyphLine key="l2" a={[1.2, 0.4, 1.6]} b={[2.2, -0.6, 0.6]}/>, b(0.8, 0, 1.2, 0.6), b(-0.2, 1, 0, 0.6), b(1.8, -1, 0, 0.6)],
  7: () => [b(0, 0.4, 0, 0.6), b(1.0, 0.4, 0, 0.6), b(2.0, 0.4, 0, 0.6), b(0.5, 0.4, 0.65, 0.6), b(1.5, 0.4, 0.65, 0.6), b(1.0, 0.4, 1.3, 0.6, { top: "cg-tint" })],
  8: () => [<GlyphLine key="a" a={[0.4, 0.4, 0.3]} b={[2.4, -0.6, 0.3]}/>, <GlyphLine key="b" a={[0.4, 0.4, 0.3]} b={[1.4, 1.6, 0.3]}/>, <GlyphLine key="c" a={[2.4, -0.6, 0.3]} b={[1.4, 1.6, 0.3]}/>,
    <GlyphLine key="d" a={[1.4, 1.6, 0.3]} b={[3.0, 1.0, 0.3]}/>, b(0, 0, 0, 0.6), b(2, -1, 0, 0.6), b(1, 1.2, 0, 0.6), b(2.6, 0.6, 0, 0.6)],
  9: () => [0.3, 0.6, 0.9, 1.2].map((h, i) => b(i * 0.95 - 0.6, 0.4, 0, h)),
  10: () => [b(-0.6, 0.4, 0, 0.5, { dash: true, right: "cg-top" }), b(0.35, 0.4, 0, 1.4, { top: "cg-tint" }), b(1.3, 0.4, 0, 0.8, { dash: true, right: "cg-top" }), b(2.25, 0.4, 0, 0.6, { dash: true, right: "cg-top" })],
  11: () => [<GlyphLine key="a" a={[0, 0.85, 0.2]} b={[1.2, 0.85, 1.0]}/>, <GlyphLine key="b" a={[1.2, 0.85, 1.0]} b={[2.4, 0.85, 0.2]} dash hot/>, <GlyphLine key="c" a={[1.2, 0.85, 1.0]} b={[2.4, -0.4, 1.0]}/>,
    b(-0.4, 0.4, 0, 0.4), b(0.8, 0.4, 0, 1.0), b(2.0, 0.4, 0, 0.4, { dash: true, right: "cg-top" }), b(2.0, -0.85, 0, 1.0)],
  12: () => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <GlyphBox key={`${r}${c}`} x={c * 0.95 - 0.6} y={r * 0.95 - 0.6} z={0} h={r + c < 3 ? 0.45 : 0.15}
    right={r + c < 3 ? "cg-hatch" : "cg-paper"} left={r + c < 3 ? "cg-top" : "cg-warm"} top={r + c === 2 ? "cg-tint" : "cg-top"} sw={1.2}/>)),
};

export default function CourseGlyph({ n }) {
  const parts = PARTS[n]?.() || [];
  return (
    <svg aria-hidden="true" viewBox="0 0 96 72" width="96" height="72" className="cg">
      <defs><pattern id="cg-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" className="cg-hatch-ground"/><path d="M0 0 L0 6" className="cg-hatch-line"/></pattern></defs>
      {parts.map((p, i) => <g key={i}>{p}</g>)}
    </svg>
  );
}
