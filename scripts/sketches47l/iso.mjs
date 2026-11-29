// 47p · isometric plate drawing helpers for the course boards (lesson.mjs, course.mjs): ink lines, the region's hatch.
export const C30 = Math.cos(Math.PI / 6);
/** A projector: grid (x, y, z) → screen, `s` px per unit, origin (ox, oy). */
export function iso(s, ox, oy) {
  const P = (x, y, z) => [ox + (x - y) * C30 * s, oy + (x + y) * 0.5 * s - z * s];
  const pt = (a) => a.map((v) => v.toFixed(1)).join(" ");
  function box(x, y, z, w, d, h, { top = "#FFFFFF", left = "#FFFFFF", right = "url(#hatch)", stroke = "#1B1B1B", sw = 1.6, label = "", fs = 13, dash = false } = {}) {
    const A = P(x, y, z + h), B = P(x + w, y, z + h), Cc = P(x + w, y + d, z + h), D = P(x, y + d, z + h);
    const E = P(x + w, y + d, z), F = P(x, y + d, z), G = P(x + w, y, z);
    const da = dash ? ' stroke-dasharray="5 4"' : "";
    const lab = label ? `<text x="${((A[0] + Cc[0]) / 2).toFixed(1)}" y="${((A[1] + Cc[1]) / 2 + fs * 0.38).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="${fs}" font-weight="700" fill="#1B1B1B">${label}</text>` : "";
    return `<g><polygon points="${pt(D)} ${pt(Cc)} ${pt(E)} ${pt(F)}" fill="${left}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${da}></polygon>
<polygon points="${pt(B)} ${pt(Cc)} ${pt(E)} ${pt(G)}" fill="${right}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${da}></polygon>
<polygon points="${pt(A)} ${pt(B)} ${pt(Cc)} ${pt(D)}" fill="${top}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${da}></polygon>${lab}</g>`;
  }
  const line = (a, b, { stroke = "#1B1B1B", sw = 1.6, dash = "" } = {}) => `<path d="M${pt(P(...a))} L${pt(P(...b))}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ""} fill="none"></path>`;
  return { P, pt, box, line };
}
/** The hatch pattern (white with the region's diagonal lines), id `id`. */
export const hatch = (id, color, w = 2.4) => `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#FFFFFF"></rect><path d="M0 0 L0 6" stroke="${color}" stroke-width="${w}"></path></pattern>`;
