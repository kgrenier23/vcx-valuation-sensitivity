import { useState } from "react";

const SHARES = 28.3;

const NAV_SCENARIOS = [
  { key: "listing", label: "At Listing", total: 700, desc: "Per Ben Miller. Anthropic $380B, Databricks $134B, OpenAI ~$300B, SpaceX ~$800B." },
  { key: "openai", label: "+ OpenAI $840B", total: 825, desc: "OpenAI $110B round (Feb 27) marked in. Adds ~$125M." },
  { key: "full", label: "Fully Marked", total: 861, desc: "All Q1 2026 rounds: OpenAI $840B, SpaceX $1.25T, Anduril $60B." },
];
NAV_SCENARIOS.forEach(s => { s.perShare = s.total / SHARES; });

const COMPANIES = [
  { name: "Anthropic", wt: 20.7, marks: [380, 380, 380], sector: "AI", note: "Series G $380B — confirmed pre-listing" },
  { name: "Databricks", wt: 17.7, marks: [134, 134, 134], sector: "Data Infra", note: "Series L $134B — high confidence" },
  { name: "OpenAI", wt: 9.9, marks: [300, 840, 840], sector: "AI", note: "~$300B at listing → $840B (Feb 27 round)" },
  { name: "Anduril", wt: 6.9, marks: [45, 45, 60], sector: "Defense", note: "~$45B blended → $60B (round in progress)" },
  { name: "Ramp", wt: 5.1, marks: [32, 32, 32], sector: "Fintech", note: "Series E-3 $32B — high confidence" },
  { name: "SpaceX", wt: 5.0, marks: [800, 800, 1250], sector: "Aerospace", note: "~$800B at listing → $1.25T (xAI merger)" },
  { name: "Epic Games", wt: 3.5, marks: [22.5, 22.5, 22.5], sector: "Gaming", note: "At cost — no new round" },
  { name: "Flock Safety", wt: 3.0, marks: [7.5, 7.5, 7.5], sector: "Security", note: "At cost — new shares purchased" },
  { name: "dbt Labs", wt: 2.8, marks: [4.2, 4.2, 4.2], sector: "Data Infra", note: "At cost since 2023 — Fivetran pending" },
  { name: "Vanta", wt: 1.9, marks: [4.15, 4.15, 4.15], sector: "Security", note: "Series D $4.15B — high confidence" },
];

const ANTHRO_WT = 20.7;
const ADJ_2X = (2 - 1) * ANTHRO_WT + 100; // 120.7
const ADJ_3X = (3 - 1) * ANTHRO_WT + 100; // 141.4

const formatVal = (v) => {
  if (v >= 1000) return `$${(v / 1000).toFixed(2)}T`;
  if (v >= 100) return `$${v.toFixed(0)}B`;
  if (v >= 10) return `$${v.toFixed(1)}B`;
  if (v >= 1) return `$${v.toFixed(1)}B`;
  return `$${(v * 1000).toFixed(0)}M`;
};

const th = { padding: "7px 5px", textAlign: "left", color: "#888", fontWeight: 500, fontSize: 8, textTransform: "uppercase", letterSpacing: "0.7px" };

