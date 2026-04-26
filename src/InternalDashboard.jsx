import { useState } from "react";
import App from "./App";

// ── KANBAN DATA ───────────────────────────────────────────────────────────────
const STAGES = [
  { id: "submitted",    label: "Submitted",          color: "#60a5fa", icon: "📥" },
  { id: "readiness",   label: "Site Readiness",      color: "#fbbf24", icon: "📋" },
  { id: "hardware",    label: "Hardware Shipped",     color: "#fb923c", icon: "📦" },
  { id: "installation",label: "Installation",        color: "#c084fc", icon: "🔧" },
  { id: "validation",  label: "Data Validation",     color: "#34d399", icon: "✓"  },
  { id: "live",        label: "Live",                color: "#10b981", icon: "🚀" },
];

const INITIAL_CARDS = [
  { id:1, customer:"Agnico Eagle",     site:"Detour Lake",   country:"Canada",    products:"X.Machines, X.Parts, X.Tires", stage:"live",        owner:"Amit Patel",    completeness:100, fleet:32, go_live:"2024-11", flagged:false },
  { id:2, customer:"Glencore",         site:"Raglan Mine",   country:"Canada",    products:"X.Machines, X.Parts",          stage:"live",        owner:"Amit Patel",    completeness:95,  fleet:24, go_live:"2024-08", flagged:false },
  { id:3, customer:"Vale",             site:"Carajás",       country:"Brazil",    products:"X.Machines",                   stage:"live",        owner:"Saikat",        completeness:90,  fleet:45, go_live:"2024-06", flagged:false },
  { id:4, customer:"Doe Run",          site:"Viburnum Trend",country:"USA",       products:"X.Machines, X.Parts, X.Tires", stage:"live",        owner:"Amit Patel",    completeness:100, fleet:14, go_live:"2023-10", flagged:false },
  { id:5, customer:"Mopani Copper",    site:"Nkana Mine",    country:"Zambia",    products:"X.Machines, X.Parts",          stage:"live",        owner:"Ajaypal Sandhu",completeness:85,  fleet:18, go_live:"2024-04", flagged:false },
  { id:6, customer:"Thiess",           site:"Bengalon",      country:"Indonesia", products:"X.Machines",                   stage:"live",        owner:"Ajaypal Sandhu",completeness:88,  fleet:100,go_live:"2024-09", flagged:false },
  { id:7, customer:"Fresnillo",        site:"Juanicipio",    country:"Mexico",    products:"Full Suite",                   stage:"installation",owner:"Amit Patel",    completeness:65,  fleet:10, go_live:"2025-06", flagged:true,  flag_note:"Site connectivity SSID missing" },
  { id:8, customer:"Minero Horizonte", site:"Parcoy",        country:"Peru",      products:"X.Machines, X.Parts, X.Tires", stage:"validation",  owner:"Ajaypal Sandhu",completeness:92,  fleet:30, go_live:"2025-04", flagged:false },
  { id:9, customer:"New Inquiry",      site:"TBD",           country:"Australia", products:"X.Machines, X.Tires",          stage:"submitted",   owner:"Amit Patel",    completeness:40,  fleet:0,  go_live:"TBD",     flagged:true,  flag_note:"Fleet list not submitted" },
];

const TEAM = [
  { name:"Amit Patel",    role:"PM & Implementation", color:"#60a5fa", initials:"AP" },
  { name:"Ajaypal Sandhu",role:"IoT & Firmware",      color:"#c084fc", initials:"AJ" },
  { name:"Mayank Mahajan",role:"Data Engineering",    color:"#34d399", initials:"MM" },
];

