import type { ScienceChapter } from "@/data/science1-data";

/**
 * Exports a bundled, dyslexia-friendly Revision Sheet (LMR + Formula Sheet + Board PYQs)
 * as a printable PDF (via browser Print-to-PDF) with automatic HTML fallback download.
 */
export function downloadBundledRevisionPdf(chapter: ScienceChapter) {
  if (typeof window === "undefined") return;

  const lmrHtml = chapter.lmrNotes
    .map((n, i) => `<li><strong>Point ${i + 1}:</strong> ${n}</li>`)
    .join("");

  const formulasHtml = chapter.formulas
    .map(
      (f) => `
      <tr>
        <td><strong>${f.name}</strong></td>
        <td style="font-family: monospace; font-weight: 700;">${f.formula}</td>
        <td>${f.siUnit}</td>
        <td>${f.symbols}</td>
      </tr>`
    )
    .join("");

  const pyqsHtml = chapter.pyqs
    .map(
      (p, i) => `
      <div class="pyq">
        <div class="meta">Q${i + 1} · ${p.examYear} · ${p.marks} Marks · ${p.questionType}</div>
        <p class="q">${p.question}</p>
        <ul>
          ${p.structuredAnswer
            .map((a) => `<li>${a.point} <em>(${a.markAllocation})</em></li>`)
            .join("")}
        </ul>
      </div>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${chapter.title} — Bundled Revision Pack (LMR + Formulas + PYQs)</title>
  <style>
    body { font-family: "Lexend", Arial, sans-serif; background: #FAF6F0; color: #1F1B18; padding: 32px; line-height: 1.7; max-width: 860px; margin: 0 auto; }
    h1 { font-size: 24px; margin-bottom: 4px; }
    h2 { font-size: 16px; margin-top: 28px; border-bottom: 2px solid #FF8C69; padding-bottom: 4px; color: #9A3412; }
    .sub { color: #5A5248; font-size: 13px; margin-bottom: 20px; }
    ul { padding-left: 20px; }
    li { margin-bottom: 6px; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; background: #fff; }
    th, td { border: 1px solid #E5D7C6; padding: 8px 10px; font-size: 13px; text-align: left; }
    th { background: #EFE4D4; }
    .pyq { background: #fff; border: 1px solid #E5D7C6; border-radius: 10px; padding: 12px 14px; margin-top: 10px; }
    .meta { font-size: 11px; font-weight: 700; color: #2F6B4F; text-transform: uppercase; }
    .q { font-weight: 700; margin: 4px 0 8px; }
    @media print { body { background: #fff; padding: 12px; } }
  </style>
</head>
<body>
  <h1>Chapter ${chapter.number}: ${chapter.title}</h1>
  <div class="sub">10th SSC Bundled Revision Pack · Last-Minute Revision (LMR), Formula Sheet &amp; Board PYQs</div>

  <h2>1. Last-Minute Revision (LMR) Notes</h2>
  <ul>${lmrHtml || "<li>Review core concepts and solved examples.</li>"}</ul>

  <h2>2. Formula &amp; Key Rules Sheet</h2>
  <table>
    <thead><tr><th>Name</th><th>Formula</th><th>SI Unit</th><th>Symbols</th></tr></thead>
    <tbody>${formulasHtml || "<tr><td colspan='4'>No formulas listed.</td></tr>"}</tbody>
  </table>

  <h2>3. SSC Board Previous Year Questions (PYQs)</h2>
  ${pyqsHtml || "<p>No PYQs listed for this chapter.</p>"}
</body>
</html>`;

  const win = window.open("", "_blank", "width=900,height=720");
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    window.setTimeout(() => {
      win.print();
    }, 300);
    return;
  }

  // Fallback direct file download if pop-up is blocked
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${chapter.id}-revision-pack.html`;
  a.click();
  URL.revokeObjectURL(url);
}