export default function VCX() {
  const [price, setPrice] = useState(173);
  const [navIdx, setNavIdx] = useState(0); // default: At Listing
  const [showOW, setShowOW] = useState(true);
  const [tab, setTab] = useState("sensitivity");

  const nav = NAV_SCENARIOS[navIdx];
  const navPS = nav.perShare;
  const premium = price / navPS;
  const mktCap = price * SHARES;
  const totalPremium = mktCap - nav.total;

  const getMark = (c) => c.marks[navIdx];

  const uniformImplied = (c) => getMark(c) * premium;

  const owImplied = (c, mult, adjTotal) => {
    const mark = getMark(c);
    if (totalPremium <= 0) return mark;
    const navPos = (c.wt / 100) * nav.total;
    const adjWt = c.name === "Anthropic" ? c.wt * mult : c.wt;
    const premShare = (adjWt / adjTotal) * totalPremium;
    return mark * ((navPos + premShare) / navPos);
  };

  const SLIDER_MIN = 25;
  const SLIDER_MAX = 500;
  const sliderMarks = [
    { v: 25, l: "$25" }, { v: 100, l: "$100" }, { v: 200, l: "$200" },
    { v: 300, l: "$300" }, { v: 400, l: "$400" }, { v: 500, l: "$500" },
  ];

  // Highlight which mark column matches selected scenario
  const markColColors = [
    navIdx === 0 ? "#ccc" : "#555",
    navIdx === 1 ? "#ccc" : "#555",
    navIdx === 2 ? "#ccc" : "#555",
  ];
  const markColBg = [
    navIdx === 0 ? "#141420" : "transparent",
    navIdx === 1 ? "#141420" : "transparent",
    navIdx === 2 ? "#141420" : "transparent",
  ];

  return (
    <div style={{ fontFamily: "'JetBrains Mono','SF Mono','Fira Code',monospace", background: "#0a0a0f", color: "#e8e6e3", minHeight: "100vh", padding: "20px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{height:6px;width:6px}::-webkit-scrollbar-track{background:#1a1a2e}::-webkit-scrollbar-thumb{background:#333366;border-radius:3px}
        input[type="range"]{-webkit-appearance:none;appearance:none;width:100%;height:6px;border-radius:3px;background:linear-gradient(90deg,#222244,#333366);outline:none}
        input[type="range"]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:#7b68ee;cursor:pointer;border:2px solid #0a0a0f;box-shadow:0 0 8px rgba(123,104,238,0.5)}
        .tb:hover{background:#1a1a30!important}
        .nb{transition:all 0.15s;cursor:pointer;border:none;font-family:inherit;border-radius:6px;font-size:10px;padding:6px 12px}
        .nb:hover{opacity:0.85}
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 4 }}>
          <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 26, fontWeight: 700, color: "#fff" }}>VCX</span>
          <span style={{ fontSize: 11, color: "#666" }}>Implied Valuation Sensitivity</span>
        </div>
        <div style={{ fontSize: 10, color: "#555", marginTop: 4 }}>
          NAV anchored to founder's $700M statement • NPORT reverse-engineered • Feb 15 2026 weights
        </div>
      </div>

      {/* NAV Scenario + toggle */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        {NAV_SCENARIOS.map((s, i) => (
          <button key={s.key} className="nb" onClick={() => setNavIdx(i)} style={{
            background: navIdx === i ? "#1e1e3a" : "#12121f",
            color: navIdx === i ? "#fff" : "#666",
            border: navIdx === i ? "1px solid #4a3d8f" : "1px solid #222244",
          }}>
            <div style={{ fontWeight: 600 }}>{s.label}</div>
            <div style={{ fontSize: 9, opacity: 0.7, marginTop: 2 }}>~${s.perShare.toFixed(2)}/sh • {(price / s.perShare).toFixed(1)}x</div>
          </button>
        ))}
        <div style={{ marginLeft: "auto" }}>
          <label style={{ fontSize: 10, color: "#888", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            <input type="checkbox" checked={showOW} onChange={e => setShowOW(e.target.checked)} style={{ accentColor: "#7b68ee" }} />
            Show Anthropic overweight scenarios
          </label>
        </div>
      </div>

      {/* Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 14 }}>
        {[
          { l: "NAV / Share", v: `$${navPS.toFixed(2)}`, s: nav.label },
          { l: "Total Fund NAV", v: `~$${nav.total}M`, s: `${SHARES}M shares` },
          { l: "VCX Price", v: `$${price}`, s: `${premium.toFixed(1)}x NAV`, a: true },
          { l: "Premium Above NAV", v: totalPremium > 0 ? `+$${(totalPremium / 1000).toFixed(2)}B` : "None", s: `$${(mktCap / 1000).toFixed(1)}B mkt cap` },
        ].map((m, i) => (
          <div key={i} style={{ background: "linear-gradient(135deg,#12121f,#161628)", border: m.a ? "1px solid #4a3d8f" : "1px solid #222244", borderRadius: 8, padding: "10px 12px" }}>
            <div style={{ fontSize: 8, color: "#666", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: 4 }}>{m.l}</div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 16, fontWeight: 600, color: m.a ? "#7b68ee" : "#fff" }}>{m.v}</div>
            <div style={{ fontSize: 8, color: "#555", marginTop: 2 }}>{m.s}</div>
          </div>
        ))}
      </div>

      {/* Slider */}
      <div style={{ background: "#12121f", border: "1px solid #222244", borderRadius: 8, padding: "12px 16px", marginBottom: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <span style={{ fontSize: 9, color: "#888", textTransform: "uppercase", letterSpacing: "1px" }}>VCX Share Price</span>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 18, fontWeight: 600, color: "#7b68ee" }}>${price}</span>
            <span style={{ fontSize: 10, color: "#666" }}>({premium.toFixed(1)}x)</span>
          </div>
        </div>
        <div style={{ position: "relative", paddingBottom: 26 }}>
          <input type="range" min={SLIDER_MIN} max={SLIDER_MAX} step={1} value={price} onChange={e => setPrice(Number(e.target.value))} />
          <div style={{ position: "relative", width: "100%", height: 18, marginTop: 5 }}>
            {sliderMarks.map(m => {
              const pct = ((m.v - SLIDER_MIN) / (SLIDER_MAX - SLIDER_MIN)) * 100;
              return (<div key={m.v} style={{ position: "absolute", left: `${pct}%`, transform: "translateX(-50%)", textAlign: "center" }}>
                <div style={{ width: 1, height: 4, background: "#444", margin: "0 auto 2px" }} />
                <span style={{ fontSize: 8, color: "#555", whiteSpace: "nowrap" }}>{m.l}</span>
              </div>);
            })}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 0, marginBottom: 14, borderBottom: "1px solid #222244" }}>
        {[["sensitivity", "Sensitivity"], ["bars", "Visual"], ["methodology", "Methodology"]].map(([k, l]) => (
          <button key={k} className="tb" onClick={() => setTab(k)} style={{
            background: tab === k ? "#1a1a30" : "transparent", border: "none",
            borderBottom: tab === k ? "2px solid #7b68ee" : "2px solid transparent",
            color: tab === k ? "#e8e6e3" : "#666", padding: "7px 14px", cursor: "pointer",
            fontSize: 10, fontFamily: "inherit", fontWeight: tab === k ? 500 : 400,
          }}>{l}</button>
        ))}
      </div>

      {/* ===== SENSITIVITY TABLE ===== */}
      {tab === "sensitivity" && (
        <div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
              <thead>
                {/* Group header row */}
                <tr>
                  <th colSpan={2} style={{ ...th, borderBottom: "none" }}></th>
                  <th colSpan={3} style={{ ...th, textAlign: "center", borderBottom: "1px solid #222244", color: "#666", fontSize: 7, paddingBottom: 2 }}>
                    NAV-Embedded Marks
                  </th>
                  <th colSpan={showOW ? 3 : 1} style={{ ...th, textAlign: "center", borderBottom: "1px solid #222244", color: "#666", fontSize: 7, paddingBottom: 2, borderLeft: "1px solid #222244" }}>
                    Implied at ${price} ({premium.toFixed(1)}x on selected scenario)
                  </th>
                </tr>
                <tr style={{ borderBottom: "2px solid #333366" }}>
                  <th style={th}>Company</th>
                  <th style={{ ...th, textAlign: "right" }}>Wt</th>
                  {/* Three mark columns */}
                  <th style={{ ...th, textAlign: "right", color: markColColors[0], background: markColBg[0] }}>
                    <div>At Listing</div><div style={{ fontSize: 7, opacity: 0.6 }}>${NAV_SCENARIOS[0].perShare.toFixed(0)}/sh</div>
                  </th>
                  <th style={{ ...th, textAlign: "right", color: markColColors[1], background: markColBg[1] }}>
                    <div>+ OpenAI</div><div style={{ fontSize: 7, opacity: 0.6 }}>${NAV_SCENARIOS[1].perShare.toFixed(0)}/sh</div>
                  </th>
                  <th style={{ ...th, textAlign: "right", color: markColColors[2], background: markColBg[2] }}>
                    <div>Full Mark</div><div style={{ fontSize: 7, opacity: 0.6 }}>${NAV_SCENARIOS[2].perShare.toFixed(0)}/sh</div>
                  </th>
                  {/* Implied columns */}
                  <th style={{ ...th, textAlign: "center", color: "#4a9", background: "#0a1610", borderLeft: "1px solid #222244" }}>
                    <div>Uniform</div><div style={{ fontSize: 7, opacity: 0.7 }}>{premium.toFixed(1)}x all</div>
                  </th>
                  {showOW && (
                    <th style={{ ...th, textAlign: "center", color: "#e8a838", background: "#16120a" }}>
                      <div>Anthropic 2x</div><div style={{ fontSize: 7, opacity: 0.7 }}>Δ</div>
                    </th>
                  )}
                  {showOW && (
                    <th style={{ ...th, textAlign: "center", color: "#e85858", background: "#1a0d0d" }}>
                      <div>Anthropic 3x</div><div style={{ fontSize: 7, opacity: 0.7 }}>Δ</div>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {COMPANIES.map((c, i) => {
                  const mark = getMark(c);
                  const uni = uniformImplied(c);
                  const ow2 = owImplied(c, 2, ADJ_2X);
                  const ow3 = owImplied(c, 3, ADJ_3X);
                  const d2 = ow2 / uni;
                  const d3 = ow3 / uni;
                  const isA = c.name === "Anthropic";
                  const fmtD = (d) => d > 1.005 ? `+${((d - 1) * 100).toFixed(0)}%` : d < 0.995 ? `${((d - 1) * 100).toFixed(0)}%` : "—";
                  // Did the mark change across scenarios?
                  const changed = (idx) => c.marks[idx] !== c.marks[0];
                  return (
                    <tr key={c.name} style={{ borderBottom: "1px solid #1a1a2e", background: i % 2 ? "#0d0d18" : "transparent" }}>
                      <td style={{ padding: "8px 8px" }}>
                        <div style={{ fontWeight: 500, color: isA ? "#7b68ee" : "#e8e6e3", fontSize: 11 }}>{c.name}</div>
                        <div style={{ fontSize: 8, color: "#555" }}>{c.sector}</div>
                      </td>
                      <td style={{ padding: "8px 4px", textAlign: "right", color: "#888", fontSize: 10 }}>{c.wt}%</td>
                      {/* Three mark columns */}
                      {[0, 1, 2].map(idx => (
                        <td key={idx} style={{
                          padding: "8px 4px", textAlign: "right", fontSize: 10,
                          color: navIdx === idx ? (changed(idx) ? "#e8a838" : "#ccc") : "#555",
                          background: markColBg[idx],
                          fontWeight: navIdx === idx ? 500 : 400,
                        }}>
                          {formatVal(c.marks[idx])}
                        </td>
                      ))}
                      {/* Implied columns */}
                      <td style={{ padding: "8px 4px", textAlign: "center", color: "#4a9", fontWeight: 500, background: "#0a1610", borderLeft: "1px solid #1a1a2e" }}>
                        {formatVal(uni)}
                      </td>
                      {showOW && (
                        <td style={{ padding: "8px 4px", textAlign: "center", background: "#16120a" }}>
                          <span style={{ color: isA ? "#e8a838" : "#ccc", fontWeight: isA ? 600 : 400 }}>{formatVal(ow2)}</span>
                          <span style={{ fontSize: 8, color: d2 > 1.005 ? "#e8a838" : d2 < 0.995 ? "#4a9" : "#555", marginLeft: 3 }}>{fmtD(d2)}</span>
                        </td>
                      )}
                      {showOW && (
                        <td style={{ padding: "8px 4px", textAlign: "center", background: "#1a0d0d" }}>
                          <span style={{ color: isA ? "#e85858" : "#ccc", fontWeight: isA ? 600 : 400 }}>{formatVal(ow3)}</span>
                          <span style={{ fontSize: 8, color: d3 > 1.005 ? "#e85858" : d3 < 0.995 ? "#4a9" : "#555", marginLeft: 3 }}>{fmtD(d3)}</span>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr style={{ borderTop: "2px solid #333366" }}>
                  <td colSpan={2} style={{ padding: "8px 8px", fontSize: 8, color: "#666", fontWeight: 600, textTransform: "uppercase" }}>NAV/share →</td>
                  {[0, 1, 2].map(idx => (
                    <td key={idx} style={{
                      padding: "8px 4px", textAlign: "right", fontSize: 10,
                      color: navIdx === idx ? "#ccc" : "#555",
                      background: markColBg[idx], fontWeight: navIdx === idx ? 600 : 400,
                    }}>
                      ${NAV_SCENARIOS[idx].perShare.toFixed(2)}
                    </td>
                  ))}
                  <td style={{ padding: "8px 4px", textAlign: "center", color: "#4a9", fontWeight: 700, fontSize: 12, background: "#0a1610", borderLeft: "1px solid #1a1a2e" }}>
                    {premium.toFixed(1)}x
                  </td>
                  {showOW && <td style={{ padding: "8px 4px", textAlign: "center", color: "#e8a838", fontSize: 8, background: "#16120a" }}>Anthropic: {(ANTHRO_WT * 2 / ADJ_2X * 100).toFixed(0)}% of prem.</td>}
                  {showOW && <td style={{ padding: "8px 4px", textAlign: "center", color: "#e85858", fontSize: 8, background: "#1a0d0d" }}>Anthropic: {(ANTHRO_WT * 3 / ADJ_3X * 100).toFixed(0)}% of prem.</td>}
                </tr>
              </tfoot>
            </table>
          </div>

          <div style={{ fontSize: 9, color: "#666", marginTop: 12, lineHeight: 1.7, background: "#12121f", border: "1px solid #222244", borderRadius: 6, padding: "10px 14px" }}>
            <span style={{ color: "#7b68ee", fontWeight: 600 }}>How to read:</span> The three mark columns show what each company is valued at inside VCX's NAV under each scenario. Select a scenario above — the highlighted column feeds into the implied valuation columns on the right. Marks that change between scenarios are shown in <span style={{ color: "#e8a838" }}>amber</span>.
            {showOW && <><br /><span style={{ color: "#e8a838", fontWeight: 600 }}>Anthropic overweight:</span> Instead of distributing the premium proportionally, Anthropic absorbs 2x or 3x its weight share. At <strong style={{ color: "#e8a838" }}>2x</strong>: {(ANTHRO_WT * 2 / ADJ_2X * 100).toFixed(0)}% of premium, others compressed ~14%. At <strong style={{ color: "#e85858" }}>3x</strong>: {(ANTHRO_WT * 3 / ADJ_3X * 100).toFixed(0)}%, others compressed ~24%.</>}
          </div>
        </div>
      )}

      {/* ===== VISUAL ===== */}
      {tab === "bars" && (
        <div style={{ background: "#12121f", border: "1px solid #222244", borderRadius: 8, padding: "16px 20px" }}>
          <div style={{ fontSize: 9, color: "#888", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: 6 }}>
            Implied at ${price} • {nav.label} scenario ({premium.toFixed(1)}x)
          </div>
          <div style={{ display: "flex", gap: 16, marginBottom: 14, fontSize: 9 }}>
            <span style={{ color: "#4a9977" }}>Uniform</span>
            {showOW && <span style={{ color: "#e8a838" }}>Anthropic 2x</span>}
            {showOW && <span style={{ color: "#e85858" }}>Anthropic 3x</span>}
          </div>
          {COMPANIES.map(c => {
            const mark = getMark(c);
            const uni = uniformImplied(c);
            const ow2 = owImplied(c, 2, ADJ_2X);
            const ow3 = owImplied(c, 3, ADJ_3X);
            const maxAll = Math.max(...COMPANIES.map(x => {
              return showOW ? Math.max(uniformImplied(x), owImplied(x, 3, ADJ_3X)) : uniformImplied(x);
            }));
            const isA = c.name === "Anthropic";
            const uniW = (uni / maxAll) * 100;
            const ow2W = (ow2 / maxAll) * 100;
            const ow3W = (ow3 / maxAll) * 100;
            return (
              <div key={c.name} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", marginBottom: 2 }}>
                  <span style={{ fontSize: 9, color: isA ? "#7b68ee" : "#aaa", width: 80, flexShrink: 0, fontWeight: isA ? 600 : 400 }}>{c.name}</span>
                  <span style={{ fontSize: 8, color: "#555", width: 50, textAlign: "right", flexShrink: 0, marginRight: 8 }}>{formatVal(mark)}</span>
                </div>
                {/* Uniform */}
                <div style={{ display: "flex", alignItems: "center", marginBottom: 2, paddingLeft: 138 }}>
                  <div style={{ flex: 1, height: 5, background: "#1a1a2e", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${uniW}%`, borderRadius: 3, background: "#4a9977", transition: "width 0.3s" }} />
                  </div>
                  <span style={{ fontSize: 9, color: "#4a9977", fontWeight: 500, width: 62, textAlign: "right", flexShrink: 0, marginLeft: 6 }}>{formatVal(uni)}</span>
                </div>
                {/* 2x */}
                {showOW && (
                  <div style={{ display: "flex", alignItems: "center", marginBottom: 2, paddingLeft: 138 }}>
                    <div style={{ flex: 1, height: 5, background: "#1a1a2e", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${ow2W}%`, borderRadius: 3, background: isA ? "#e8a838" : "#7a6a30", transition: "width 0.3s" }} />
                    </div>
                    <span style={{ fontSize: 9, color: "#e8a838", fontWeight: 500, width: 62, textAlign: "right", flexShrink: 0, marginLeft: 6 }}>{formatVal(ow2)}</span>
                  </div>
                )}
                {/* 3x */}
                {showOW && (
                  <div style={{ display: "flex", alignItems: "center", paddingLeft: 138 }}>
                    <div style={{ flex: 1, height: 5, background: "#1a1a2e", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${ow3W}%`, borderRadius: 3, background: isA ? "#e85858" : "#7a3030", transition: "width 0.3s" }} />
                    </div>
                    <span style={{ fontSize: 9, color: "#e85858", fontWeight: 500, width: 62, textAlign: "right", flexShrink: 0, marginLeft: 6 }}>{formatVal(ow3)}</span>
                  </div>
                )}
              </div>
            );
          })}
          <div style={{ fontSize: 8, color: "#555", marginTop: 12, textAlign: "right" }}>
            AAPL ≈ $3.3T • NVDA ≈ $2.6T • MSFT ≈ $2.8T
          </div>
        </div>
      )}

      {/* ===== METHODOLOGY ===== */}
      {tab === "methodology" && (
        <div style={{ background: "#12121f", border: "1px solid #222244", borderRadius: 8, padding: "18px 22px", fontSize: 11, lineHeight: 1.9, color: "#999" }}>
          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", color: "#e8e6e3", fontSize: 14, marginBottom: 12, fontWeight: 600 }}>Data Sources</h3>
          <p style={{ marginBottom: 12 }}>
            <span style={{ color: "#7b68ee", fontWeight: 600 }}>NAV anchor:</span> Fundrise CEO Ben Miller, Sourcery podcast (~Mar 22 2026): <em>"The fund went public at about a $700 million valuation... that's basically made up of all of those private round valuations."</em>
          </p>
          <p style={{ marginBottom: 12 }}>
            <span style={{ color: "#7b68ee", fontWeight: 600 }}>Shares:</span> Miller: <em>"Trading at $6.5 billion... up nine and a half times."</em> → ~28.3M shares.
          </p>
          <p style={{ marginBottom: 12 }}>
            <span style={{ color: "#7b68ee", fontWeight: 600 }}>Marks:</span> Miller: <em>"You invest in private companies. Those companies you typically mark at their last round valuation."</em>
          </p>
          <p style={{ marginBottom: 12 }}>
            <span style={{ color: "#7b68ee", fontWeight: 600 }}>Position data:</span> Dec 31 2025 NPORT-P (CIK 0001867090). All figures in thousands (confirmed via ServiceTitan/TTAN public price).
          </p>

          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", color: "#e8e6e3", fontSize: 14, marginBottom: 10, marginTop: 18, fontWeight: 600 }}>Three NAV Scenarios</h3>
          {NAV_SCENARIOS.map((s, i) => (
            <div key={i} style={{ marginBottom: 8, paddingLeft: 14, position: "relative" }}>
              <span style={{ position: "absolute", left: 0, color: "#e8a838" }}>{i + 1}.</span>
              <strong style={{ color: "#ccc" }}>${s.perShare.toFixed(2)}/sh (${s.total}M)</strong> — {s.desc}
            </div>
          ))}
          <p style={{ marginTop: 10, marginBottom: 12, fontSize: 10, color: "#888" }}>
            <span style={{ color: "#e8a838" }}>Note:</span> The "At Listing" scenario is the most internally consistent — the marks and NAV are from the same moment. The other scenarios apply post-listing markups to the numerator (company mark) faster than the denominator (NAV/share) adjusts, because each company is only a fraction of the total fund. This can produce implied valuations that seem surprisingly large.
          </p>

          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", color: "#e8e6e3", fontSize: 14, marginBottom: 10, marginTop: 18, fontWeight: 600 }}>Overweight Model</h3>
          <p style={{ marginBottom: 8 }}>
            <span style={{ color: "#4a9", fontWeight: 600 }}>Uniform:</span> Every mark × same premium multiplier (VCX price ÷ NAV/share).
          </p>
          <p style={{ marginBottom: 8 }}>
            <span style={{ color: "#e8a838", fontWeight: 600 }}>Anthropic 2x:</span> Adjusted denominator = 120.7%. Anthropic absorbs {(ANTHRO_WT * 2 / ADJ_2X * 100).toFixed(0)}% of the premium. Others compressed ~14%.
          </p>
          <p style={{ marginBottom: 12 }}>
            <span style={{ color: "#e85858", fontWeight: 600 }}>Anthropic 3x:</span> Adjusted denominator = 141.4%. Anthropic absorbs {(ANTHRO_WT * 3 / ADJ_3X * 100).toFixed(0)}%. Others compressed ~24%.
          </p>

          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", color: "#e8e6e3", fontSize: 14, marginBottom: 10, marginTop: 18, fontWeight: 600 }}>Key Caveats</h3>
          {[
            "$700M is from a podcast. Exact NAV may differ. $18.97 was also reported — discrepancy unresolved.",
            "OpenAI $840B round closed Feb 27, after listing. 'At Listing' assumes not yet reflected.",
            "SpaceX and Anduril positions grew 4-5x from Dec 31 via new purchases, not just markups.",
            "Five holdings at cost with zero markup (Epic, Flock, dbt, plus recent buys).",
            "Overweight models are illustrative. Actual premium distribution is unobservable.",
            "6-month lockup expires ~Sep 2026. Miller: 'We'll see both' premiums and discounts.",
          ].map((t, i) => (
            <div key={i} style={{ marginBottom: 5, paddingLeft: 14, position: "relative", fontSize: 10 }}>
              <span style={{ position: "absolute", left: 0, color: "#e8a838" }}>{i + 1}.</span>{t}
            </div>
          ))}

          <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", color: "#e8e6e3", fontSize: 14, marginBottom: 8, marginTop: 18, fontWeight: 600 }}>Round Valuations</h3>
          <div style={{ fontSize: 9, color: "#666", lineHeight: 1.6 }}>
            Anthropic $380B (CNBC, Feb 12 '26) • Databricks $134B (CNBC, Feb 9 '26) • OpenAI ~$300B at listing, $840B (Bloomberg, Feb 27 '26) • SpaceX ~$800B at listing, $1.25T post-xAI (Mar '26) • Anduril ~$45B blended, $60B (WSJ, Mar '26) • Ramp $32B (Crunchbase, Nov '25) • Epic $22.5B (Disney, Feb '24) • Flock $7.5B (Mar '25) • dbt $4.2B (Series D) • Vanta $4.15B (Bloomberg, Jul '25)
          </div>
        </div>
      )}

      <div style={{ fontSize: 8, color: "#444", marginTop: 14, textAlign: "center" }}>
        For informational purposes only — not investment advice. Closed-end funds frequently trade at premiums or discounts to NAV.
      </div>
    </div>
  );
}
