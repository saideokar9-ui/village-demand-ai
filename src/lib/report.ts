import type { GrainForecast, LandPlan } from "@/lib/forecast";
import { formatINR } from "@/lib/forecast";
import type { Translate } from "@/lib/i18n";

/**
 * Builds a print-ready, brand-styled report and hands it to the browser's
 * PDF writer. Rendering as HTML (instead of drawing into a canvas PDF) keeps
 * every Indic script — Devanagari, Tamil, Telugu, Kannada, Malayalam —
 * perfectly shaped, which a bundled PDF core font cannot do.
 */
export type ReportInput = {
  forecast: GrainForecast;
  actions: string[];
  landPlan?: LandPlan | null;
  t: Translate;
  lang: string;
};

const esc = (v: unknown) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export function downloadForecastReport({ forecast, actions, landPlan, t, lang }: ReportInput) {
  const g = forecast.grain;
  const today = new Date().toLocaleDateString(lang === "en" ? "en-IN" : undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const summaryRows: [string, string][] = [
    [t("res.nextWeek"), `${forecast.nextWeek} ${g.unit}`],
    [t("res.horizon"), `${forecast.horizonTotal} ${g.unit}`],
    [t("res.revenue"), formatINR(forecast.revenueForecast)],
    [t("res.confidence"), `${forecast.confidencePct}%`],
    [t("res.trend"), `${forecast.growthPct > 0 ? "+" : ""}${forecast.growthPct.toFixed(1)}%`],
    [t("res.stock"), `${g.stock} ${g.unit}`],
    [t("res.capacity"), `${g.capacity_per_week} ${g.unit}`],
    [t("res.price"), `₹${g.price_per_unit}/${g.unit}`],
    [t("res.peakShort"), t(`month.${forecast.peakMonthIndex}`)],
  ];

  const weekRows = forecast.points
    .map(
      (p, i) => `<tr class="${i % 2 ? "alt" : ""}">
        <td>${esc(p.label)}</td>
        <td class="num">${p.actual ?? "—"}</td>
        <td class="num strong">${p.predicted}</td>
        <td class="num muted">${p.low}</td>
        <td class="num muted">${p.high}</td>
      </tr>`,
    )
    .join("");

  const landSection = landPlan
    ? `<section class="block">
        <h2>${esc(t("report.section.land"))}</h2>
        <table class="grid">
          <tbody>
            <tr><th>${esc(t("land.acres"))}</th><td class="num">${landPlan.acres.toFixed(2)}</td>
                <th>${esc(t("land.seed"))}</th><td class="num">${landPlan.seedKg.toFixed(1)} kg</td></tr>
            <tr class="alt"><th>${esc(t("land.expected"))}</th><td class="num">${landPlan.expectedYield.toFixed(1)}</td>
                <th>${esc(t("land.range"))}</th><td class="num">${landPlan.lowYield.toFixed(1)} – ${landPlan.highYield.toFixed(1)}</td></tr>
            <tr><th>${esc(t("land.cost"))}</th><td class="num">${formatINR(landPlan.inputCost)}</td>
                <th>${esc(t("land.gross"))}</th><td class="num">${formatINR(landPlan.grossRevenue)}</td></tr>
            <tr class="alt"><th>${esc(t("land.net"))}</th><td class="num ${landPlan.netProfit >= 0 ? "pos" : "neg"}">${formatINR(landPlan.netProfit)}</td>
                <th>${esc(t("land.breakEven"))}</th><td class="num">₹${Math.round(landPlan.breakEvenPrice)}</td></tr>
          </tbody>
        </table>
        <ol class="steps">${landPlan.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      </section>`
    : "";

  const html = `<!doctype html>
<html lang="${esc(lang)}">
<head>
<meta charset="utf-8" />
<title>RuralAI · ${esc(g.name)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700&family=Noto+Sans:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&family=Noto+Sans+Tamil:wght@400;600;700&family=Noto+Sans+Telugu:wght@400;600;700&family=Noto+Sans+Kannada:wght@400;600;700&family=Noto+Sans+Malayalam:wght@400;600;700&display=swap" rel="stylesheet" />
<style>
  @page { size: A4; margin: 14mm 12mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0; color: #10241a;
    font-family: "Noto Sans", "Noto Sans Devanagari", "Noto Sans Tamil", "Noto Sans Telugu",
                 "Noto Sans Kannada", "Noto Sans Malayalam", system-ui, sans-serif;
    font-size: 11.5px; line-height: 1.55; background: #fff;
  }
  h1, h2, .brand { font-family: "Sora", "Noto Sans", sans-serif; }
  .cover {
    background: linear-gradient(120deg, #0b3d2c 0%, #12704b 55%, #1c9c63 100%);
    color: #f4fbf6; border-radius: 18px; padding: 26px 28px; position: relative; overflow: hidden;
  }
  .cover::after {
    content: ""; position: absolute; right: -60px; top: -60px; width: 220px; height: 220px;
    background: radial-gradient(circle, rgba(255,213,128,.55), transparent 68%);
  }
  .brand { display: flex; align-items: center; gap: 9px; font-weight: 700; letter-spacing: .12em;
           text-transform: uppercase; font-size: 10.5px; color: #cdebd9; }
  .dot { width: 12px; height: 12px; border-radius: 50%; background: linear-gradient(135deg,#ffd580,#4ade80); }
  h1 { margin: 12px 0 2px; font-size: 27px; }
  .sub { color: #d6efe1; font-size: 12px; }
  .chips { margin-top: 14px; display: flex; flex-wrap: wrap; gap: 7px; }
  .chip { background: rgba(255,255,255,.14); border: 1px solid rgba(255,255,255,.28);
          border-radius: 999px; padding: 4px 11px; font-size: 10.5px; }
  .cards { display: flex; gap: 10px; margin: 16px 0 4px; }
  .card { flex: 1; border: 1px solid #d9e7df; border-radius: 12px; padding: 11px 13px; background: #f7fbf8; }
  .card .k { font-size: 9.5px; text-transform: uppercase; letter-spacing: .09em; color: #5c7a6b; }
  .card .v { font-family: "Sora", sans-serif; font-size: 17px; font-weight: 700; color: #0b3d2c; }
  .block { margin-top: 20px; break-inside: avoid; }
  h2 { font-size: 14px; margin: 0 0 9px; padding-left: 10px; border-left: 4px solid #12704b; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; }
  thead th { background: #0b3d2c; color: #eaf7ef; text-align: left; padding: 7px 9px; font-weight: 600; }
  td, tbody th { padding: 6px 9px; border-bottom: 1px solid #e4eee8; }
  tbody th { text-align: left; font-weight: 600; color: #35544a; width: 24%; }
  tr.alt td, tr.alt th { background: #f5faf7; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .strong { font-weight: 700; color: #0b3d2c; }
  .muted { color: #6c8579; }
  .pos { color: #12704b; font-weight: 700; }
  .neg { color: #b4321f; font-weight: 700; }
  ol.steps, ul.acts { margin: 10px 0 0; padding-left: 18px; }
  ol.steps li, ul.acts li { margin-bottom: 5px; }
  .risk { display: inline-block; border-radius: 999px; padding: 3px 12px; font-weight: 700; font-size: 10.5px; }
  .risk.shortage { background: #fdeadf; color: #b4321f; }
  .risk.overstock { background: #fff4d6; color: #8a5a00; }
  .risk.balanced { background: #e2f5ea; color: #12704b; }
  footer { margin-top: 24px; border-top: 1px solid #d9e7df; padding-top: 9px;
           display: flex; justify-content: space-between; color: #6c8579; font-size: 9.5px; }
</style>
</head>
<body>
  <div class="cover">
    <div class="brand"><span class="dot"></span> RuralAI</div>
    <h1>${esc(g.name)} · ${esc(g.local_name)}</h1>
    <div class="sub">${esc(t("report.title"))} — ${esc(t("report.generated", { date: today }))}</div>
    <div class="chips">
      <span class="chip">${esc(g.category)}</span>
      <span class="chip">${esc(g.region)}</span>
      <span class="chip">${esc(t("res.peak", { month: t(`month.${forecast.peakMonthIndex}`) }))}</span>
      <span class="chip">${esc(t("res.confidence"))}: ${forecast.confidencePct}%</span>
    </div>
  </div>

  <div class="cards">
    <div class="card"><div class="k">${esc(t("res.nextWeek"))}</div><div class="v">${forecast.nextWeek} ${esc(g.unit)}</div></div>
    <div class="card"><div class="k">${esc(t("res.horizon"))}</div><div class="v">${forecast.horizonTotal}</div></div>
    <div class="card"><div class="k">${esc(t("res.revenue"))}</div><div class="v">${formatINR(forecast.revenueForecast)}</div></div>
    <div class="card"><div class="k">${esc(t("res.status"))}</div><div class="v"><span class="risk ${esc(forecast.risk)}">${esc(t(`risk.${forecast.risk}`))}</span></div></div>
  </div>

  <section class="block">
    <h2>${esc(t("report.section.summary"))}</h2>
    <table class="grid"><tbody>
      ${summaryRows
        .map(
          ([k, v], i) =>
            `<tr class="${i % 2 ? "alt" : ""}"><th>${esc(k)}</th><td class="num strong">${esc(v)}</td></tr>`,
        )
        .join("")}
    </tbody></table>
  </section>

  <section class="block">
    <h2>${esc(t("report.section.weekly"))}</h2>
    <table>
      <thead><tr>
        <th>${esc(t("report.col.week"))}</th>
        <th class="num">${esc(t("chart.actual"))}</th>
        <th class="num">${esc(t("report.col.demand"))}</th>
        <th class="num">${esc(t("report.col.low"))}</th>
        <th class="num">${esc(t("report.col.high"))}</th>
      </tr></thead>
      <tbody>${weekRows}</tbody>
    </table>
  </section>

  <section class="block">
    <h2>${esc(t("report.section.plan"))}</h2>
    <ul class="acts">${actions.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
  </section>

  ${landSection}

  <footer>
    <span>${esc(t("report.footer"))}</span>
    <span>${esc(t("contact.helpline"))}: +91 94208 18269</span>
  </footer>
  <script>
    window.addEventListener("load", function () {
      setTimeout(function () { window.print(); }, 350);
    });
  </script>
</body>
</html>`;

  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;";
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (!doc) return;
  doc.open();
  doc.write(html);
  doc.close();
  window.setTimeout(() => frame.remove(), 60_000);
}
