import { useState, useEffect, useRef } from "react";
import App from "./App";
import InternalDashboard from "./InternalDashboard";

const SYMX_TEAM = {
  "ash@symx.ai":    { name: "Ash Agarwal",    role: "CEO",                      access: "admin" },
  "amit@symx.ai":   { name: "Amit Sharma",     role: "PM & Implementation Lead", access: "internal" },
  "ajay@symx.ai":   { name: "Ajaypal Sandhu",  role: "IoT & Firmware Lead",      access: "internal" },
  "mayank@symx.ai": { name: "Mayank Mahajan",  role: "Data Engineering Lead",    access: "internal" },
  "saikat@symx.ai": { name: "Saikat",          role: "Engineering",              access: "internal" },
  "sumeet@symx.ai": { name: "Sumeet",          role: "Engineering",              access: "internal" },
  "bashir@symx.ai": { name: "Bashir",          role: "Operations",               access: "internal" },
  "lisa@symx.ai":   { name: "Lisa",            role: "Finance",                  access: "internal" },
};

const CUSTOMER_INTEL = {
  "fresnillo": {
    company: "Fresnillo PLC",
    sites: ["Juanicipio","Fresnillo Mine","Saucito","Ciénega","Herradura","Noche Buena","San Julián"],
    country: "Mexico", commodity: "Silver", mine_type: "Underground",
    fleet_hint: "Sandvik TH551i underground trucks, Epiroc LHDs",
    existing_systems: { fms: "Manual Radio", cmms: "SAP PM" },
  },
  "agnico": {
    company: "Agnico Eagle Mines",
    sites: ["Detour Lake","LaRonde","Goldex","Meadowbank","Meliadine","Hope Bay","Canadian Malartic","Kittila"],
    country: "Canada", commodity: "Gold", mine_type: "Both",
    fleet_hint: "Caterpillar 793F, Komatsu HD785",
    existing_systems: { fms: "Caterpillar MineStar", cmms: "SAP PM" },
  },
  "glencore": {
    company: "Glencore",
    sites: ["Raglan Mine","Sudbury INO","Antamina","Collahuasi","Cerrejón","McArthur River","Mount Isa","Koniambo"],
    country: "Switzerland (Global)", commodity: "Copper", mine_type: "Both",
    fleet_hint: "Caterpillar 793 series, Komatsu 930E",
    existing_systems: { fms: "Modular Mining", cmms: "IBM Maximo" },
  },
  "vale": {
    company: "Vale S.A.",
    sites: ["Carajás","Sudbury","Voisey's Bay","Thompson","Salobo","Sossego","Onça Puma"],
    country: "Brazil", commodity: "Iron Ore", mine_type: "Both",
    fleet_hint: "Komatsu 930E-4, Caterpillar 797F",
    existing_systems: { fms: "Modular Mining", cmms: "SAP PM" },
  },
  "doerun": {
    company: "The Doe Run Company",
    sites: ["Buick Mine","Brushy Creek","Fletcher Mine","Viburnum Trend"],
    country: "USA", commodity: "Lead", mine_type: "Underground",
    fleet_hint: "Sandvik TH430, Artisan Z50 underground trucks",
    existing_systems: { fms: "Manual", cmms: "Pronto" },
  },
  "mopani": {
    company: "Mopani Copper Mines",
    sites: ["Nkana Mine","Mufulira Mine"],
    country: "Zambia", commodity: "Copper", mine_type: "Underground",
    fleet_hint: "Underground LHDs and haul trucks",
    existing_systems: { fms: "Manual Radio", cmms: "IBM Maximo" },
  },
  "thiess": {
    company: "Thiess",
    sites: ["Bengalon","Adaro","Kideco","Various contract sites"],
    country: "Indonesia", commodity: "Coal", mine_type: "Open Pit",
    fleet_hint: "Caterpillar 785C/D, Komatsu HD785",
    existing_systems: { fms: "Caterpillar MineStar", cmms: "IBM Maximo" },
  },
  "epiroc": {
    company: "Epiroc",
    sites: ["Global OEM Partner"],
    country: "Sweden", commodity: "OEM Partner", mine_type: "Both",
    fleet_hint: "Minetruck MT65, Scooptram ST18",
    existing_systems: {},
  },
  "yokohama": {
    company: "Yokohama Off-Highway Tires",
    sites: ["Global Tire OEM Partner"],
    country: "Japan", commodity: "OEM Partner — Tires", mine_type: "Both",
    fleet_hint: "OTR tire manufacturer — Y57, Y71 series",
    existing_systems: {},
  },
  "sandvik": {
    company: "Sandvik Mining and Rock Solutions",
    sites: ["Global OEM Partner"],
    country: "Sweden", commodity: "OEM Partner", mine_type: "Both",
    fleet_hint: "TH551i, TH663i, LH621i, Leopard DTi",
    existing_systems: {},
  },
  "minero": {
    company: "Minero Horizonte",
    sites: ["La Virgen Mine","Parcoy"],
    country: "Peru", commodity: "Gold", mine_type: "Underground",
    fleet_hint: "Sandvik LHDs and trucks — 30 asset fleet",
    existing_systems: { fms: "Manual", cmms: "Excel" },
  },
};