export default function InternalDashboard({ session, onLogout }) {
  const [view, setView] = useState("kanban"); // "kanban" | "list" | "form"
  const [cards, setCards] = useState(INITIAL_CARDS);
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [selected, setSelected] = useState(null);

  const moveCard = (cardId, toStage) => {
    setCards(prev => prev.map(c => c.id === cardId ? { ...c, stage: toStage } : c));
  };

  const handleDrop = (e, stageId) => {
    e.preventDefault();
    if (dragging !== null) { moveCard(dragging, stageId); setDragging(null); setDragOver(null); }
  };

  const CSS = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap');
    *{box-sizing:border-box;margin:0;padding:0}
    ::-webkit-scrollbar{width:4px;height:4px}::-webkit-scrollbar-thumb{background:#1e4a8a;border-radius:2px}
    .kb-col{display:flex;flex-direction:column;gap:8px;min-height:200px;border-radius:8px;padding:4px;transition:background .15s}
    .kb-col.drag-over{background:#0d1f3c}
    .kb-card{background:#0d1526;border:1px solid #1a2f4a;border-radius:10px;padding:13px 14px;cursor:grab;transition:all .15s;user-select:none}
    .kb-card:hover{border-color:#1e3a5f;transform:translateY(-1px)}
    .kb-card.dragging{opacity:.4;transform:rotate(1deg)}
    .kb-card.flagged{border-color:#5a3500}
    .flagged-dot{width:8px;height:8px;border-radius:50%;background:#fbbf24;flex-shrink:0}
    .tab-btn{background:transparent;border:none;color:#64748b;font-size:12px;font-weight:600;padding:7px 14px;cursor:pointer;border-radius:6px;font-family:inherit;transition:all .15s}
    .tab-btn.active{background:#0d1526;color:#93c5fd;border:1px solid #1e4a8a}
    .tab-btn:hover:not(.active){color:#94a3b8}
    .list-row{display:grid;grid-template-columns:1fr 120px 80px 100px 80px 90px 32px;gap:0;border-bottom:1px solid #1a2f4a;padding:10px 0;font-size:13px;align-items:center}
    .stage-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:10px;font-size:10px;font-weight:700}
    .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:200;display:flex;align-items:center;justify-content:center;padding:20px}
    .modal{background:#0d1526;border:1px solid #1a2f4a;border-radius:14px;width:520px;max-width:100%;max-height:80vh;overflow-y:auto;padding:24px}
    .stat-card{background:#0d1526;border:1px solid #1a2f4a;border-radius:10px;padding:14px;text-align:center}
  `;

  if (view === "form") return <App session={{ ...session, userType:"internal" }} onLogout={onLogout} onBack={() => setView("kanban")} />;

  const stageCount = (stageId) => cards.filter(c => c.stage === stageId).length;
  const flaggedCount = cards.filter(c => c.flagged).length;

  return (
    <div style={{ minHeight:"100vh", background:"#0a0f1a", color:"#e8edf5", fontFamily:"'DM Sans',sans-serif" }}>
      <style>{CSS}</style>

      {/* Header */}
      <div style={{ background:"linear-gradient(135deg,#050c18,#0a1628)", borderBottom:"1px solid #1a2f4a", padding:"12px 24px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:32,height:32,background:"linear-gradient(135deg,#1d4ed8,#7c3aed)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,color:"#fff",fontSize:15 }}>S</div>
          <div>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:15 }}>SymX.AI — Internal Dashboard</div>
            <div style={{ fontSize:11,color:"#4a6080" }}>Welcome, {session.name} · {session.role}</div>
          </div>
          <span style={{ background:"#0c2a1c",color:"#34d399",border:"1px solid #1a4a30",borderRadius:10,fontSize:10,fontWeight:700,padding:"2px 8px",marginLeft:4 }}>Internal</span>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={() => setView("form")} style={{ background:"linear-gradient(135deg,#1d4ed8,#2563eb)",color:"#fff",border:"none",borderRadius:7,padding:"7px 14px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>+ New Onboarding</button>
          <button onClick={onLogout} style={{ background:"transparent",color:"#64748b",border:"1px solid #1a2f4a",borderRadius:7,padding:"7px 12px",fontSize:12,cursor:"pointer",fontFamily:"inherit" }}>Sign out</button>
        </div>
      </div>

      <div style={{ padding:"20px 24px" }}>

        {/* Stats row */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:12, marginBottom:20 }}>
          {[
            { label:"Total Customers", value:cards.length, color:"#93c5fd" },
            { label:"Live", value:cards.filter(c=>c.stage==="live").length, color:"#34d399" },
            { label:"In Progress", value:cards.filter(c=>!["live","submitted"].includes(c.stage)).length, color:"#fbbf24" },
            { label:"New Submissions", value:stageCount("submitted"), color:"#60a5fa" },
            { label:"Total Fleet (units)", value:cards.reduce((s,c)=>s+c.fleet,0).toLocaleString(), color:"#c084fc" },
            { label:"⚠ Flagged", value:flaggedCount, color:"#f87171" },
          ].map((s,i) => (
            <div key={i} className="stat-card">
              <div style={{ fontSize:10,color:"#4a6080",textTransform:"uppercase",letterSpacing:".05em",marginBottom:4 }}>{s.label}</div>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif",fontSize:22,fontWeight:700,color:s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Tab bar */}
        <div style={{ display:"flex", gap:4, marginBottom:16, alignItems:"center" }}>
          <button className={`tab-btn ${view==="kanban"?"active":""}`} onClick={()=>setView("kanban")}>🗂 Kanban</button>
          <button className={`tab-btn ${view==="list"?"active":""}`} onClick={()=>setView("list")}>📋 List</button>
          <div style={{ flex:1 }}/>
          <div style={{ fontSize:11, color:"#334155" }}>Drag cards between columns to update status</div>
        </div>

        {/* ── KANBAN BOARD ── */}
        {view === "kanban" && (
          <div style={{ display:"grid", gridTemplateColumns:`repeat(${STAGES.length},1fr)`, gap:12, overflowX:"auto" }}>
            {STAGES.map(stage => (
              <div key={stage.id}>
                {/* Column header */}
                <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:10, padding:"8px 4px", borderBottom:`2px solid ${stage.color}40` }}>
                  <span style={{ fontSize:14 }}>{stage.icon}</span>
                  <span style={{ fontSize:12,fontWeight:700,color:stage.color }}>{stage.label}</span>
                  <span style={{ marginLeft:"auto",background:`${stage.color}20`,color:stage.color,borderRadius:10,fontSize:10,fontWeight:700,padding:"1px 7px" }}>{stageCount(stage.id)}</span>
                </div>

                {/* Drop zone */}
                <div
                  className={`kb-col ${dragOver === stage.id ? "drag-over" : ""}`}
                  onDragOver={e => { e.preventDefault(); setDragOver(stage.id); }}
                  onDragLeave={() => setDragOver(null)}
                  onDrop={e => handleDrop(e, stage.id)}
                >
                  {cards.filter(c => c.stage === stage.id).map(card => (
                    <div
                      key={card.id}
                      className={`kb-card ${dragging===card.id?"dragging":""} ${card.flagged?"flagged":""}`}
                      draggable
                      onDragStart={() => setDragging(card.id)}
                      onDragEnd={() => { setDragging(null); setDragOver(null); }}
                      onClick={() => setSelected(card)}
                    >
                      {card.flagged && (
                        <div style={{ display:"flex", alignItems:"center", gap:5, marginBottom:7 }}>
                          <div className="flagged-dot"/>
                          <span style={{ fontSize:10, color:"#fbbf24" }}>{card.flag_note}</span>
                        </div>
                      )}
                      <div style={{ fontSize:13,fontWeight:700,color:"#e8edf5",marginBottom:3 }}>{card.customer}</div>
                      <div style={{ fontSize:11,color:"#64748b",marginBottom:8 }}>{card.site} · {card.country}</div>
                      <div style={{ fontSize:10,color:"#4a6080",marginBottom:8,lineHeight:1.4 }}>{card.products}</div>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <div style={{ fontSize:10, color: card.completeness===100?"#34d399":card.completeness>60?"#fbbf24":"#f87171", fontWeight:700 }}>{card.completeness}% complete</div>
                        <div style={{ fontSize:10, color:"#334155" }}>{card.fleet > 0 ? `${card.fleet} units` : "fleet TBD"}</div>
                      </div>
                      <div style={{ marginTop:7, fontSize:10, color:"#4a6080" }}>@ {card.owner.split(" ")[0]}</div>
                    </div>
                  ))}

                  {cards.filter(c => c.stage === stage.id).length === 0 && (
                    <div style={{ border:"1px dashed #1a2f4a",borderRadius:8,padding:"20px 12px",textAlign:"center",color:"#334155",fontSize:11 }}>
                      Drop here
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── LIST VIEW ── */}
        {view === "list" && (
          <div style={{ background:"#0d1526",border:"1px solid #1a2f4a",borderRadius:12,overflow:"hidden" }}>
            <div className="list-row" style={{ padding:"10px 16px", borderBottom:"1px solid #1a2f4a" }}>
              {["Customer / Site","Products","Fleet","Stage","Complete","Owner",""].map(h => (
                <div key={h} style={{ fontSize:10,fontWeight:700,color:"#4a6080",textTransform:"uppercase",letterSpacing:".05em",padding:"0 8px" }}>{h}</div>
              ))}
            </div>
            {cards.map(card => {
              const stage = STAGES.find(s => s.id === card.stage);
              return (
                <div key={card.id} className="list-row" style={{ padding:"0 8px", cursor:"pointer" }} onClick={() => setSelected(card)}>
                  <div style={{ padding:"0 8px" }}>
                    <div style={{ fontWeight:600,color:"#e8edf5",fontSize:13 }}>{card.customer}</div>
                    <div style={{ fontSize:11,color:"#4a6080" }}>{card.site} · {card.country}</div>
                  </div>
                  <div style={{ padding:"0 8px",fontSize:11,color:"#4a6080" }}>{card.products}</div>
                  <div style={{ padding:"0 8px",fontSize:12,color:"#94a3b8" }}>{card.fleet > 0 ? card.fleet : "—"}</div>
                  <div style={{ padding:"0 8px" }}>
                    <span className="stage-pill" style={{ background:`${stage?.color}20`,color:stage?.color }}>
                      {stage?.icon} {stage?.label}
                    </span>
                  </div>
                  <div style={{ padding:"0 8px",fontSize:12,fontWeight:700,color:card.completeness===100?"#34d399":card.completeness>60?"#fbbf24":"#f87171" }}>{card.completeness}%</div>
                  <div style={{ padding:"0 8px",fontSize:11,color:"#4a6080" }}>{card.owner.split(" ")[0]}</div>
                  <div style={{ padding:"0 8px" }}>{card.flagged && <span title={card.flag_note}>⚠️</span>}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── TEAM TASK BOARDS ── */}
        <div style={{ marginTop:24, display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
          {TEAM.map(m => (
            <div key={m.name} style={{ background:"#0d1526",border:"1px solid #1a2f4a",borderRadius:12,padding:18 }}>
              <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:14 }}>
                <div style={{ width:34,height:34,borderRadius:"50%",background:`${m.color}22`,border:`1px solid ${m.color}44`,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:12,color:m.color,flexShrink:0 }}>{m.initials}</div>
                <div>
                  <div style={{ fontSize:13,fontWeight:700,color:m.color }}>{m.name}</div>
                  <div style={{ fontSize:11,color:"#4a6080" }}>{m.role}</div>
                </div>
                <div style={{ marginLeft:"auto",fontSize:11,fontWeight:700,color:"#334155" }}>{cards.filter(c=>c.owner===m.name && !["live"].includes(c.stage)).length} active</div>
              </div>
              {cards.filter(c=>c.owner===m.name && !["live"].includes(c.stage)).map((c,i) => {
                const stage = STAGES.find(s=>s.id===c.stage);
                return (
                  <div key={c.id} style={{ display:"flex",alignItems:"center",gap:8,padding:"7px 0",borderBottom:i<99?"1px solid #1a2f4a":"none",cursor:"pointer" }} onClick={() => setSelected(c)}>
                    <span style={{ fontSize:12 }}>{stage?.icon}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:12,color:"#94a3b8",fontWeight:500 }}>{c.customer}</div>
                      <div style={{ fontSize:10,color:"#334155" }}>{c.site}</div>
                    </div>
                    {c.flagged && <span style={{ fontSize:12 }}>⚠️</span>}
                    <span className="stage-pill" style={{ background:`${stage?.color}20`,color:stage?.color,fontSize:9 }}>{stage?.label}</span>
                  </div>
                );
              })}
              {cards.filter(c=>c.owner===m.name && !["live"].includes(c.stage)).length === 0 && (
                <div style={{ fontSize:12,color:"#334155",textAlign:"center",padding:"16px 0" }}>All deployments live ✓</div>
              )}
            </div>
          ))}
        </div>

        {/* Footer SymX metrics */}
        <div style={{ marginTop:24, display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 }}>
          {[
            { label:"Proven Net Annual Benefit", value:"$5.9M", sub:"Single site · Doe Run" },
            { label:"Payback Period", value:"46 days", sub:"On $750K implementation" },
            { label:"Fuel Savings", value:"9–14%", sub:"Across all deployments" },
            { label:"Downtime Reduction", value:"50%", sub:"Unscheduled events" },
          ].map((m,i) => (
            <div key={i} className="stat-card">
              <div style={{ fontSize:10,color:"#4a6080",textTransform:"uppercase",letterSpacing:".05em",marginBottom:4 }}>{m.label}</div>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif",fontSize:22,fontWeight:700,color:"#93c5fd" }}>{m.value}</div>
              <div style={{ fontSize:11,color:"#334155",marginTop:3 }}>{m.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── CARD DETAIL MODAL ── */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20 }}>
              <div>
                <div style={{ fontFamily:"'Space Grotesk',sans-serif",fontSize:18,fontWeight:700 }}>{selected.customer}</div>
                <div style={{ fontSize:12,color:"#4a6080",marginTop:2 }}>{selected.site} · {selected.country}</div>
              </div>
              <button onClick={() => setSelected(null)} style={{ background:"#1a2f4a",border:"none",color:"#94a3b8",width:30,height:30,borderRadius:6,cursor:"pointer",fontSize:16 }}>✕</button>
            </div>

            {selected.flagged && (
              <div style={{ background:"#1a1000",border:"1px solid #5a3500",borderRadius:8,padding:"10px 12px",marginBottom:14,fontSize:12,color:"#fbbf24" }}>
                ⚠️ {selected.flag_note}
              </div>
            )}

            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16 }}>
              {[
                {label:"Products", value:selected.products},
                {label:"Fleet Size", value:selected.fleet > 0 ? `${selected.fleet} vehicles` : "TBD"},
                {label:"Owner", value:selected.owner},
                {label:"Target Go-Live", value:selected.go_live},
                {label:"Form Completeness", value:`${selected.completeness}%`},
              ].map((f,i) => (
                <div key={i} style={{ background:"#07101d",border:"1px solid #1a2f4a",borderRadius:8,padding:"10px 12px" }}>
                  <div style={{ fontSize:10,color:"#4a6080",textTransform:"uppercase",letterSpacing:".04em",marginBottom:3 }}>{f.label}</div>
                  <div style={{ fontSize:13,color:"#e8edf5",fontWeight:500 }}>{f.value}</div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom:14 }}>
              <div style={{ fontSize:11,fontWeight:700,color:"#4a6080",textTransform:"uppercase",marginBottom:10 }}>Move to Stage</div>
              <div style={{ display:"flex",flexWrap:"wrap",gap:8 }}>
                {STAGES.map(s => (
                  <button key={s.id} onClick={() => { moveCard(selected.id, s.id); setSelected({...selected, stage:s.id}); }}
                    style={{ background: selected.stage===s.id?`${s.color}30`:"transparent", border:`1px solid ${selected.stage===s.id?s.color:"#1a2f4a"}`, color:selected.stage===s.id?s.color:"#64748b", borderRadius:6, padding:"5px 10px", fontSize:11, cursor:"pointer", fontFamily:"inherit", fontWeight:selected.stage===s.id?700:400 }}>
                    {s.icon} {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
