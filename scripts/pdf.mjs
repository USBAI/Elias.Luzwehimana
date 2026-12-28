/* Save a version's CV and cover letter as PDF, with the Chrome that is installed on this Mac.
   node scripts/pdf.mjs <id|general> [output folder] [site address] */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [id, folder = `out/${id}`, site = "http://localhost:3000"] = process.argv.slice(2);
if (!/^(general|[a-hjkmnp-z2-9]{8})$/.test(id ?? "")) { console.error("Give a version id, or \"general\"."); process.exit(1); }
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
mkdirSync(folder, { recursive: true });
for (const [doc, name] of [["cv", "CV"], ["cover-letter", "Cover-Letter"]]) {
  const res = await fetch(`${site}/${id}/${doc}`), html = await res.text();
  if (!res.ok || !html.includes('class="paper')) { console.error(`${site}/${id}/${doc} is not open. Is the version marked ready?`); process.exit(1); }
  const out = resolve(folder, `Elias-Luzwehimana-${name}.pdf`), profile = mkdtempSync(join(tmpdir(), "pdf-"));
  try { execFileSync(chrome, ["--headless=new", "--no-first-run", `--user-data-dir=${profile}`, "--no-pdf-header-footer", "--virtual-time-budget=4000", `--print-to-pdf=${out}`, `${site}/${id}/${doc}`], { stdio: "ignore", timeout: 60000 }); }
  finally { rmSync(profile, { recursive: true, force: true }); }
  console.log(out);
}