const DOMAIN_MAP = {
  "fresnillo": "fresnillo", "agnicoeagle": "agnico", "agnico-eagle": "agnico",
  "agnico": "agnico", "glencore": "glencore", "vale": "vale",
  "doerun": "doerun", "doe-run": "doerun", "mopani": "mopani",
  "thiess": "thiess", "epiroc": "epiroc", "yokohama": "yokohama",
  "sandvik": "sandvik", "minero": "minero", "minerohorizonte": "minero",
};

const TZ_MAP = {
  "Mexico": "America/Mexico_City", "Canada": "America/Toronto",
  "Brazil": "America/Sao_Paulo", "USA": "America/Denver",
  "Australia": "Australia/Perth", "Peru": "America/Lima",
  "Indonesia": "Asia/Jakarta", "Sweden": "Europe/Stockholm",
  "Zambia": "Africa/Lusaka", "Japan": "Asia/Tokyo",
  "Switzerland (Global)": "Europe/Zurich",
};

function matchDomain(email) {
  const domain = email.split("@")[1]?.toLowerCase() || "";
  const base = domain.split(".")[0];
  for (const [k, v] of Object.entries(DOMAIN_MAP)) {
    if (base.includes(k) || domain.includes(k)) return v;
  }
  return null;
}

function resolveIdentity(email) {
  const domain = email.split("@")[1]?.toLowerCase() || "";
  const local = email.split("@")[0];
  const firstName = local.split(/[._-]/)[0];
  const name = firstName.charAt(0).toUpperCase() + firstName.slice(1);

  if (domain === "symx.ai") {
    const known = SYMX_TEAM[email];
    return {
      userType: "internal",
      name: known?.name || name,
      role: known?.role || "SymX Team",
      company: "SymX.AI",
      access: known?.access || "internal",
      prefilled: ["SymX team view","All submissions","Full internal dashboard"],
      formData: {},
    };
  }

  const key = matchDomain(email);
  const intel = key ? CUSTOMER_INTEL[key] : null;
  const prefilled = [];
  const formData = {};

  if (intel) {
    formData.company_name = intel.company;
    prefilled.push("Company: " + intel.company);
    if (intel.country && !intel.country.includes("/")) {
      formData.country = intel.country;
      if (TZ_MAP[intel.country]) { formData.timezone = TZ_MAP[intel.country]; prefilled.push("Timezone"); }
      formData.uom = intel.country === "USA" ? "Imperial (miles, PSI, °F, short tons)" : "Metric (km, kPa, °C, tonnes)";
      prefilled.push("Country: " + intel.country);
    }
    if (intel.commodity) { formData.commodity = intel.commodity.split(" / ")[0]; prefilled.push("Commodity"); }
    if (intel.mine_type) { formData.mine_type = intel.mine_type; prefilled.push("Mine type: " + intel.mine_type); }
    if (intel.existing_systems?.fms) { formData.fms = intel.existing_systems.fms; prefilled.push("FMS: " + intel.existing_systems.fms); }
    if (intel.existing_systems?.cmms) { formData.cmms = intel.existing_systems.cmms; prefilled.push("CMMS: " + intel.existing_systems.cmms); }
  }

  formData.contact_name = name;
  formData.contact_email = email;

  return {
    userType: "customer",
    name,
    company: intel?.company || domain.split(".")[0].charAt(0).toUpperCase() + domain.split(".")[0].slice(1),
    role: "Site Contact",
    domain, key, intel,
    sites: intel?.sites || [],
    prefilled,
    formData,
  };
}

