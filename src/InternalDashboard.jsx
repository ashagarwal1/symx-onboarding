import { useState } from "react";
import App from "./App";

// Internal dashboard for SymX team — shows all context, switches to full form view
export default function InternalDashboard({ session, onLogout }) {
  const [view, setView] = useState("dashboard"); // "dashboard" | "form"

  if (view === "form") {
    return <App session={{ ...session, userType: "internal" }} onLogout={onLogout} onBack={() => setView("dashboard")} />;
  }

  return (
    <div style={{ minHeight:"100vh", background:"#0a0f1a", color:"#e8edf5", fontFamily:"'DM Sans','Segoe UI',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .icard{background:#0d1526;border:1px solid #1a2f4a;border-radius:12px;padding:20px;margin-bottom:14px}
      `}</style>

      {/* Header */}
      <div style={{ background:"linear-gradient(135deg,#050c18,#0a1628)", borderBottom:"1px solid #1a2f4a", padding:"14px 28px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:32,height:32,background:"linear-gradient(135deg,#1d4ed8,#7c3aed)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,color:"#fff" }}>S</div>
          <div>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:15 }}>SymX.AI — Internal Dashboard</div>
            <div style={{ fontSize:11,color:"#4a6080" }}>Welcome, {session.name} · {session.role}</div>
          </div>
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <button onClick={() => setView("form")} style={{ background:"linear-gradient(135deg,#1d4ed8,#2563eb)",color:"#fff",border:"none",borderRadius:7,padding:"8px 16px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>
            + New Onboarding
          </button>
          <button onClick={onLogout} style={{ background:"transparent",color:"#64748b",border:"1px solid #1a2f4a",borderRadius:7,padding:"8px 14px",fontSize:12,cursor:"pointer",fontFamily:"inherit" }}>
            Sign out
          </button>
        </div>
      </div>

      <div style={{ maxWidth:1100, margin:"0 auto", padding:"28px 28px" }}>

        {/* Team overview */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:24 }}>
          {[
            { name:"Amit Sharma",    role:"PM & Implementation",  color:"#60a5fa", tasks:["Site readiness calls","Hardware scoping","Installation scheduling"] },
            { name:"Ajaypal Sandhu", role:"IoT & Firmware",       color:"#c084fc", tasks:["Symbot firmware config","CAN/J1939 decoder setup","Connectivity verification"] },
            { name:"Mayank Mahajan", role:"Data Engineering",     color:"#34d399", tasks:["Airflow DAG deployment","Athena KPI thresholds","Master algo config"] },
          ].map(m => (
            <div key={m.name} className="icard">
              <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:12 }}>
                <div style={{ width:34,height:34,borderRadius:"50%",background:`${m.color}22`,border:`1px solid ${m.color}44`,display:"flex",alignItems:"center",justifyContent:"center",color:m.color,fontWeight:700,fontSize:13,flexShrink:0 }}>{m.name[0]}</div>
                <div>
                  <div style={{ fontSize:13,fontWeight:600,color:m.color }}>{m.name}</div>
                  <div style={{ fontSize:11,color:"#4a6080" }}>{m.role}</div>
                </div>
              </div>
              {m.tasks.map((t,i) => (
                <div key={i} style={{ display:"flex",gap:8,padding:"5px 0",borderBottom:i<m.tasks.length-1?"1px solid #1a2f4a":"none",fontSize:12,color:"#64748b" }}>
                  <input type="checkbox" style={{ marginTop:2,accentColor:"#3b82f6",flexShrink:0 }} />{t}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Customers */}
        <div className="icard">
          <div style={{ fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:16,marginBottom:16 }}>Active Customers & Deployments</div>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
              <thead>
                <tr style={{ borderBottom:"1px solid #1a2f4a" }}>
                  {["Customer","Site","Country","Products","Status"].map(h => (
                    <th key={h} style={{ textAlign:"left",padding:"8px 12px",fontSize:10,fontWeight:700,color:"#4a6080",textTransform:"uppercase",letterSpacing:".05em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { customer:"Agnico Eagle",    site:"Detour Lake",      country:"Canada",    products:"X.Machines, X.Parts, X.Tires", status:"Live",    statusColor:"#34d399" },
                  { customer:"Glencore",        site:"Various",          country:"Global",    products:"X.Machines, X.Parts",          status:"Live",    statusColor:"#34d399" },
                  { customer:"Vale",            site:"Various",          country:"Brazil",    products:"X.Machines",                   status:"Live",    statusColor:"#34d399" },
                  { customer:"Doe Run",         site:"Viburnum Trend",   country:"USA",       products:"X.Machines, X.Parts, X.Tires", status:"Live",    statusColor:"#34d399" },
                  { customer:"Mopani Copper",   site:"Nkana",            country:"Zambia",    products:"X.Machines, X.Parts",          status:"Live",    statusColor:"#34d399" },
                  { customer:"Fresnillo",       site:"Juanicipio",       country:"Mexico",    products:"Full Suite",                   status:"Onboarding", statusColor:"#fbbf24" },
                  { customer:"Thiess",          site:"Kalimantan",       country:"Indonesia", products:"X.Machines",                   status:"Live",    statusColor:"#34d399" },
                  { customer:"Minero Horizonte",site:"Parcoy",           country:"Peru",      products:"X.Machines, X.Parts, X.Tires, X.Mesh", status:"Live", statusColor:"#34d399" },
                ].map((r,i) => (
                  <tr key={i} style={{ borderBottom:"1px solid #1a2f4a" }}>
                    <td style={{ padding:"10px 12px",fontWeight:600,color:"#e8edf5" }}>{r.customer}</td>
                    <td style={{ padding:"10px 12px",color:"#94a3b8" }}>{r.site}</td>
                    <td style={{ padding:"10px 12px",color:"#64748b" }}>{r.country}</td>
                    <td style={{ padding:"10px 12px",color:"#4a6080",fontSize:12 }}>{r.products}</td>
                    <td style={{ padding:"10px 12px" }}>
                      <span style={{ background:`${r.statusColor}18`,color:r.statusColor,border:`1px solid ${r.statusColor}40`,borderRadius:10,fontSize:10,fontWeight:700,padding:"2px 8px" }}>{r.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick metrics */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginTop:14 }}>
          {[
            { label:"Proven Net Annual Benefit", value:"$5.9M", sub:"Single site · Doe Run" },
            { label:"Payback Period", value:"46 days", sub:"On $750K implementation" },
            { label:"Fuel Savings", value:"9–14%", sub:"Across deployments" },
            { label:"Downtime Reduction", value:"50%", sub:"Unscheduled events" },
          ].map((m,i) => (
            <div key={i} className="icard" style={{ textAlign:"center" }}>
              <div style={{ fontSize:10,color:"#4a6080",textTransform:"uppercase",letterSpacing:".05em",marginBottom:6 }}>{m.label}</div>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif",fontSize:24,fontWeight:700,color:"#93c5fd" }}>{m.value}</div>
              <div style={{ fontSize:11,color:"#334155",marginTop:4 }}>{m.sub}</div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