const SESSION_KEY = "symx_session_v2";
const PASSWORD = import.meta.env.VITE_ACCESS_PASSWORD || "symx2026";

function getSession() { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch { return null; } }
function saveSession(d) { sessionStorage.setItem(SESSION_KEY, JSON.stringify(d)); }
function killSession() { sessionStorage.removeItem(SESSION_KEY); }

export default function Gate() {
  const [session, setSession] = useState(() => getSession());
  const logout = () => { killSession(); setSession(null); };
  if (session?.userType === "internal") return <InternalDashboard session={session} onLogout={logout} />;
  if (session?.userType === "customer") return <App session={session} onLogout={logout} />;
  return <LoginScreen onSuccess={s => { saveSession(s); setSession(s); }} />;
}

function LoginScreen({ onSuccess }) {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [profile, setProfile] = useState(null);
  const [err, setErr] = useState("");
  const [shake, setShake] = useState(false);
  const emailRef = useRef(null);
  const pwRef = useRef(null);

  useEffect(() => { if (step === "email") emailRef.current?.focus(); }, [step]);
  useEffect(() => { if (step === "password") pwRef.current?.focus(); }, [step]);

  const doShake = () => { setShake(true); setTimeout(() => setShake(false), 500); };

  const submitEmail = () => {
    const e = email.trim().toLowerCase();
    if (!e.includes("@") || !e.includes(".")) { setErr("Enter a valid email"); doShake(); return; }
    setErr(""); setStep("loading");
    setTimeout(() => { setProfile(resolveIdentity(e)); setStep("password"); }, 700);
  };

  const submitPw = () => {
    if (pw !== PASSWORD) { setErr("Incorrect access code"); doShake(); setPw(""); return; }
    setErr(""); setStep("loading");
    setTimeout(() => onSuccess({ ...profile, email: email.trim().toLowerCase(), ts: Date.now() }), 500);
  };

  return (
    <div style={{ minHeight:"100vh", background:"#0a0f1a", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", fontFamily:"'DM Sans','Segoe UI',sans-serif", padding:20 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap');
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .gc{background:#0d1526;border:1px solid #1a2f4a;border-radius:16px;padding:32px;width:400px;max-width:calc(100vw - 40px);animation:fadeUp .3s ease}
        .gc.shake{animation:shake .4s ease}
        .gi{background:#07101d;border:1px solid #1e3a5f;border-radius:8px;color:#e8edf5;padding:11px 14px;font-size:14px;width:100%;font-family:inherit;transition:border .15s;box-sizing:border-box}
        .gi:focus{outline:none;border-color:#3b82f6}
        .gi::placeholder{color:#334155}
        .gb{background:linear-gradient(135deg,#1d4ed8,#2563eb);color:#fff;border:none;border-radius:8px;padding:12px;font-size:14px;font-weight:600;cursor:pointer;width:100%;font-family:inherit;margin-top:10px;transition:background .15s}
        .gb:hover{background:linear-gradient(135deg,#2563eb,#3b82f6)}
        .bk{background:none;border:none;color:#4a6080;font-size:12px;cursor:pointer;font-family:inherit;margin-top:10px;width:100%;text-align:center}
        .bk:hover{color:#94a3b8}
        .sp{font-size:28px;display:inline-block;animation:spin 1s linear infinite}
        .pp{display:flex;align-items:center;gap:12px;background:#07101d;border:1px solid #1a2f4a;border-radius:10px;padding:12px 14px;margin-bottom:14px}
        .ppa{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#1d4ed8,#7c3aed);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:15px;flex-shrink:0}
        .ppb{flex:1;min-width:0}
        .ppn{font-size:14px;font-weight:600;color:#e8edf5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .ppd{font-size:11px;color:#4a6080;margin-top:1px}
        .ppr{font-size:10px;color:#3b82f6;margin-top:2px}
        .ppbg{font-size:10px;font-weight:700;padding:3px 8px;border-radius:10px;white-space:nowrap;flex-shrink:0}
        .ppbg.internal{background:#0c2a1c;color:#34d399;border:1px solid #1a4a30}
        .ppbg.customer{background:#0c1f35;color:#60a5fa;border:1px solid #1e4a8a}
        .pfs{background:#1a0d2a;border:1px solid #4a2a6a;border-radius:8px;padding:10px 12px;margin-bottom:12px}
        .pfl{font-size:10px;font-weight:700;color:#c084fc;text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px}
        .pfc{display:flex;flex-wrap:wrap;gap:5px}
        .pfch{background:#2d1a4a;color:#c084fc;border:1px solid #4a2a6a;border-radius:10px;font-size:10px;padding:2px 7px}
      `}</style>

      <div className={`gc ${shake ? "shake" : ""}`}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
          <div style={{ width:40,height:40,background:"linear-gradient(135deg,#1d4ed8,#7c3aed)",borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:18,color:"#fff",flexShrink:0 }}>S</div>
          <div>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif",fontWeight:700,fontSize:16,color:"#e8edf5" }}>SymX.AI</div>
            <div style={{ fontSize:11,color:"#4a6080" }}>Customer Intelligence Platform</div>
          </div>
        </div>

        {step === "loading" && (
          <div style={{ textAlign:"center", padding:"16px 0" }}>
            <div className="sp">⚡</div>
            <div style={{ color:"#4a6080",fontSize:12,marginTop:8 }}>{profile ? "Signing you in..." : "Looking up your profile..."}</div>
          </div>
        )}

        {step === "email" && (
          <>
            <div style={{ fontSize:15,fontWeight:600,color:"#e8edf5",marginBottom:4 }}>Sign in to continue</div>
            <div style={{ fontSize:12,color:"#4a6080",marginBottom:14 }}>Enter your work email address</div>
            <input ref={emailRef} className="gi" type="email" value={email} placeholder="you@yourcompany.com" autoComplete="email"
              onChange={e => { setEmail(e.target.value); setErr(""); }} onKeyDown={e => e.key==="Enter" && submitEmail()} />
            {err && <div style={{ color:"#f87171",fontSize:12,marginTop:5 }}>{err}</div>}
            <button className="gb" onClick={submitEmail}>Continue →</button>
            <div style={{ marginTop:14,fontSize:11,color:"#334155",textAlign:"center" }}>SymX team: use your @symx.ai address for the internal view</div>
          </>
        )}

        {step === "password" && profile && (
          <>
            {/* Profile card */}
            <div className="pp">
              <div className="ppa">{profile.name?.[0] || email[0].toUpperCase()}</div>
              <div className="ppb">
                <div className="ppn">{profile.name}</div>
                <div className="ppd">{profile.company}</div>
                {profile.role && <div className="ppr">{profile.role}</div>}
              </div>
              <div className={`ppbg ${profile.userType}`}>{profile.userType === "internal" ? "SymX Team" : "Customer"}</div>
            </div>

            {/* Pre-fill chips */}
            {profile.prefilled?.length > 0 && (
              <div className="pfs">
                <div className="pfl">⚡ Pre-filled for you</div>
                <div className="pfc">
                  {profile.prefilled.map((f,i) => <span key={i} className="pfch">{f}</span>)}
                </div>
              </div>
            )}

            {/* Site selector for known customers */}
            {profile.sites?.length > 1 && (
              <div style={{ marginBottom:12 }}>
                <div style={{ fontSize:11,color:"#64748b",textTransform:"uppercase",letterSpacing:".04em",fontWeight:700,marginBottom:6 }}>Select your site</div>
                <select className="gi" value={profile.formData?.site_name || ""}
                  onChange={e => setProfile(p => ({ ...p, formData: { ...p.formData, site_name: e.target.value } }))}>
                  <option value="">Select site...</option>
                  {profile.sites.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}

            <div style={{ fontSize:15,fontWeight:600,color:"#e8edf5",marginBottom:10 }}>Enter access code</div>
            <input ref={pwRef} className="gi" type="password" value={pw} placeholder="Access code" autoComplete="current-password"
              onChange={e => { setPw(e.target.value); setErr(""); }} onKeyDown={e => e.key==="Enter" && submitPw()} />
            {err && <div style={{ color:"#f87171",fontSize:12,marginTop:5 }}>{err}</div>}
            <button className="gb" onClick={submitPw}>
              {profile.userType === "internal" ? "Open Internal Dashboard →" : "Open Onboarding Form →"}
            </button>
            <button className="bk" onClick={() => { setStep("email"); setProfile(null); setPw(""); setErr(""); }}>← Different email</button>
          </>
        )}
      </div>

      <div style={{ marginTop:20,fontSize:11,color:"#1e3a5f" }}>Confidential · SymX.AI · {new Date().getFullYear()}</div>
    </div>
  );
}
