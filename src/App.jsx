import { useState, useEffect, useRef, useCallback } from "react";

// ── MACHINE INTELLIGENCE DATABASE ────────────────────────────────────────────
// Sources: Cat Performance Handbook 2022, Classic Machinery Network, OxMaint,
// OTR tire surveys ($10k–$42k/unit), Cummins/HVI downtime benchmarks
const MACHINE_DB = {
  "caterpillar 793f": { payload_t:227, fuel_lph_avg:145, fuel_lph_idle:18, tire_count:6, tire_size:"40.00R57", tire_cost_usd:32000, tire_life_hrs:5000, maint_usd_per_hr:65, downtime_usd_per_hr:8000, type:"surface", protocol:"j1939" },
  "caterpillar 793":  { payload_t:244, fuel_lph_avg:155, fuel_lph_idle:18, tire_count:6, tire_size:"40.00R57", tire_cost_usd:32000, tire_life_hrs:5200, maint_usd_per_hr:65, downtime_usd_per_hr:8000, type:"surface", protocol:"j1939" },
  "caterpillar 797f": { payload_t:363, fuel_lph_avg:230, fuel_lph_idle:28, tire_count:6, tire_size:"59/80R63", tire_cost_usd:42000, tire_life_hrs:4500, maint_usd_per_hr:95, downtime_usd_per_hr:12000, type:"surface", protocol:"j1939" },
  "caterpillar 795f": { payload_t:272, fuel_lph_avg:175, fuel_lph_idle:22, tire_count:6, tire_size:"50/80R57", tire_cost_usd:36000, tire_life_hrs:4800, maint_usd_per_hr:78, downtime_usd_per_hr:9500, type:"surface", protocol:"j1939" },
  "caterpillar 789":  { payload_t:177, fuel_lph_avg:120, fuel_lph_idle:15, tire_count:6, tire_size:"33.00R51", tire_cost_usd:22000, tire_life_hrs:5500, maint_usd_per_hr:55, downtime_usd_per_hr:6000, type:"surface", protocol:"j1939" },
  "caterpillar 785c": { payload_t:150, fuel_lph_avg:100, fuel_lph_idle:13, tire_count:6, tire_size:"27.00R49", tire_cost_usd:18000, tire_life_hrs:5800, maint_usd_per_hr:48, downtime_usd_per_hr:5500, type:"surface", protocol:"j1939" },
  "caterpillar 785d": { payload_t:150, fuel_lph_avg:102, fuel_lph_idle:13, tire_count:6, tire_size:"27.00R49", tire_cost_usd:18000, tire_life_hrs:5800, maint_usd_per_hr:48, downtime_usd_per_hr:5500, type:"surface", protocol:"j1939" },
  "komatsu 930e":     { payload_t:290, fuel_lph_avg:175, fuel_lph_idle:22, tire_count:6, tire_size:"53/80R63", tire_cost_usd:38000, tire_life_hrs:4800, maint_usd_per_hr:78, downtime_usd_per_hr:10000, type:"surface", protocol:"oem_proprietary" },
  "komatsu 930e-5":   { payload_t:290, fuel_lph_avg:170, fuel_lph_idle:22, tire_count:6, tire_size:"53/80R63", tire_cost_usd:38000, tire_life_hrs:4800, maint_usd_per_hr:78, downtime_usd_per_hr:10000, type:"surface", protocol:"oem_proprietary" },
  "komatsu 830e":     { payload_t:220, fuel_lph_avg:140, fuel_lph_idle:18, tire_count:6, tire_size:"40.00R57", tire_cost_usd:30000, tire_life_hrs:5000, maint_usd_per_hr:62, downtime_usd_per_hr:7500, type:"surface", protocol:"oem_proprietary" },
  "komatsu hd785":    { payload_t:91,  fuel_lph_avg:72,  fuel_lph_idle:10, tire_count:6, tire_size:"27.00R49", tire_cost_usd:16000, tire_life_hrs:6000, maint_usd_per_hr:38, downtime_usd_per_hr:4000, type:"surface", protocol:"j1939" },
  "sandvik th551i":   { payload_t:51,  fuel_lph_avg:46,  fuel_lph_idle:8,  tire_count:4, tire_size:"35/65R33", tire_cost_usd:8500,  tire_life_hrs:3500, maint_usd_per_hr:32, downtime_usd_per_hr:3500, type:"underground", protocol:"oem_proprietary", note:"Volvo TAD1642VE-B 585kW, Sandvik iSure CAN — proprietary integration required" },
  "sandvik th663i":   { payload_t:63,  fuel_lph_avg:55,  fuel_lph_idle:9,  tire_count:4, tire_size:"35/65R33", tire_cost_usd:9500,  tire_life_hrs:3200, maint_usd_per_hr:36, downtime_usd_per_hr:4000, type:"underground", protocol:"oem_proprietary" },
  "sandvik th545i":   { payload_t:45,  fuel_lph_avg:40,  fuel_lph_idle:7,  tire_count:4, tire_size:"29.5R25",  tire_cost_usd:5500,  tire_life_hrs:4000, maint_usd_per_hr:28, downtime_usd_per_hr:3000, type:"underground", protocol:"oem_proprietary" },
  "_surface":         { payload_t:180, fuel_lph_avg:115, fuel_lph_idle:15, tire_count:6, tire_size:"33.00R51", tire_cost_usd:20000, tire_life_hrs:5000, maint_usd_per_hr:55, downtime_usd_per_hr:6500, type:"surface", protocol:"j1939" },
  "_underground":     { payload_t:50,  fuel_lph_avg:44,  fuel_lph_idle:8,  tire_count:4, tire_size:"29.5R25",  tire_cost_usd:7000,  tire_life_hrs:3800, maint_usd_per_hr:30, downtime_usd_per_hr:3200, type:"underground", protocol:"oem_proprietary" },
};

const COMMODITY_PRICES = {
  "gold":     { usd_per_t:98000000, grade:0.000002 },
  "silver":   { usd_per_t:1050000,  grade:0.00015  },
  "copper":   { usd_per_t:9800,     grade:0.008    },
  "nickel":   { usd_per_t:16000,    grade:0.015    },
  "zinc":     { usd_per_t:2900,     grade:0.04     },
  "lead":     { usd_per_t:2050,     grade:0.035    },
  "iron ore": { usd_per_t:115,      grade:0.60     },
  "coal":     { usd_per_t:130,      grade:0.85     },
  "lithium":  { usd_per_t:12000,    grade:0.002    },
};

const DIESEL_USD_PER_L = 1.20;

function lookupMachineSpec(make, model, vehicleType) {
  const key = `${(make||"").toLowerCase()} ${(model||"").toLowerCase()}`.trim();
  if (MACHINE_DB[key]) return MACHINE_DB[key];
  // partial match
  const partial = Object.keys(MACHINE_DB).find(k => !k.startsWith("_") && key.includes(k.split(" ")[0]) && key.includes(k.split(" ")[1] || ""));
  if (partial) return MACHINE_DB[partial];
  const makeMatch = Object.keys(MACHINE_DB).find(k => !k.startsWith("_") && k.startsWith((make||"").toLowerCase()));
  if (makeMatch) return MACHINE_DB[makeMatch];
  return vehicleType?.toLowerCase().includes("underground") ? MACHINE_DB["_underground"] : MACHINE_DB["_surface"];
}

function calcFleetROI(fleet, products, formData) {
  const sold = Object.entries(products).filter(([,v]) => v).map(([k]) => k);
  const shifts = parseInt(formData.shifts_per_day) || 2;
  const shiftHrs = parseInt(formData.shift_hours) || 12;
  const annualHrs = shifts * shiftHrs * 330;
  const cycleMin = parseInt(formData.cycle_time) || 45;
  const commodity = (formData.commodity || "gold").toLowerCase().replace(" / gold","").replace(" / copper","").trim();
  const commData = COMMODITY_PRICES[commodity] || COMMODITY_PRICES["gold"];

  const vehicles = fleet.filter(v => v.make);
  let totals = { fuel_low:0, fuel_high:0, tire_low:0, tire_high:0, maint_low:0, maint_high:0, dt_low:0, dt_high:0, prod_low:0, prod_high:0 };
  const breakdowns = [];

  for (const v of vehicles) {
    const spec = lookupMachineSpec(v.make, v.model, v.vehicle_type);
    const annualFuelL = spec.fuel_lph_avg * annualHrs;
    const annualFuelCost = annualFuelL * DIESEL_USD_PER_L;
    const fuelLow = annualFuelCost * 0.10;
    const fuelHigh = annualFuelCost * 0.14;

    const tireLow = sold.includes("x_tires") ? (annualHrs / spec.tire_life_hrs) * spec.tire_count * spec.tire_cost_usd * 0.15 : 0;
    const tireHigh = sold.includes("x_tires") ? (annualHrs / spec.tire_life_hrs) * spec.tire_count * spec.tire_cost_usd * 0.25 : 0;

    const maintLow = sold.includes("x_parts") ? spec.maint_usd_per_hr * annualHrs * 0.10 : 0;
    const maintHigh = sold.includes("x_parts") ? spec.maint_usd_per_hr * annualHrs * 0.15 : 0;

    const unplannedHrs = 8.7 * shiftHrs;
    const dtLow = spec.downtime_usd_per_hr * unplannedHrs * 0.30;
    const dtHigh = spec.downtime_usd_per_hr * unplannedHrs * 0.50;

    const tripsPerYear = annualHrs / (cycleMin / 60);
    const oreValuePerTrip = spec.payload_t * commData.grade * commData.usd_per_t;
    const prodLow = tripsPerYear * 0.02 * oreValuePerTrip;
    const prodHigh = tripsPerYear * 0.05 * oreValuePerTrip;

    breakdowns.push({
      unit: v.asset_id || v.serial || `${v.make} ${v.model}`,
      make: v.make, model: v.model,
      spec_name: `${v.make} ${v.model}`,
      payload_t: spec.payload_t,
      fuel_lph: spec.fuel_lph_avg,
      annual_fuel_l: Math.round(annualFuelL),
      annual_fuel_cost: Math.round(annualFuelCost),
      fuel_low: Math.round(fuelLow), fuel_high: Math.round(fuelHigh),
      tire_low: Math.round(tireLow), tire_high: Math.round(tireHigh),
      maint_low: Math.round(maintLow), maint_high: Math.round(maintHigh),
      dt_low: Math.round(dtLow), dt_high: Math.round(dtHigh),
      prod_low: Math.round(prodLow), prod_high: Math.round(prodHigh),
      total_low: Math.round(fuelLow+tireLow+maintLow+dtLow+prodLow),
      total_high: Math.round(fuelHigh+tireHigh+maintHigh+dtHigh+prodHigh),
      tire_size: spec.tire_size, tire_cost: spec.tire_cost_usd,
      spec_note: spec.note || null,
    });

    totals.fuel_low+=fuelLow; totals.fuel_high+=fuelHigh;
    totals.tire_low+=tireLow; totals.tire_high+=tireHigh;
    totals.maint_low+=maintLow; totals.maint_high+=maintHigh;
    totals.dt_low+=dtLow; totals.dt_high+=dtHigh;
    totals.prod_low+=prodLow; totals.prod_high+=prodHigh;
  }

  const grandLow = totals.fuel_low+totals.tire_low+totals.maint_low+totals.dt_low+totals.prod_low;
  const grandHigh = totals.fuel_high+totals.tire_high+totals.maint_high+totals.dt_high+totals.prod_high;

  return {
    breakdowns,
    totals: { ...Object.fromEntries(Object.entries(totals).map(([k,v])=>[k,Math.round(v)])), grand_low:Math.round(grandLow), grand_high:Math.round(grandHigh) },
    payback_low: grandHigh > 0 ? Math.round((750000/grandHigh)*365) : null,
    payback_high: grandLow > 0 ? Math.round((750000/grandLow)*365) : null,
    fleet_size: vehicles.length,
    assumptions: { diesel_usd_per_l: DIESEL_USD_PER_L, annual_hrs: annualHrs, commodity, sold_products: sold },
  };
}

// ── CONSTANTS ────────────────────────────────────────────────────────────────

const PRODUCTS = [
  { id: "x_machines", label: "X.Machines", desc: "Fleet telemetry — engine, speed, fuel, utilisation",     hw: "Symbot device per vehicle (CAN/J1939)", hw_note: "Physical install required" },
  { id: "x_parts",    label: "X.Parts",    desc: "Predictive health + work order management",               hw: "No additional hardware — reads X.Machines data", hw_note: "Requires X.Machines" },
  { id: "x_tires",   label: "X.Tires",    desc: "TPMS — real-time tire pressure & life prediction",        hw: "TPMS sensor per tire position (6/truck surface, 4/truck UG)", hw_note: "Physical install required" },
  { id: "x_inspect", label: "X.Inspect",  desc: "Pre-shift inspection — digital checklists, photos, compliance", hw: "Mobile app only (iOS / Android)", hw_note: "App install only" },
  { id: "x_dispatch",label: "X.Dispatch", desc: "Live fleet dispatch — GPS (surface) / BLE (underground)", hw: "GPS antenna (surface) or BLE beacons (underground)", hw_note: "Physical install required" },
  { id: "x_radar",   label: "X.Radar",    desc: "Internal data visibility & validation dashboard",         hw: "No hardware — software only", hw_note: "Software only" },
];

const STAKEHOLDER_ROLES = [
  "Mine Manager / Operations Director","General Manager","Shift Supervisor",
  "Maintenance Lead","Maintenance Superintendent","Maintenance Technician",
  "IT Lead","IT Manager","OT / SCADA Engineer",
  "Safety Officer","Training Coordinator",
  "Site Planner / Scheduler","Dispatcher","Procurement Lead","Finance / Commercial Lead",
  "Project Manager","Other",
];

const SYMX_TEAM_LIST = [
  "Amit Patel — PM & Implementation Lead",
  "Ajaypal Sandhu — IoT & Firmware Lead",
  "Mayank Mahajan — Data Engineering Lead",
  "Saikat — Engineering",
  "Sumeet — Engineering",
  "Bashir — Operations",
  "Ash Agarwal — CEO",
  "Other",
];

const VEHICLE_TYPES = ["Haul Truck","Front-End Loader","Excavator","LHD (Underground)","Drill","Dozer","Grader","Water Truck","Fuel Truck","Service Vehicle","Other"];
const PROTOCOLS = [
  { value: "j1939", label: "J1939 (SAE CAN)" },
  { value: "j1708", label: "J1708 / J1587" },
  { value: "oem_proprietary", label: "OEM Proprietary CAN" },
  { value: "open_can", label: "Open CAN" },
  { value: "mixed", label: "Mixed / Unknown" },
];

const FLEET_CSV_TEMPLATE = `make,model,serial,asset_id,vehicle_type,year,protocol,payload_sensor,tpms
Caterpillar,793F,CAT793F-00123,HT-047,Haul Truck,2019,j1939,no,no
Komatsu,PC4000,PC4000-00456,EX-012,Excavator,2021,j1939,no,no`;

const SECTIONS = [
  { id: "company",      label: "Company & Site",          icon: "🏔️", owner: "customer" },
  { id: "products",     label: "Products Purchased",      icon: "📦", owner: "customer" },
  { id: "stakeholders", label: "Stakeholder Directory",   icon: "👥", owner: "customer" },
  { id: "fleet",        label: "Fleet & Vehicles",        icon: "🚛", owner: "customer" },
  { id: "connectivity", label: "Site Connectivity",       icon: "📡", owner: "customer" },
  { id: "operations",   label: "Operations & KPIs",       icon: "⚙️", owner: "customer" },
  { id: "integrations", label: "Existing Systems",        icon: "🔗", owner: "customer" },
  { id: "documents",    label: "Documents & Manuals",     icon: "📄", owner: "customer" },
  { id: "symx_pm",      label: "PM & Installation",       icon: "📋", owner: "symx",     team: "Amit" },
  { id: "symx_iot",     label: "IoT, Firmware & Connectivity", icon: "🔌", owner: "symx", team: "Amit + Ajaypal" },
  { id: "symx_data",    label: "Data Engineering",        icon: "🧱", owner: "symx",     team: "Mayank" },
  { id: "intelligence", label: "SymX Intelligence Brief", icon: "⚡", owner: "ai" },
];

const EMPTY_VEHICLE = () => ({
  id: crypto.randomUUID(), make: "", model: "", serial: "", asset_id: "",
  vehicle_type: "", year: "", protocol: "", payload_sensor: "", tpms: "",
  manual_url: "", manual_file: null, manual_file_name: "", diag_photo: null,
});

const EMPTY_STAKEHOLDER = () => ({
  id: crypto.randomUUID(), name: "", role: "", email: "", phone: "",
  access: "", alert_channel: ""
});

// ── STORAGE ──────────────────────────────────────────────────────────────────
const STORAGE_KEY = "symx_onboarding_v2";
const ONBOARDING_INDEX_KEY = "symx_onboarding_index";

function getOnboardingIndex() {
  try { return JSON.parse(localStorage.getItem(ONBOARDING_INDEX_KEY) || "[]"); } catch { return []; }
}
function saveOnboardingToIndex(id, label) {
  const idx = getOnboardingIndex().filter(o => o.id !== id);
  idx.unshift({ id, label, ts: Date.now() });
  try { localStorage.setItem(ONBOARDING_INDEX_KEY, JSON.stringify(idx.slice(0, 20))); } catch {}
}
function loadOnboarding(id) {
  try { const s = localStorage.getItem(`symx_ob_${id}`); return s ? JSON.parse(s) : null; } catch { return null; }
}
function saveOnboarding(id, state) {
  try { localStorage.setItem(`symx_ob_${id}`, JSON.stringify(state)); } catch {}
}
function newOnboardingId() { return `ob_${Date.now()}_${Math.random().toString(36).slice(2,7)}`; }

function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch(e) {}
}
function loadState() {
  try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : null; } catch(e) { return null; }
}
function clearState() {
  try { localStorage.removeItem(STORAGE_KEY); } catch(e) {}
}

// ── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App({ session = {}, onLogout, onBack, initialOnboardingId = null }) {
  const [obId] = useState(() => initialOnboardingId || newOnboardingId());
  const isInternal = session?.userType === "internal";
  const [theme, setTheme] = useState(() => localStorage.getItem("symx_theme") || "dark");

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("symx_theme", next);
  };

  // Load from keyed onboarding storage, fall back to legacy key, then session
  const saved = loadOnboarding(obId) || loadState();
  const initialForm = Object.keys(saved?.formData || {}).length > 0
    ? saved.formData
    : { ...(session?.formData || {}) };

  const [activeSection, setActiveSection] = useState(0);
  const [formData, setFormData]   = useState(initialForm);
  const [fleet, setFleet]         = useState(saved?.fleet       || [EMPTY_VEHICLE()]);
  const [stakeholders, setStakeholders] = useState(saved?.stakeholders || [EMPTY_STAKEHOLDER()]);
  const [products, setProducts]   = useState(saved?.products   || {});
  const [aiOutput, setAiOutput]   = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [slackStatus, setSlackStatus] = useState(null);
  const [saveIndicator, setSaveIndicator] = useState(false);
  const topRef = useRef(null);
  const saveTimer = useRef(null);

  // Auto-save every change with debounce — keyed per onboarding ID
  useEffect(() => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      const state = { formData, fleet, stakeholders, products };
      saveOnboarding(obId, state);
      saveState(state); // legacy fallback
      const label = `${formData.company_name || "New onboarding"} — ${formData.site_name || ""}`.trim().replace(/—\s*$/, "");
      saveOnboardingToIndex(obId, label);
      setSaveIndicator(true);
      setTimeout(() => setSaveIndicator(false), 1500);
    }, 800);
  }, [formData, fleet, stakeholders, products, obId]);

  const set = (k, v) => setFormData(p => ({ ...p, [k]: v }));

  // Fleet operations
  const fleetAdd  = ()         => setFleet(p => [...p, EMPTY_VEHICLE()]);
  const fleetSet  = (id, k, v) => setFleet(p => p.map(r => r.id === id ? { ...r, [k]: v } : r));
  const fleetDel  = (id)       => setFleet(p => p.filter(r => r.id !== id));
  const fleetDup  = (id)       => {
    const idx = fleet.findIndex(r => r.id === id);
    const copy = { ...fleet[idx], id: crypto.randomUUID(), serial: "", asset_id: "" };
    setFleet(p => [...p.slice(0, idx + 1), copy, ...p.slice(idx + 1)]);
  };

  // CSV bulk import — intelligent column mapper handles any language / format
  const handleCSVImport = (text) => {
    const lines = text.trim().split("\n");
    if (lines.length < 2) return;

    const rawHeaders = lines[0].split(",").map(h => h.trim().toLowerCase()
      .replace(/[áàâä]/g,"a").replace(/[éèêë]/g,"e").replace(/[íìîï]/g,"i")
      .replace(/[óòôö]/g,"o").replace(/[úùûü]/g,"u").replace(/[\s\-_.]+/g,"_"));

    const ALIASES = {
      make: ["make","marca","fabricante","oem","manufacturer","brand"],
      model: ["model","modelo","modello","modell","mod","tipo_de_equipo","tipo","type","vehicle_type","equipment_type","equipo"],
      serial: ["serial","serial_number","numero_de_serie","serie","sn","s/n","chassis"],
      asset_id: ["asset_id","asset","unit_id","unit","nombre","name","id","no","numero","number","fleet_no","fleet_number","equipo_id","matricula","placa"],
      year: ["year","año","ano","yr","year_of_manufacture"],
      protocol: ["protocol","protocolo","can","bus"],
      payload_sensor: ["payload","payload_sensor","carga","weighing"],
      tpms: ["tpms","tire_pressure","presion"],
      manual_url: ["manual","manual_url","om_manual","mantenimiento"],
    };

    const colMap = rawHeaders.map(h => {
      for (const [field, aliases] of Object.entries(ALIASES)) {
        if (aliases.some(a => h.includes(a) || a.includes(h))) return field;
      }
      return null;
    });

    const rows = lines.slice(1).filter(l => l.trim()).map(line => {
      const vals = line.match(/(".*?"|[^,]+|(?<=,)(?=,)|(?<=,)$|^(?=,))/g) || line.split(",");
      const obj = EMPTY_VEHICLE();
      colMap.forEach((field, i) => {
        if (field && obj.hasOwnProperty(field)) {
          obj[field] = (vals[i] || "").replace(/^"|"$/g,"").trim();
        }
      });

      // Post-import: if model contains a combined "Make Model" string (e.g. "Sandvik TH551i"), split it
      if (!obj.make && obj.model) {
        const parts = obj.model.trim().split(/\s+/);
        if (parts.length >= 2) { obj.make = parts[0]; obj.model = parts.slice(1).join(" "); }
      }

      // Post-import: auto-fill protocol from known machine specs
      if (obj.make && obj.model && !obj.protocol) {
        const spec = lookupMachineSpec(obj.make, obj.model, obj.vehicle_type);
        if (spec?.protocol) obj.protocol = spec.protocol;
      }

      return obj;
    }).filter(r => r.make || r.model || r.asset_id);

    if (rows.length) setFleet(rows);
  };

  // Stakeholder operations
  const shAdd = ()          => setStakeholders(p => [...p, EMPTY_STAKEHOLDER()]);
  const shSet = (id, k, v)  => setStakeholders(p => p.map(r => r.id === id ? { ...r, [k]: v } : r));
  const shDel = (id)        => setStakeholders(p => p.filter(r => r.id !== id));

  // Products
  const toggleProduct = id => setProducts(p => ({ ...p, [id]: !p[id] }));
  const soldProducts = Object.entries(products).filter(([,v]) => v).map(([k]) => k);

  const handleSubmit = async () => {
    setSubmitted(true);
    setActiveSection(11);
    setAiLoading(true);
    topRef.current?.scrollIntoView({ behavior: "smooth" });
    // Fire missing data alerts to Amit if critical gaps exist
    const missing = [];
    if (fleet.filter(v => v.make && v.model).length === 0) missing.push("Fleet list — make, model, and asset ID for all vehicles in scope");
    if (stakeholders.filter(s => s.name && s.role).length < 2) missing.push("Stakeholder directory — minimum: Operations lead, Maintenance lead, IT contact");
    if (!formData.wifi_ssid && !formData.lte_coverage) missing.push("Site connectivity — WiFi SSID or LTE coverage details needed");
    if (!formData.doc_om_manuals) missing.push("OEM manuals — required for sensor and protocol mapping");
    if (missing.length > 0) sendMissingDataAlert(missing);
    await generateBrief();
  };

  const generateBrief = async () => {
    const fleetCount = fleet.filter(v => v.make).length;
    const fleetSummary = fleet.filter(v => v.make).map(v =>
      `${v.make} ${v.model} (${v.vehicle_type || "unknown type"}) — protocol: ${v.protocol || "unknown"}, asset_id: ${v.asset_id}`
    ).join("; ");
    const stakeholderSummary = stakeholders.filter(s => s.name).map(s => `${s.name} — ${s.role}`).join(", ");

    // ── MACHINE-SPECIFIC ROI (computed client-side from verified specs) ───────
    const roiCalc = calcFleetROI(fleet, products, formData);
    const fmt = n => n >= 1000000 ? `$${(n/1000000).toFixed(1)}M` : n >= 1000 ? `$${Math.round(n/1000)}K` : `$${n}`;

    const kpiWasEmpty = !formData.speed_loaded && !formData.avg_payload;
    const kpiDefaults = {
      speed_loaded: formData.speed_loaded || "40", speed_empty: formData.speed_empty || "55",
      speed_site: formData.speed_site || "30", idle_threshold_min: formData.idle_threshold_min || "15",
      avg_payload: formData.avg_payload || "not provided",
    };

    const prompt = `You are the SymX.AI Intelligence Engine. A customer has submitted their onboarding form.

CUSTOMER:
- Site: ${formData.site_name || "TBD"}, ${formData.country || "TBD"} | Mine: ${formData.mine_type || "unknown"} | Commodity: ${formData.commodity || "unknown"}
- Fleet (${fleetCount} vehicles): ${fleetSummary || "NO FLEET DATA"}
- Products: ${soldProducts.join(", ") || "NONE SELECTED"}
- Stakeholders: ${stakeholderSummary || "NONE PROVIDED"}
- Systems: FMS=${formData.fms||"none"}, CMMS=${formData.cmms||"none"}
- Connectivity: WiFi=${formData.wifi_ssid?"provided":"MISSING"}, LTE=${formData.lte_coverage||"unknown"}

MACHINE-SPECIFIC ROI (calculated from OEM specs — do NOT change these numbers):
- Fleet size: ${roiCalc.fleet_size} vehicles
- Annual fuel saving: ${fmt(roiCalc.totals.fuel_low)}–${fmt(roiCalc.totals.fuel_high)}
- Annual tire saving (X.Tires${soldProducts.includes("x_tires")?"":" NOT PURCHASED"}): ${soldProducts.includes("x_tires") ? `${fmt(roiCalc.totals.tire_low)}–${fmt(roiCalc.totals.tire_high)}` : "N/A"}
- Maintenance saving (X.Parts${soldProducts.includes("x_parts")?"":" NOT PURCHASED"}): ${soldProducts.includes("x_parts") ? `${fmt(roiCalc.totals.maint_low)}–${fmt(roiCalc.totals.maint_high)}` : "N/A"}
- Downtime reduction: ${fmt(roiCalc.totals.dt_low)}–${fmt(roiCalc.totals.dt_high)}
- Productivity gain: ${fmt(roiCalc.totals.prod_low)}–${fmt(roiCalc.totals.prod_high)}
- TOTAL ANNUAL VALUE: ${fmt(roiCalc.totals.grand_low)}–${fmt(roiCalc.totals.grand_high)}
- Payback: ${roiCalc.payback_low || "46"}–${roiCalc.payback_high || "90"} days

Generate intelligence brief JSON (strictly product-scoped — products purchased: ${soldProducts.join(",")||"none"}):

{
  "customer_summary": "2-3 sentence operational summary — specific to ${formData.commodity||"mining"} in ${formData.country||"this region"}",
  "data_completeness": {"score_pct": number, "customer_provided": [...], "symx_suggested": ["@amit to verify"], "still_missing": [...]},
  "org_chart": [{"name":"...","role":"...","department":"Operations|Maintenance|IT|Safety"}],
  "missing_roles": ["roles not yet named — critical for go-live"],
  "sensor_protocol_analysis": {"detected_protocols": [...], "integration_complexity": "Low|Medium|High", "notes": "..."},
  "connectivity_assessment": {"recommended_solution": "...", "underground_requirement": ${formData.mine_type==="Underground"||formData.mine_type==="Both"}, "ap_placement_recommendation": "..."},
  "team_assignments": {
    "amit_pm": ["tasks for Amit Patel — PM & Installation — reference products: ${soldProducts.join(",")||"TBD"}"],
    "ajay_iot": ["IoT firmware tasks — reference detected protocols"],
    "mayank_data": ["data engineering tasks — Airflow, Athena — reference products: ${soldProducts.join(",")||"TBD"}"]
  },
  "risk_flags": [{"risk":"...","severity":"High|Medium|Low","mitigation":"..."}],
  "estimated_timeline": {"site_readiness_call":"Day 1–3","hardware_delivery":"Week 2","installation":"Week 3–4","go_live_target":"Week 5–6"},
  "kpi_defaults_applied": ${kpiWasEmpty},
  "suggested_kpis": {"speed_loaded_kmh":"${kpiDefaults.speed_loaded}","speed_empty_kmh":"${kpiDefaults.speed_empty}","site_speed_limit_kmh":"${kpiDefaults.speed_site}","idling_threshold_min":"${kpiDefaults.idle_threshold_min}","fatigue_alert_after_hrs":"10","fatigue_speed_proxy_drop_pct":"10"}
}

Respond with ONLY valid JSON. No markdown. No commentary.`;

    try {
      const ENDPOINT = import.meta.env.DEV ? "https://api.anthropic.com/v1/messages" : "/api/anthropic";
      const reqHeaders = { "Content-Type": "application/json" };
      if (import.meta.env.DEV && import.meta.env.VITE_ANTHROPIC_API_KEY) {
        reqHeaders["x-api-key"] = import.meta.env.VITE_ANTHROPIC_API_KEY;
        reqHeaders["anthropic-version"] = "2023-06-01";
      }
      const res = await fetch(ENDPOINT, {
        method: "POST", headers: reqHeaders,
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 3000, messages: [{ role: "user", content: prompt }] })
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        const diagnosis = res.status === 401 ? "API key missing or invalid — set ANTHROPIC_API_KEY in Netlify environment variables"
          : res.status === 429 ? "Rate limit reached — wait 60 seconds and retry"
          : res.status === 500 ? "SymX API proxy error — check Netlify edge function logs"
          : `HTTP ${res.status} — ${errBody.slice(0, 120)}`;
        setAiOutput({ error: true, message: diagnosis, status: res.status });
        await sendSlackNotification(null);
        return;
      }

      const data = await res.json();
      if (data.error) {
        setAiOutput({ error: true, message: `API error: ${data.error.message || JSON.stringify(data.error)}`, status: 0 });
        await sendSlackNotification(null);
        return;
      }

      const text = data.content?.find(b => b.type === "text")?.text || "";
      if (!text) { setAiOutput({ error: true, message: "Empty response from intelligence engine — retry", status: 0 }); return; }
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      // Attach computed machine ROI to the output — this is the authoritative number
      parsed._roi = roiCalc;
      setAiOutput(parsed);
      // Fire Slack after we have the output so we can include ROI summary
      await sendSlackNotification(parsed);
      // Send confirmation emails
      await sendConfirmationEmails(parsed);
    } catch (e) {
      const msg = e instanceof SyntaxError
        ? "Response parsing failed — the intelligence engine returned malformed JSON. Retry or check Netlify function logs."
        : `Unexpected error: ${e.message}. Check browser console and Netlify function logs.`;
      setAiOutput({ error: true, message: msg });
      await sendSlackNotification(null);
    } finally {
      setAiLoading(false);
    }
  };

  const sendSlackNotification = async (aiData) => {
    const webhookUrl = import.meta.env.VITE_SLACK_WEBHOOK_URL;
    if (!webhookUrl) { setSlackStatus("error"); return; }
    setSlackStatus("sending");

    const siteUrl = window.location.origin;
    const fleetCount = fleet.filter(v => v.make).length;
    const roi = aiData?.roi_model?.total_annual_value_estimate || "ROI calculated — see brief";
    const completeness = aiData?.data_completeness?.score_pct || "—";
    const missing = aiData?.data_completeness?.still_missing || [];

    const lines = [
      `🚀 *New SymX Onboarding — ${formData.company_name || "New Customer"}*`,
      `*Site:* ${formData.site_name || "—"}, ${formData.country || "—"} | *Mine:* ${formData.mine_type || "—"} | *Commodity:* ${formData.commodity || "—"}`,
      `*Fleet:* ${fleetCount} vehicles | *Products:* ${soldProducts.join(", ") || "none"}`,
      `*Form completeness:* ${completeness}% | *Go-live:* ${formData.go_live_date || "TBD"}`,
      `*ROI estimate:* ${roi}`,
      ``,
      `*Assign to:* @amit (PM & Install) | @ajay (IoT & Firmware) | @mayank (Data Engineering)`,
      missing.length > 0 ? `⚠️ *Still missing:* ${missing.slice(0,3).join(" · ")}` : `✅ Form data complete`,
      ``,
      `👉 *View Intelligence Brief:* ${siteUrl}`,
    ].filter(Boolean).join("\n");

    try {
      const endpoint = import.meta.env.DEV ? webhookUrl : "/api/slack";
      const body = import.meta.env.DEV ? { text: lines } : { text: lines };
      await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      setSlackStatus("sent");
    } catch { setSlackStatus("error"); }
  };

  // ── EMAIL CONFIRMATION ────────────────────────────────────────────────────
  const sendConfirmationEmails = async (aiData) => {
    const webhookUrl = import.meta.env.VITE_SLACK_WEBHOOK_URL;
    if (!webhookUrl) return;
    // Use the email edge function if available, otherwise send a Slack DM as fallback
    const customerEmail = stakeholders.find(s => s.name)?.email || formData.contact_email;
    const symxEmail = "onboarding@symx.ai";
    const customerName = formData.company_name || "your team";
    const siteName = formData.site_name || "your site";
    const roi = aiData?.roi_model?.total_annual_value_estimate || "being calculated";
    const goLive = formData.go_live_date || "TBD";

    // Customer confirmation — send as Slack notification to #onboarding-alerts for now
    // (email edge function can be wired later with SendGrid/Resend)
    const confirmationSummary = [
      `📧 *Email confirmations triggered*`,
      `*To customer (${customerEmail || "no email on file"}):* Onboarding submission received for ${siteName}`,
      `*To SymX (${symxEmail}):* New submission — ${customerName}, ${siteName}`,
      `_Note: to send actual emails, add SENDGRID_API_KEY or RESEND_API_KEY to Netlify env vars and wire the /api/email edge function_`,
    ].join("\n");

    try {
      const endpoint = import.meta.env.DEV ? webhookUrl : "/api/slack";
      await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: confirmationSummary }) });
    } catch(e) {}

    // If VITE_RESEND_API_KEY is configured, send real emails
    if (import.meta.env.VITE_RESEND_API_KEY && customerEmail) {
      try {
        await fetch("/api/email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: customerEmail,
            subject: `SymX.AI — Onboarding submission received for ${siteName}`,
            html: `<p>Thank you for completing the SymX onboarding form for <strong>${siteName}</strong>.</p>
<p>Your dedicated implementation team has been notified and will be in touch within 1 business day to confirm next steps.</p>
<p><strong>Products in scope:</strong> ${soldProducts.join(", ") || "pending confirmation"}<br/>
<strong>Estimated go-live:</strong> ${goLive}<br/>
<strong>Projected annual value:</strong> ${roi}</p>
<p>Questions? Reply to this email or contact your SymX implementation lead directly.</p>
<p>— The SymX Team</p>`,
          })
        });
      } catch(e) {}
    }
  };

  const progress = Math.round((activeSection / (SECTIONS.length - 1)) * 100);
  const customerSections = SECTIONS.filter(s => s.owner === "customer");
  const internalSections = SECTIONS.filter(s => s.owner !== "customer");

  // ── SECTION FILL-RATE SCORING ─────────────────────────────────────────────
  const sectionScores = {
    company: (() => {
      const fields = ["company_name","site_name","country","mine_type","commodity","timezone","uom","shifts_per_day","shift_hours"];
      const filled = fields.filter(f => formData[f]).length;
      return Math.round((filled / fields.length) * 100);
    })(),
    products: soldProducts.length > 0 ? 100 : 0,
    stakeholders: (() => {
      const named = stakeholders.filter(s => s.name && s.role && s.email);
      return named.length >= 3 ? 100 : named.length === 2 ? 70 : named.length === 1 ? 40 : 0;
    })(),
    fleet: (() => {
      const valid = fleet.filter(v => v.make && v.model);
      return valid.length > 0 ? Math.min(100, 30 + valid.length * 10) : 0;
    })(),
    connectivity: (() => {
      const fields = ["wifi_ssid","wifi_security","port_443","lte_coverage"];
      return Math.round((fields.filter(f => formData[f]).length / fields.length) * 100);
    })(),
    operations: (() => {
      const fields = ["speed_loaded","speed_site","idle_threshold_min","avg_payload","cycle_time","fatigue_shift_hrs"];
      return Math.round((fields.filter(f => formData[f]).length / fields.length) * 100);
    })(),
    integrations: (() => {
      const fields = ["fms","cmms","erp"];
      return Math.round((fields.filter(f => formData[f]).length / fields.length) * 100);
    })(),
    documents: (() => {
      const fields = ["doc_fleet_list","doc_site_map","doc_om_manuals","doc_contract"];
      return Math.round((fields.filter(f => formData[f]).length / fields.length) * 100);
    })(),
  };

  // Critical sections that must be complete for go-live
  const criticalSections = {
    fleet: fleet.filter(v => v.make && v.model).length === 0,
    stakeholders: stakeholders.filter(s => s.name && s.role).length < 2,
    connectivity: !formData.wifi_ssid && !formData.lte_coverage,
  };
  const hasCriticalGaps = Object.values(criticalSections).some(Boolean);

  // ── SLACK MISSING DATA REMINDERS ─────────────────────────────────────────
  const sendMissingDataAlert = async (missingItems) => {
    const webhookUrl = import.meta.env.VITE_SLACK_WEBHOOK_URL;
    if (!webhookUrl) return;
    const customerName = formData.company_name || "New Customer";
    const text = [
      `⚠️ *Missing Critical Data — ${customerName}*`,
      `*@amit* — the following is still missing from ${customerName}'s onboarding and is required before SymX can proceed:`,
      missingItems.map(m => `• ${m}`).join("\n"),
      `\n*Action required:* Please contact the customer to collect this information.`,
      `_This reminder will repeat every 48 hours until resolved._`,
    ].join("\n");
    try {
      const endpoint = import.meta.env.DEV ? webhookUrl : "/api/slack";
      if (import.meta.env.DEV) {
        await fetch(webhookUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      } else {
        await fetch("/api/slack", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      }
    } catch(e) {}
  };

  return (
    <div className={`app theme-${theme}`}>
      <style>{STYLES}</style>

      {/* Header */}
      <header className="header" ref={topRef}>
        <div className="header-left">
          {onBack && <button onClick={onBack} style={{ background:"transparent",border:"none",color:"#4a6080",cursor:"pointer",fontSize:13,marginRight:4,fontFamily:"inherit" }}>← Dashboard</button>}
          <div className="logo">S</div>
          <div>
            <div className="logo-name">SymX.AI</div>
            <div className="logo-sub">{isInternal ? "Internal Onboarding Tool" : "Customer Intelligence Onboarding"}</div>
          </div>
          {isInternal && <span style={{ background:"#0c2a1c",color:"#34d399",border:"1px solid #1a4a30",borderRadius:10,fontSize:10,fontWeight:700,padding:"2px 8px",marginLeft:8 }}>SymX Internal</span>}
        </div>
        <div className="header-right">
          {saveIndicator && <span className="save-badge">✓ Saved</span>}
          {session?.name && <span style={{ fontSize:12,color:"var(--text3)" }}>{session.name}</span>}
          <button onClick={toggleTheme} title="Toggle light/dark" style={{ background:"transparent",border:"1px solid var(--border)",color:"var(--text3)",borderRadius:6,padding:"4px 8px",fontSize:14,cursor:"pointer",fontFamily:"inherit" }}>{theme === "dark" ? "☀️" : "🌙"}</button>
          {onLogout && <button onClick={onLogout} style={{ background:"transparent",border:"1px solid var(--border)",color:"var(--text3)",borderRadius:6,padding:"4px 10px",fontSize:11,cursor:"pointer",fontFamily:"inherit" }}>Sign out</button>}
          <div className="progress-badge">{progress}%</div>
        </div>
      </header>

      <div className="layout">
        {/* Sidebar */}
        <nav className="sidebar">
          <div className="nav-group">
            <div className="nav-label">Customer Provides</div>
            {customerSections.map((s, i) => {
              const score = sectionScores[s.id];
              const isCritical = criticalSections[s.id];
              return (
                <button key={s.id}
                  className={`nav-btn ${activeSection === i ? "active" : ""} ${isCritical ? "nav-critical" : ""}`}
                  onClick={() => setActiveSection(i)}>
                  <span className="nav-icon">{s.icon}</span>
                  <span className="nav-text">{s.label}</span>
                  <span className="nav-score-wrap">
                    {isCritical && <span className="nav-warn-dot" title="Critical data missing">⚠</span>}
                    {score !== undefined && (
                      <span className={`nav-score ${score === 100 ? "complete" : score > 0 ? "partial" : "empty"}`}>
                        {score}%
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="nav-group" style={{ borderTop: "1px solid #1a2f4a", paddingTop: 16 }}>
            <div className="nav-label">SymX Internal</div>
            {internalSections.map((s, i) => (
              <button key={s.id}
                className={`nav-btn ${activeSection === customerSections.length + i ? "active" : ""}`}
                onClick={() => setActiveSection(customerSections.length + i)}>
                <span className="nav-icon">{s.icon}</span>
                <span className="nav-text">{s.label}</span>
                {s.team && <span className="nav-team">{s.team}</span>}
              </button>
            ))}
          </div>

          <div className="sidebar-actions">
            {/* Submit button ALWAYS on top, never buried under warnings */}
            {!submitted ? (
              <>
                <button className="btn-submit" onClick={handleSubmit}>
                  ⚡ Submit & Generate
                </button>
                <div className="submit-note">Available at any point — submit now or complete more sections first</div>
                {hasCriticalGaps && (() => {
                  const flags = getActiveRedFlags(formData, fleet, stakeholders);
                  return (
                    <div className="critical-banner">
                      ⚠️ {flags.length} gap{flags.length !== 1?"s":""} detected — form can still be submitted.
                      {flags.length > 0 && (
                        <div style={{ marginTop:6, display:"flex", flexDirection:"column", gap:4 }}>
                          {flags.slice(0,3).map((f,i) => (
                            <div key={i} style={{ fontSize:10, color: f.severity==="High"?"var(--red)":f.severity==="Medium"?"var(--yellow)":"var(--text3)" }}>
                              {f.severity==="High"?"🔴":f.severity==="Medium"?"🟡":"🟢"} {f.missing}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
                {saved && <button className="btn-clear" onClick={() => { clearState(); window.location.reload(); }}>Clear saved data</button>}
              </>
            ) : (
              <>
                <div className={`slack-badge ${slackStatus}`}>
                  <div className="slack-icon">{slackStatus === "sent" ? "✅" : slackStatus === "error" ? "⚠️" : "⏳"}</div>
                  <div className="slack-text">
                    {slackStatus === "sent" ? "Slack notified — Amit, Ajay, Mayank alerted" : slackStatus === "error" ? "Add VITE_SLACK_WEBHOOK_URL in Netlify" : "Sending Slack alert..."}
                  </div>
                </div>
                <button className="btn-submit" style={{ marginTop: 10 }} onClick={() => { setSubmitted(false); setAiOutput(null); setActiveSection(11); }}>
                  ↺ Re-generate Brief
                </button>
              </>
            )}
          </div>
        </nav>

        {/* Content */}
        <main className="content">
        {/* ── SymBot Progress Bar ── */}
        {activeSection < 8 && (
          <SymBotBar progress={progress} sectionScores={sectionScores} />
        )}

          {activeSection === 0  && <SectionCompany data={formData} set={set} sites={session?.sites || []} />}
          {activeSection === 1  && <SectionProducts products={products} toggle={toggleProduct} soldProducts={soldProducts} />}
          {activeSection === 2  && <SectionStakeholders stakeholders={stakeholders} shAdd={shAdd} shSet={shSet} shDel={shDel} isCritical={criticalSections.stakeholders} />}
          {activeSection === 3  && <SectionFleet fleet={fleet} fleetAdd={fleetAdd} fleetSet={fleetSet} fleetDel={fleetDel} fleetDup={fleetDup} handleCSVImport={handleCSVImport} isCritical={criticalSections.fleet} />}
          {activeSection === 4  && <SectionConnectivity data={formData} set={set} mineType={formData.mine_type} isCritical={criticalSections.connectivity} />}
          {activeSection === 5  && <SectionOperations data={formData} set={set} soldProducts={soldProducts} />}
          {activeSection === 6  && <SectionIntegrations data={formData} set={set} />}
          {activeSection === 7  && <SectionDocuments data={formData} set={set} />}
          {activeSection === 8  && <SectionSymXPM data={formData} fleet={fleet} stakeholders={stakeholders} soldProducts={soldProducts} />}
          {activeSection === 9  && <SectionSymXIoT data={formData} fleet={fleet} soldProducts={soldProducts} />}
          {activeSection === 10 && <SectionSymXData data={formData} soldProducts={soldProducts} />}
          {activeSection === 11 && <SectionIntelligence aiOutput={aiOutput} aiLoading={aiLoading} fleet={fleet} stakeholders={stakeholders} soldProducts={soldProducts} formData={formData} slackStatus={slackStatus} />}

          <div className="nav-footer">
            <button className="btn-ghost" onClick={() => setActiveSection(Math.max(0, activeSection - 1))} disabled={activeSection === 0}>← Previous</button>
            {activeSection < SECTIONS.length - 1
              ? <button className="btn-primary" onClick={() => setActiveSection(Math.min(SECTIONS.length - 1, activeSection + 1))}>Next →</button>
              : !submitted && <button className="btn-submit" onClick={handleSubmit}>⚡ Submit & Generate Intelligence</button>
            }
          </div>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="mobile-nav">
        <div className="mobile-nav-inner">
          {[
            { icon:"🏔️", label:"Site",     idx:0 },
            { icon:"🚛", label:"Fleet",    idx:3 },
            { icon:"📡", label:"Connect",  idx:4 },
            { icon:"⚙️", label:"KPIs",     idx:5 },
            { icon:"⚡", label:"Brief",    idx:11 },
          ].map(m => (
            <button key={m.idx} className={`mob-nav-btn ${activeSection===m.idx?"active":""}`} onClick={() => setActiveSection(m.idx)}>
              <span className="mob-nav-icon">{m.icon}</span>
              <span className="mob-nav-label">{m.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

// ── SECTION COMPONENTS ────────────────────────────────────────────────────────

// ── SYMBOT PROGRESS BAR ──────────────────────────────────────────────────────
const SYMBOT_MESSAGES = [
  [0,  "Hi! I'm SymBot 🤖 Let's get your mine connected. Start with your site details."],
  [20, "Good start! Add your fleet next — this is where the ROI model gets specific."],
  [40, "Fleet looking good. Site connectivity is next — don't skip it, Ajay needs this."],
  [60, "Over halfway! Operations KPIs let us calculate your exact savings."],
  [80, "Almost there. Once you submit, we generate your full intelligence brief."],
  [100,"Ready to generate your SymX Intelligence Brief! Hit Submit below."],
];

function SymBotBar({ progress, sectionScores }) {
  const msg = SYMBOT_MESSAGES.reduce((acc, [threshold, text]) => progress >= threshold ? text : acc, SYMBOT_MESSAGES[0][1]);
  return (
    <div className="symbot-bar">
      <span className="symbot-mascot">🤖</span>
      <span className="symbot-msg">{msg}</span>
      <div className="symbot-progress" style={{ minWidth:80 }}>
        <div className="symbot-fill" style={{ width:`${progress}%` }} />
      </div>
      <span style={{ fontSize:11, fontWeight:700, color:"var(--accent)", flexShrink:0 }}>{progress}%</span>
    </div>
  );
}

// ── RED FLAG IMPACT TABLE ─────────────────────────────────────────────────────
// Maps missing data → benefit lost (shown as warning in sidebar and on submit)
const RED_FLAGS = [
  { check: (fd, fl, sh) => fl.filter(v=>v.make).length === 0,
    severity: "High",
    missing: "Fleet list",
    impact: "ROI model cannot be calculated. Hardware scope undefined. Installation cannot be scheduled." },
  { check: (fd) => !fd.wifi_ssid && !fd.lte_coverage,
    severity: "High",
    missing: "Site connectivity",
    impact: "SymX cannot plan AP placement. Deployment may arrive at site blind. Risk of day-1 failure." },
  { check: (fd, fl, sh) => sh.filter(s=>s.name).length < 2,
    severity: "High",
    missing: "Stakeholder contacts",
    impact: "Alert routing and platform access cannot be configured. Training cannot be scheduled." },
  { check: (fd) => !fd.avg_payload,
    severity: "Medium",
    missing: "Average payload",
    impact: "Payload-based ROI uses industry default (180t). Actual saving may be 20–40% different." },
  { check: (fd) => !fd.cycle_time,
    severity: "Medium",
    missing: "Haul cycle time",
    impact: "Productivity ROI uses default (45 min cycle). Trips-per-shift calculation will be approximate." },
  { check: (fd) => !fd.doc_om_manuals,
    severity: "Medium",
    missing: "OEM Manuals",
    impact: "Sensor and CAN protocol mapping will require manual research — adds 2–3 days to configuration." },
  { check: (fd) => !fd.port_443 || fd.port_443 === "unknown",
    severity: "Medium",
    missing: "Firewall port status",
    impact: "Cannot confirm data will flow until Ajay is on-site. Risk of installation day delays." },
  { check: (fd) => !fd.fms,
    severity: "Low",
    missing: "FMS / Dispatch system",
    impact: "Third-party system integration cannot be scoped. May need additional work during go-live." },
];

function getActiveRedFlags(formData, fleet, stakeholders) {
  return RED_FLAGS.filter(rf => rf.check(formData, fleet, stakeholders));
}

function SectionHeader({ icon, title, subtitle, tag }) {
  const cls = { customer: "tag-customer", symx: "tag-symx", ai: "tag-ai" }[tag] || "";
  return (
    <div className="section-header">
      <div className="sh-top">
        <span className="sh-icon">{icon}</span>
        <div>
          <h2 className="sh-title">{title}</h2>
          {tag && <span className={`tag ${cls}`}>{tag === "customer" ? "Customer" : tag === "symx" ? "SymX Internal" : "SymX Intelligence"}</span>}
        </div>
      </div>
      {subtitle && <p className="sh-sub">{subtitle}</p>}
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div className="field">
      <label className="field-label">{label}{required && <span className="req">*</span>}</label>
      {children}
    </div>
  );
}

function Inp({ value, onChange, placeholder, type = "text", ...rest }) {
  return <input className="inp" type={type} value={value || ""} onChange={e => onChange(e.target.value)} placeholder={placeholder} {...rest} />;
}

function Sel({ value, onChange, options, placeholder = "Select..." }) {
  return (
    <select className="inp" value={value || ""} onChange={e => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {options.map(o => typeof o === "string"
        ? <option key={o} value={o}>{o}</option>
        : <option key={o.value} value={o.value}>{o.label}</option>
      )}
    </select>
  );
}

// ── COUNTRY → TIMEZONE / UOM / CURRENCY LOOKUP ───────────────────────────────
const COUNTRY_DATA = {
  "australia":        { tz: "Australia/Perth",      uom: "Metric",   region: "Western Australia" },
  "canada":           { tz: "America/Toronto",       uom: "Metric",   region: "Ontario" },
  "chile":            { tz: "America/Santiago",      uom: "Metric",   region: "" },
  "peru":             { tz: "America/Lima",          uom: "Metric",   region: "" },
  "mexico":           { tz: "America/Mexico_City",   uom: "Metric",   region: "" },
  "brazil":           { tz: "America/Sao_Paulo",     uom: "Metric",   region: "" },
  "colombia":         { tz: "America/Bogota",        uom: "Metric",   region: "" },
  "argentina":        { tz: "America/Argentina/Buenos_Aires", uom: "Metric", region: "" },
  "indonesia":        { tz: "Asia/Jakarta",          uom: "Metric",   region: "" },
  "philippines":      { tz: "Asia/Manila",           uom: "Metric",   region: "" },
  "south africa":     { tz: "Africa/Johannesburg",   uom: "Metric",   region: "" },
  "ghana":            { tz: "Africa/Accra",          uom: "Metric",   region: "" },
  "tanzania":         { tz: "Africa/Dar_es_Salaam",  uom: "Metric",   region: "" },
  "zambia":           { tz: "Africa/Lusaka",         uom: "Metric",   region: "" },
  "democratic republic of congo": { tz: "Africa/Kinshasa", uom: "Metric", region: "" },
  "drc":              { tz: "Africa/Kinshasa",       uom: "Metric",   region: "" },
  "mongolia":         { tz: "Asia/Ulaanbaatar",      uom: "Metric",   region: "" },
  "kazakhstan":       { tz: "Asia/Almaty",           uom: "Metric",   region: "" },
  "india":            { tz: "Asia/Kolkata",          uom: "Metric",   region: "" },
  "united states":    { tz: "America/Denver",        uom: "Imperial", region: "" },
  "usa":              { tz: "America/Denver",        uom: "Imperial", region: "" },
  "finland":          { tz: "Europe/Helsinki",       uom: "Metric",   region: "" },
  "sweden":           { tz: "Europe/Stockholm",      uom: "Metric",   region: "" },
  "norway":           { tz: "Europe/Oslo",           uom: "Metric",   region: "" },
  "russia":           { tz: "Asia/Yekaterinburg",    uom: "Metric",   region: "" },
};

// ── SECTION: COMPANY ──────────────────────────────────────────────────────────
function SectionCompany({ data, set, sites = [] }) {
  const handleCountryChange = (v) => {
    set("country", v);
    const lookup = COUNTRY_DATA[v.toLowerCase().trim()];
    if (lookup) {
      if (!data.timezone) set("timezone", lookup.tz);
      if (!data.uom) set("uom", `Metric (km, kPa, °C, tonnes)`);
      if (!data.city && lookup.region) set("city", lookup.region);
    }
  };

  // Auto-detect timezone from browser if not set
  const autoDetectTz = () => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) set("timezone", tz);
    } catch(e) {}
  };

  return (
    <div>
      <SectionHeader icon="🏔️" title="Company & Site Information" tag="customer"
        subtitle="Operational context that seeds every downstream configuration — timezone, unit of measure, mine type." />
      <div className="card">
        <div className="grid2">
          <Field label="Company / Customer Name" required><Inp value={data.company_name} onChange={v => set("company_name", v)} placeholder="e.g. Fresnillo PLC" /></Field>
          <Field label="Mine / Site Name" required>
            {sites.length > 0 ? (
              <select className="inp" value={data.site_name || ""} onChange={e => set("site_name", e.target.value)}>
                <option value="">Select site...</option>
                {sites.map(s => <option key={s} value={s}>{s}</option>)}
                <option value="__other">Other / New site</option>
              </select>
            ) : (
              <Inp value={data.site_name} onChange={v => set("site_name", v)} placeholder="e.g. Juanicipio" />
            )}
          </Field>
          <Field label="Country" required>
            <Inp value={data.country} onChange={handleCountryChange} placeholder="e.g. Mexico" list="country-list" />
            <datalist id="country-list">
              {Object.keys(COUNTRY_DATA).map(c => <option key={c} value={c.replace(/\b\w/g, l => l.toUpperCase())} />)}
            </datalist>
          </Field>
          <Field label="City / Region"><Inp value={data.city} onChange={v => set("city", v)} placeholder="e.g. Zacatecas" /></Field>
          <Field label={<span>Timezone <button onClick={autoDetectTz} style={{background:"none",border:"none",color:"var(--accent)",cursor:"pointer",fontSize:11,fontFamily:"inherit",padding:0,marginLeft:6}}>⟳ auto-detect</button></span>} required>
            <Inp value={data.timezone} onChange={v => set("timezone", v)} placeholder="Auto-fills when Country is entered" list="tz-list" />
            <datalist id="tz-list">
              {["America/Toronto","America/New_York","America/Denver","America/Los_Angeles","America/Mexico_City","America/Lima","America/Santiago","America/Bogota","America/Sao_Paulo","America/Argentina/Buenos_Aires","Africa/Johannesburg","Africa/Lagos","Africa/Lusaka","Africa/Dar_es_Salaam","Africa/Kinshasa","Asia/Jakarta","Asia/Manila","Asia/Kolkata","Asia/Almaty","Asia/Ulaanbaatar","Australia/Perth","Australia/Sydney","Europe/Helsinki","Europe/Stockholm","Europe/London"].map(t => <option key={t} value={t} />)}
            </datalist>
          </Field>
          <Field label="Unit of Measure" required>
            <Sel value={data.uom} onChange={v => set("uom", v)} options={["Metric (km, kPa, °C, tonnes)","Imperial (miles, PSI, °F, short tons)"]} />
          </Field>
          <Field label="Mine Type" required>
            <Sel value={data.mine_type} onChange={v => set("mine_type", v)} options={["Open Pit","Underground","Both"]} />
          </Field>
          <Field label="Primary Commodity">
            <Sel value={data.commodity} onChange={v => set("commodity", v)} options={["Gold","Copper","Nickel","Silver","Zinc","Iron Ore","Coal","Lithium","Cobalt","Phosphate","Other"]} />
          </Field>
          <Field label="Number of Shifts per Day">
            <Sel value={data.shifts_per_day} onChange={v => set("shifts_per_day", v)} options={["1 shift","2 shifts (day/night)","3 shifts (rotating)"]} />
          </Field>
          <Field label="Shift Duration">
            <Sel value={data.shift_hours} onChange={v => set("shift_hours", v)} options={["8 hours","10 hours","12 hours"]} />
          </Field>
        </div>
        <div className="grid2" style={{ marginTop: 14 }}>
          <Field label="Target Go-Live Date"><input className="inp" type="date" value={data.go_live_date || ""} onChange={e => set("go_live_date", e.target.value)} /></Field>
          <Field label="SymX Implementation Lead">
            <Sel value={data.symx_lead} onChange={v => set("symx_lead", v)} options={SYMX_TEAM_LIST} />
          </Field>
        </div>
      </div>
    </div>
  );
}

// ── SECTION: PRODUCTS ─────────────────────────────────────────────────────────
function SectionProducts({ products, toggle, soldProducts }) {
  return (
    <div>
      <SectionHeader icon="📦" title="Products Purchased" tag="customer"
        subtitle="Select every SymX module in your agreement. This drives hardware scope, data pipeline configuration, and team task lists." />

      {/* Column headers */}
      <div style={{ display:"flex", gap:14, padding:"0 16px", marginBottom:6 }}>
        <div style={{ flex:1, fontSize:10, fontWeight:700, color:"var(--text3)", textTransform:"uppercase", letterSpacing:".05em" }}>Product</div>
        <div style={{ width:220, fontSize:10, fontWeight:700, color:"var(--text3)", textTransform:"uppercase", letterSpacing:".05em" }}>What it does</div>
        <div style={{ width:220, fontSize:10, fontWeight:700, color:"var(--accent)", textTransform:"uppercase", letterSpacing:".05em" }}>Hardware Required</div>
      </div>

      <div className="product-grid">
        {PRODUCTS.map(p => (
          <div key={p.id} className={`product-card ${products[p.id] ? "selected" : ""}`} onClick={() => toggle(p.id)}>
            <div className="pc-check">{products[p.id] ? "✓" : ""}</div>
            <div className="pc-body">
              <div className="pc-name">{p.label}</div>
              <div className="pc-desc">{p.desc}</div>
            </div>
            <div className="pc-hw">
              <div>{p.hw}</div>
              {p.hw_note && <div style={{ marginTop:3, fontSize:10, fontWeight:700, color: p.hw_note.includes("Physical") ? "var(--yellow)" : p.hw_note.includes("Requires") ? "var(--red)" : "var(--text3)" }}>{p.hw_note}</div>}
            </div>
          </div>
        ))}
      </div>
      {soldProducts.length > 0 && (
        <div className="info-box">
          <strong>Scope confirmed:</strong> {soldProducts.map(id => PRODUCTS.find(p => p.id === id)?.label).join(" · ")}
        </div>
      )}
    </div>
  );
}

// ── SECTION: STAKEHOLDERS ─────────────────────────────────────────────────────
function SectionStakeholders({ stakeholders, shAdd, shSet, shDel, isCritical }) {
  return (
    <div>
      <SectionHeader icon="👥" title="Stakeholder Directory" tag="customer"
        subtitle="Everyone who will receive alerts, access dashboards, or be involved in training and go-live. Include your IT contact for firewall/network access." />
      {isCritical && (
        <div className="critical-section-warning">
          ⚠️ <strong>At least 2 stakeholders required</strong> — Operations lead and Maintenance lead minimum. Without this, SymX cannot configure access roles or alert routing. Amit will be reminded on Slack every 48 hours until resolved.
        </div>
      )}
      {stakeholders.map((sh, idx) => (
        <div key={sh.id} className="card" style={{ marginBottom: 12 }}>
          <div className="card-header-row">
            <span className="card-num">Stakeholder {idx + 1}</span>
            {stakeholders.length > 1 && <button className="btn-remove" onClick={() => shDel(sh.id)}>Remove</button>}
          </div>
          <div className="grid3">
            <Field label="Full Name"><Inp value={sh.name} onChange={v => shSet(sh.id, "name", v)} placeholder="Jane Smith" /></Field>
            <Field label="Role / Title">
              <Sel value={sh.role} onChange={v => shSet(sh.id, "role", v)} options={[...STAKEHOLDER_ROLES, "Other"]} />
            </Field>
            <Field label="Email"><Inp type="email" value={sh.email} onChange={v => shSet(sh.id, "email", v)} placeholder="j.smith@mine.com" /></Field>
            <Field label="Mobile / Phone"><Inp value={sh.phone} onChange={v => shSet(sh.id, "phone", v)} placeholder="+1-555-0100" /></Field>
            <Field label="Platform Access Level">
              <Sel value={sh.access} onChange={v => shSet(sh.id, "access", v)} options={[
                { value: "admin", label: "Admin — full access" },
                { value: "manager", label: "Manager — all dashboards, reports" },
                { value: "supervisor", label: "Supervisor — live ops + alerts" },
                { value: "maintenance", label: "Maintenance Lead — health + WO" },
                { value: "operator", label: "Operator — inspect + in-cab" },
                { value: "safety", label: "Safety Officer — inspect + speed" },
                { value: "read_only", label: "Read-Only — reports only" },
              ]} />
            </Field>
            <Field label="Preferred Alert Channel">
              <Sel value={sh.alert_channel} onChange={v => shSet(sh.id, "alert_channel", v)} options={[
                { value: "email", label: "Email" },
                { value: "sms", label: "SMS (if carrier supports)" },
                { value: "in_app", label: "In-App only" },
                { value: "email_sms", label: "Email + SMS" },
                { value: "confluence", label: "Confluence / Wiki notification" },
                { value: "all", label: "All available channels" },
              ]} />
            </Field>
            <Field label="Training Required">
              <Sel value={sh.training} onChange={v => shSet(sh.id, "training", v)} options={[
                { value: "full", label: "Full platform training (all modules)" },
                { value: "ops_only", label: "Operations dashboard only" },
                { value: "maintenance", label: "Maintenance & alerts" },
                { value: "admin", label: "Admin / configuration" },
                { value: "none", label: "No training needed" },
              ]} />
            </Field>
          </div>
        </div>
      ))}
      <button className="btn-add" onClick={shAdd}>+ Add Stakeholder</button>
    </div>
  );
}

// ── SECTION: FLEET (bulk import — CSV + Excel, duplicate, no WiFi password) ──
function SectionFleet({ fleet, fleetAdd, fleetSet, fleetDel, fleetDup, handleCSVImport, isCritical }) {
  const [mode, setMode] = useState("form"); // "form" | "csv"
  const [csvText, setCsvText] = useState("");
  const [csvError, setCsvError] = useState("");
  const fileInputRef = useRef(null);

  const applyCSV = () => {
    setCsvError("");
    const lines = csvText.trim().split("\n");
    if (lines.length < 2) { setCsvError("Need at least a header row and one data row."); return; }
    handleCSVImport(csvText);
    // Check if anything was imported
    setTimeout(() => {
      setMode("form");
      setCsvText("");
    }, 100);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();
    if (ext === "csv") {
      const text = await file.text();
      setCsvText(text);
      setMode("csv");
    } else if (["xlsx","xls","xlsm"].includes(ext)) {
      // Dynamic import SheetJS
      try {
        const XLSX = await import("https://cdn.jsdelivr.net/npm/xlsx@0.18.5/xlsx.mjs");
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_csv(ws);
        setCsvText(rows);
        setMode("csv");
      } catch(err) {
        setCsvError("Failed to read Excel file. Try saving as CSV first.");
      }
    }
    e.target.value = "";
  };

  const downloadTemplate = () => {
    const blob = new Blob([FLEET_CSV_TEMPLATE], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "symx_fleet_template.csv"; a.click();
  };

  return (
    <div>
      <SectionHeader icon="🚛" title="Fleet & Vehicle Inventory" tag="customer"
        subtitle="Every vehicle in scope. Asset ID must match your dispatch/AS400 system exactly — any mismatch corrupts all cycle data." />

      {isCritical && (
        <div className="critical-section-warning">
          ⚠️ <strong>Fleet list is empty.</strong> This is required for hardware scoping, protocol detection, and go-live. Add vehicles below or upload a file. If submitted without this, Amit will receive a Slack reminder every 48 hours until it's provided.
        </div>
      )}

      <div className="toggle-bar">
        <button className={`toggle-btn ${mode === "form" ? "active" : ""}`} onClick={() => setMode("form")}>One at a time</button>
        <button className={`toggle-btn ${mode === "csv" ? "active" : ""}`} onClick={() => setMode("csv")}>Paste CSV</button>
        <button className="toggle-btn" onClick={() => fileInputRef.current?.click()}>⬆ Upload file</button>
        <input ref={fileInputRef} type="file" accept=".csv,.xlsx,.xls,.xlsm" style={{ display:"none" }} onChange={handleFileUpload} />
        <span className="fleet-count">{fleet.filter(v => v.make).length} vehicle{fleet.filter(v => v.make).length !== 1 ? "s" : ""} entered</span>
      </div>

      {mode === "csv" ? (
        <div className="card">
          <div className="csv-header">
            <span style={{ color: "#94a3b8", fontSize: 13 }}>Paste your fleet CSV below, or <button className="link-btn" onClick={downloadTemplate}>download our template</button></span>
          </div>
          <div className="csv-hint">Required columns: <code>make, model</code> — Optional: <code>serial, asset_id, vehicle_type, year, protocol, payload_sensor, tpms</code></div>
          <textarea className="inp csv-area" value={csvText} onChange={e => setCsvText(e.target.value)}
            placeholder={FLEET_CSV_TEMPLATE} rows={10} />
          {csvError && <div className="error-msg">{csvError}</div>}
          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            <button className="btn-primary" onClick={applyCSV}>Import Fleet</button>
            <button className="btn-ghost" onClick={() => setMode("form")}>Cancel</button>
          </div>
        </div>
      ) : (
        <>
          {fleet.map((v, idx) => (
            <div key={v.id} className="card vehicle-card">
              <div className="card-header-row">
                <span className="card-num">Vehicle {idx + 1}</span>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn-micro" onClick={() => fleetDup(v.id)} title="Duplicate (same make/model, new IDs)">Duplicate</button>
                  {fleet.length > 1 && <button className="btn-remove" onClick={() => fleetDel(v.id)}>Remove</button>}
                </div>
              </div>
              <div className="grid3">
                <Field label="OEM / Make" required>
                  <Inp value={v.make} onChange={val => {
                    fleetSet(v.id, "make", val);
                    const spec = lookupMachineSpec(val, v.model, v.vehicle_type);
                    if (spec?.protocol && !v.protocol) fleetSet(v.id, "protocol", spec.protocol);
                  }} placeholder="e.g. Caterpillar" list={`make-list-${v.id}`} />
                  <datalist id={`make-list-${v.id}`}>
                    {["Caterpillar","Komatsu","Sandvik","Epiroc","Liebherr","BelAZ","Hitachi","Volvo","Terex"].map(m => <option key={m} value={m} />)}
                  </datalist>
                </Field>
                <Field label="Model">
                  <Inp value={v.model} onChange={val => {
                    fleetSet(v.id, "model", val);
                    const spec = lookupMachineSpec(v.make, val, v.vehicle_type);
                    if (spec?.protocol) fleetSet(v.id, "protocol", spec.protocol);
                  }} placeholder="e.g. 793F" />
                </Field>
                <Field label="Serial Number"><Inp value={v.serial} onChange={val => fleetSet(v.id, "serial", val)} placeholder="e.g. CAT793F-00123" /></Field>
                <Field label="Asset / Unit ID (must match dispatch system)"><Inp value={v.asset_id} onChange={val => fleetSet(v.id, "asset_id", val)} placeholder="e.g. HT-047" /></Field>
                <Field label="Vehicle Type"><Sel value={v.vehicle_type} onChange={val => fleetSet(v.id, "vehicle_type", val)} options={VEHICLE_TYPES} /></Field>
                <Field label="Year"><Inp value={v.year} onChange={val => fleetSet(v.id, "year", val)} placeholder="e.g. 2019" /></Field>
                <Field label="CAN / Telemetry Protocol (auto-filled from OEM + Model)"><Sel value={v.protocol} onChange={val => fleetSet(v.id, "protocol", val)} options={PROTOCOLS} placeholder="Auto-detected or select..." /></Field>
                <Field label="Payload Sensor?">
                  <Sel value={v.payload_sensor} onChange={val => fleetSet(v.id, "payload_sensor", val)} options={[{value:"yes_oem",label:"Yes — OEM system"},{value:"yes_third",label:"Yes — 3rd party"},{value:"no",label:"No"}]} />
                </Field>
                <Field label="Existing TPMS?">
                  <Sel value={v.tpms} onChange={val => fleetSet(v.id, "tpms", val)} options={[{value:"yes",label:"Yes"},{value:"no",label:"No"}]} />
                </Field>
              </div>
              {/* OEM Manual: link + upload + diagnostic photo */}
              <div className="grid2" style={{ marginTop:10 }}>
                <Field label="OEM Manual — link or note">
                  <Inp value={v.manual_url} onChange={val => fleetSet(v.id, "manual_url", val)} placeholder="https://... or 'will email separately'" />
                </Field>
                <Field label="OEM Manual — upload file (PDF, max 5MB)">
                  <label style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer" }}>
                    <div className="upload-btn">📄 {v.manual_file ? `✓ ${v.manual_file_name || "Uploaded"}` : "Choose PDF"}</div>
                    <input type="file" accept=".pdf,.doc,.docx" style={{ display:"none" }}
                      onChange={e => {
                        const file = e.target.files[0]; if (!file) return;
                        if (file.size > 5*1024*1024) { alert("Max 5MB. Use link instead."); return; }
                        const r = new FileReader(); r.onload = () => { fleetSet(v.id, "manual_file", r.result); fleetSet(v.id, "manual_file_name", file.name); }; r.readAsDataURL(file);
                      }} />
                  </label>
                </Field>
              </div>
              <Field label="📸 Diagnostic port photo — helps SymX confirm CAN connector type (tap camera icon on mobile)">
                <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
                  <label style={{ cursor:"pointer" }}>
                    <div className="upload-btn">📷 Take / Upload Photo</div>
                    <input type="file" accept="image/*" capture="environment" style={{ display:"none" }}
                      onChange={e => { const file = e.target.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => fleetSet(v.id, "diag_photo", r.result); r.readAsDataURL(file); }} />
                  </label>
                  {v.diag_photo && (
                    <div style={{ position:"relative" }}>
                      <img src={v.diag_photo} alt="Diag port" style={{ width:80, height:60, objectFit:"cover", borderRadius:6, border:"1px solid var(--border)" }} />
                      <button onClick={() => fleetSet(v.id, "diag_photo", null)} style={{ position:"absolute",top:-6,right:-6,width:18,height:18,borderRadius:"50%",background:"var(--red)",border:"none",color:"white",fontSize:10,cursor:"pointer" }}>✕</button>
                    </div>
                  )}
                </div>
              </Field>
            </div>
          ))}
          <button className="btn-add" onClick={fleetAdd}>+ Add Vehicle</button>
        </>
      )}
    </div>
  );
}

// ── SECTION: CONNECTIVITY (WiFi password field removed) ───────────────────────
function SectionConnectivity({ data, set, mineType, isCritical }) {
  const isUG = mineType === "Underground" || mineType === "Both";
  return (
    <div>
      <SectionHeader icon="📡" title="Site Connectivity" tag="customer"
        subtitle="SymX supports WiFi Mesh (HaLow 1km), LTE, BLE, and Satellite. Help us understand your current infrastructure so we plan the right stack before arriving on-site." />
      {isCritical && (
        <div className="critical-section-warning">
          ⚠️ <strong>No connectivity information provided.</strong> WiFi SSID or LTE coverage is required for SymX to plan the connectivity solution. Without this, hardware cannot be configured before installation. Amit will be reminded on Slack until this is completed.
        </div>
      )}
      <div className="card">
        <div className="card-section-title">📶 Wi-Fi / Network</div>
        <div className="grid2">
          <Field label="Primary Wi-Fi SSID (name only — no password needed here)">
            <Inp value={data.wifi_ssid} onChange={v => set("wifi_ssid", v)} placeholder="e.g. MINE_OPERATIONS_NET" />
          </Field>
          <Field label="Wi-Fi Security Protocol">
            <Sel value={data.wifi_security} onChange={v => set("wifi_security", v)} options={["WPA2 Personal","WPA3","WPA2 Enterprise / 802.1X","Certificate-based","Open (no auth)","No existing Wi-Fi"]} />
          </Field>
          <Field label="Number of Access Points (approx.)">
            <Inp value={data.ap_count} onChange={v => set("ap_count", v)} placeholder="e.g. 12" />
          </Field>
        </div>
        <Field label="Coverage zones — describe where WiFi is available and where it is NOT (be specific)">
          <textarea className="inp" rows={3} value={data.ap_zones_text || ""} onChange={e => set("ap_zones_text", e.target.value)}
            placeholder="e.g. WiFi covers workshop, fuel bay, and first 2km of main haul road. No coverage on ramp below Level 3 or near crusher area." />
          <div style={{ fontSize:11, color:"var(--text4)", marginTop:4 }}>Include partial coverage — many haul roads have WiFi on some sections. Ajay will use this to plan AP placement before arriving on-site.</div>
        </Field>
        <div className="info-box" style={{ marginTop: 12 }}>
          <strong>🔐 Credentials:</strong> WiFi passwords and network credentials should be shared securely — your SymX implementation lead will request these via an encrypted channel before installation, not through this form.
        </div>
      </div>
      <div className="card">
        <div className="card-section-title">🔥 Firewall & Ports</div>
        <div className="grid2">
          <Field label="HTTPS (443) outbound approved?">
            <Sel value={data.port_443} onChange={v => set("port_443", v)} options={[{value:"yes",label:"Yes — approved"},{value:"pending",label:"Pending IT approval"},{value:"no",label:"No — blocked"},{value:"unknown",label:"Unknown — need to check"}]} />
          </Field>
          <Field label="MQTT (1883/8883) outbound approved?">
            <Sel value={data.port_mqtt} onChange={v => set("port_mqtt", v)} options={[{value:"yes",label:"Yes — approved"},{value:"pending",label:"Pending IT approval"},{value:"no",label:"No — blocked"},{value:"unknown",label:"Unknown — need to check"}]} />
          </Field>
          <Field label="IT Contact Name"><Inp value={data.it_contact_name} onChange={v => set("it_contact_name", v)} placeholder="Network admin name" /></Field>
          <Field label="IT Contact Email"><Inp type="email" value={data.it_contact_email} onChange={v => set("it_contact_email", v)} placeholder="it@mine.com" /></Field>
        </div>
      </div>
      <div className="card">
        <div className="card-section-title">📱 Cellular / LTE</div>
        <div className="grid2">
          <Field label="LTE coverage on site?">
            <Sel value={data.lte_coverage} onChange={v => set("lte_coverage", v)} options={["Full coverage (all zones)","Partial (surface only)","Minimal / spotty","No cellular on site"]} />
          </Field>
          <Field label="LTE Carrier / Provider"><Inp value={data.lte_carrier} onChange={v => set("lte_carrier", v)} placeholder="e.g. Rogers, Telstra, Claro" /></Field>
        </div>
        {isUG && (
          <Field label="Underground: GPS-denied zones identified on ramp layout?">
            <Sel value={data.ug_gps_denied} onChange={v => set("ug_gps_denied", v)} options={["Yes — zones marked on ramp map","Yes — identified but not yet mapped","Not yet assessed"]} />
          </Field>
        )}
      </div>
    </div>
  );
}

// ── SECTION: OPERATIONS ───────────────────────────────────────────────────────
const KPI_SUGGESTIONS = {
  speed_loaded: { value: "40", unit: "km/h", note: "SymX default — haul truck loaded" },
  speed_empty: { value: "55", unit: "km/h", note: "SymX default — haul truck empty" },
  speed_site: { value: "30", unit: "km/h", note: "SymX default — site-wide" },
  idle_threshold_min: { value: "15", unit: "min", note: "SymX default — idling alert" },
  idle_rpm: { value: "600–900", unit: "RPM", note: "SymX default — diesel idle band" },
  avg_payload: { value: "", note: "Required — from vehicle spec sheet" },
  cycle_time: { value: "", note: "Required — measure on-site" },
  trips_per_shift: { value: "6", unit: "trips", note: "SymX default — typical 12hr shift" },
};

function SectionOperations({ data, set, soldProducts }) {
  const [suggestedApplied, setSuggestedApplied] = useState(false);

  const applyDefaults = () => {
    Object.entries(KPI_SUGGESTIONS).forEach(([k, v]) => {
      if (!data[k] && v.value) set(k, v.value);
    });
    setSuggestedApplied(true);
  };

  const hasSuggestions = Object.entries(KPI_SUGGESTIONS).some(([k, v]) => !data[k] && v.value);

  return (
    <div>
      <SectionHeader icon="⚙️" title="Operations & KPI Thresholds" tag="customer"
        subtitle="These parameters seed the master algorithm. Fill what you know — SymX will suggest industry defaults for the rest." />

      {hasSuggestions && !suggestedApplied && (
        <div className="suggest-banner">
          <div>
            <strong>⚡ SymX can pre-fill industry defaults</strong> for speed limits, idling thresholds, and trip targets based on 18 years of mining deployments. You can override any value.
          </div>
          <button className="btn-suggest" onClick={applyDefaults}>Apply SymX Defaults</button>
        </div>
      )}
      {suggestedApplied && (
        <div className="info-box" style={{ marginBottom: 14 }}>
          ✓ <strong>SymX defaults applied</strong> — shown in <span style={{ color: "#c084fc" }}>purple</span>. Override any value with your site-specific figure. Amit will verify on the site readiness call.
        </div>
      )}

      <div className="card">
        <div className="card-section-title">🚦 Speed & Idling</div>
        <div className="grid3">
          <SuggestedField label="Max speed — loaded" fieldKey="speed_loaded" data={data} set={set} placeholder="e.g. 40 km/h" suggestion={KPI_SUGGESTIONS.speed_loaded} />
          <SuggestedField label="Max speed — empty" fieldKey="speed_empty" data={data} set={set} placeholder="e.g. 55 km/h" suggestion={KPI_SUGGESTIONS.speed_empty} />
          <SuggestedField label="Site-wide speed limit" fieldKey="speed_site" data={data} set={set} placeholder="e.g. 30 km/h" suggestion={KPI_SUGGESTIONS.speed_site} />
          <SuggestedField label="Idling threshold (minutes)" fieldKey="idle_threshold_min" data={data} set={set} placeholder="e.g. 15" suggestion={KPI_SUGGESTIONS.idle_threshold_min} />
          <SuggestedField label="Idling RPM range" fieldKey="idle_rpm" data={data} set={set} placeholder="e.g. 600–900 RPM" suggestion={KPI_SUGGESTIONS.idle_rpm} />
        </div>
      </div>

      <div className="card">
        <div className="card-section-title">⚖️ Payload & Trip</div>
        <div className="grid2">
          <Field label="Average payload per haul truck (tonnes)" required><Inp value={data.avg_payload} onChange={v => set("avg_payload", v)} placeholder="e.g. 180 — from vehicle spec" /></Field>
          <Field label="Truck tare weight (tonnes)"><Inp value={data.tare_weight} onChange={v => set("tare_weight", v)} placeholder="e.g. 155" /></Field>
          <SuggestedField label="Expected trips per shift" fieldKey="trips_per_shift" data={data} set={set} placeholder="e.g. 6" suggestion={KPI_SUGGESTIONS.trips_per_shift} />
          <Field label="Average haul cycle time (minutes)" required><Inp value={data.cycle_time} onChange={v => set("cycle_time", v)} placeholder="e.g. 45" /></Field>
          <Field label="Trucks per loader / excavator"><Inp value={data.trucks_per_loader} onChange={v => set("trucks_per_loader", v)} placeholder="e.g. 3" /></Field>
        </div>
        <Field label="How does your site define a 'productive' trip?">
          <textarea className="inp" rows={2} value={data.productive_definition || ""} onChange={e => set("productive_definition", e.target.value)} placeholder="e.g. Loaded haul from loading point to primary crusher dump — excludes spotting and waiting time" />
        </Field>
      </div>

      {/* Fatigue & Operator Behavior — always shown */}
      <div className="card" style={{ borderColor: "#4a2a6a" }}>
        <div className="card-section-title" style={{ color: "#c084fc" }}>👁 Operator Behavior & Fatigue Monitoring</div>
        <div style={{ fontSize: 12, color: "#64748b", marginBottom: 14, lineHeight: 1.6 }}>
          SymX monitors operator behavior in real time — gear selection, harsh braking, speeding, and fatigue proxy indicators (speed degradation after extended shifts). These thresholds seed the alert engine.
        </div>
        <div className="grid2">
          <Field label="Shift length before fatigue alert (hours)">
            <Sel value={data.fatigue_shift_hrs} onChange={v => set("fatigue_shift_hrs", v)}
              options={[{value:"8",label:"8 hours"},{value:"10",label:"10 hours (recommended)"},{value:"12",label:"12 hours"}]} />
          </Field>
          <Field label="Speed reduction fatigue proxy (% drop triggers alert)">
            <Sel value={data.fatigue_speed_drop} onChange={v => set("fatigue_speed_drop", v)}
              options={[{value:"5",label:"5% drop"},{value:"10",label:"10% drop (SymX default)"},{value:"15",label:"15% drop"}]} />
          </Field>
          <Field label="Harsh braking threshold (deceleration g-force)">
            <Sel value={data.harsh_brake_g} onChange={v => set("harsh_brake_g", v)}
              options={[{value:"0.3",label:"0.3g (sensitive)"},{value:"0.4",label:"0.4g (SymX default)"},{value:"0.5",label:"0.5g (relaxed)"}]} />
          </Field>
          <Field label="Over-RPM threshold (engine red-line warning)">
            <Inp value={data.over_rpm} onChange={v => set("over_rpm", v)} placeholder="e.g. 2200 RPM" />
          </Field>
        </div>
        <Field label="Additional operator behavior concerns at this site">
          <textarea className="inp" rows={2} value={data.behavior_notes || ""} onChange={e => set("behavior_notes", e.target.value)}
            placeholder="e.g. Ramp grade speeding, underground near-miss history, specific gear compliance requirements..." />
        </Field>
      </div>

      {soldProducts.includes("x_tires") && (
        <div className="card">
          <div className="card-section-title">🔧 Tyre Specs — X.Tires</div>
          <div className="grid2">
            <Field label="Primary haul truck tire make"><Inp value={data.tire_make} onChange={v => set("tire_make", v)} placeholder="e.g. Bridgestone, Michelin, Yokohama" /></Field>
            <Field label="Tire size / spec"><Inp value={data.tire_size} onChange={v => set("tire_size", v)} placeholder="e.g. 40.00R57" /></Field>
            <Field label="Cold inflation — front axle (PSI or kPa)"><Inp value={data.tire_pressure_front} onChange={v => set("tire_pressure_front", v)} placeholder="e.g. 90 PSI" /></Field>
            <Field label="Cold inflation — rear axle (PSI or kPa)"><Inp value={data.tire_pressure_rear} onChange={v => set("tire_pressure_rear", v)} placeholder="e.g. 80 PSI" /></Field>
          </div>
        </div>
      )}
    </div>
  );
}

// Suggested field — shows purple border + tag if auto-filled by SymX
function SuggestedField({ label, fieldKey, data, set, placeholder, suggestion }) {
  const isSymxFilled = data[fieldKey] === suggestion.value && suggestion.value;
  return (
    <div className="field">
      <label className="field-label">
        {label}
        {isSymxFilled && <span className="symx-tag">⚡ SymX default</span>}
      </label>
      <input
        className={`inp ${isSymxFilled ? "inp-suggested" : ""}`}
        value={data[fieldKey] || ""}
        onChange={e => set(fieldKey, e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

// ── SECTION: INTEGRATIONS ─────────────────────────────────────────────────────
function SectionIntegrations({ data, set }) {
  return (
    <div>
      <SectionHeader icon="🔗" title="Existing Systems & Integrations" tag="customer"
        subtitle="SymX reads from and writes to your existing stack. Tell us what's in place — we'll build the bridges." />
      <div className="card">
        <div className="grid2">
          <Field label="Fleet Management / Dispatch System (FMS)">
            <Sel value={data.fms} onChange={v => set("fms", v)} options={["Caterpillar MineStar","Wenco","Modular Mining","Hexagon MineProtect","Micromine","Deswik","RPMGlobal","Manual Radio","None","Other — specify below"]} />
          </Field>
          <Field label="CMMS / Maintenance System">
            <Sel value={data.cmms} onChange={v => set("cmms", v)} options={["SAP PM","IBM Maximo","Pronto","JDE","Oracle eAM","Infor EAM","AssetPlanner","Fiix","Excel / Manual","None","Other — specify below"]} />
          </Field>
          <Field label="ERP System">
            <Sel value={data.erp} onChange={v => set("erp", v)} options={["SAP S/4HANA","Oracle ERP","JDE","Infor ERP","Microsoft Dynamics","Custom-built","Excel / Manual","None","Other — specify below"]} />
          </Field>
          <Field label="Production System (AS400, Deswik, etc.)"><Inp value={data.production_system} onChange={v => set("production_system", v)} placeholder="e.g. AS400, Deswik, Surpac" /></Field>
          <Field label="Fuel Management"><Inp value={data.fuel_system} onChange={v => set("fuel_system", v)} placeholder="e.g. WEX, OPW, manual" /></Field>
          <Field label="Safety / Incident System"><Inp value={data.safety_system} onChange={v => set("safety_system", v)} placeholder="e.g. MyOSH, Intelex, Cority" /></Field>
        </div>
        <Field label="Any custom KPIs or report formats SymX should configure?">
          <textarea className="inp" rows={2} value={data.custom_kpis || ""} onChange={e => set("custom_kpis", e.target.value)} placeholder="Describe any KPIs or report formats not in standard SymX products..." />
        </Field>
        <Field label="Does SymX need to send data to any external system?">
          <textarea className="inp" rows={2} value={data.outbound_integrations || ""} onChange={e => set("outbound_integrations", e.target.value)} placeholder="e.g. Daily production summary → SAP BW via REST API" />
        </Field>
      </div>
    </div>
  );
}

// ── SECTION: DOCUMENTS ────────────────────────────────────────────────────────
function SectionDocuments({ data, set }) {
  const docs = [
    { key: "doc_fleet_list",   label: "Fleet List / Asset Register (Excel or CSV)", note: "Vehicle ID, make, model, serial" },
    { key: "doc_site_map",     label: "Site Map / Mine Layout (PDF or CAD)",         note: "Geo-fenced zones, AP locations" },
    { key: "doc_om_manuals",   label: "OEM Manuals — primary vehicle models (PDF)",  note: "AI extracts full sensor & protocol lists" },
    { key: "doc_work_orders",  label: "Historical Work Orders — last 12 months",     note: "Required for X.Parts health model training" },
    { key: "doc_contract",     label: "Contract / Purchase Order Reference",         note: "For billing milestone and go-live sign-off" },
    { key: "doc_network_diagram", label: "Network / AP Diagram",                    note: "SSID, AP locations, coverage zones" },
  ];
  return (
    <div>
      <SectionHeader icon="📄" title="Documents & Manuals" tag="customer"
        subtitle="Share links or confirm documents will be emailed. OEM manuals are parsed by SymX to extract the full sensor list and communication protocols for each machine." />
      <div className="card">
        <div className="ai-note">⚡ SymX reads OEM manuals and extracts sensor lists, CAN protocol maps, and maintenance intervals — automatically. Paste a link or confirm email delivery.</div>
        {docs.map(d => (
          <div key={d.key} className="doc-row">
            <div className="doc-info">
              <div className="doc-label">{d.label}</div>
              <div className="doc-note">{d.note}</div>
            </div>
            <Inp value={data[d.key]} onChange={v => set(d.key, v)} placeholder="https://... or 'will email separately'" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SECTION: SYMX PM (product-scoped tasks) ───────────────────────────────────
function SectionSymXPM({ data, fleet, stakeholders, soldProducts }) {
  const fleetCount = fleet.filter(v => v.make).length;
  const hardStops = [
    { item: "Wi-Fi SSID and AP coverage map confirmed by IT lead", ok: !!data.wifi_ssid },
    { item: "Complete fleet list with asset IDs matching dispatch system", ok: fleetCount > 0 },
    { item: "Site map with geo-fenced zones provided", ok: !!data.doc_site_map },
    { item: "HTTPS (443) outbound confirmed open", ok: data.port_443 === "yes" },
    { item: "Signed SOW / Purchase Order reference received", ok: !!data.doc_contract },
    { item: "Named IT contact confirmed for firewall access", ok: !!data.it_contact_email },
    { item: "Stakeholder directory complete (minimum: Operations + Maintenance + IT)", ok: stakeholders.filter(s => s.name).length >= 3 },
  ];
  return (
    <div>
      <SectionHeader icon="📋" title="PM & Installation — Amit" tag="symx"
        subtitle="Auto-generated task list based on submitted customer data. Hard-stops must all be green before mobilisation." />
      <div className="card danger-card">
        <div className="card-section-title" style={{ color: "#f87171" }}>⛔ Hard-Stop Criteria — installation CANNOT proceed if any of these are missing</div>
        {hardStops.map((h, i) => (
          <div key={i} className={`hard-stop-row ${h.ok ? "ok" : "missing"}`}>
            <div className="hs-icon">{h.ok ? "✓" : "!"}</div>
            <span>{h.item}</span>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-section-title">📦 Hardware Scope (derived)</div>
        <div className="scope-grid">
          {soldProducts.includes("x_machines") && <div className="scope-card"><div className="scope-num">{fleetCount}</div><div className="scope-label">Symbot devices</div></div>}
          {soldProducts.includes("x_tires") && <div className="scope-card"><div className="scope-num">{fleetCount * 6}</div><div className="scope-label">TPMS sensors (est. 6/truck)</div></div>}
          {soldProducts.includes("x_dispatch") && data.mine_type === "Underground" && <div className="scope-card warning"><div className="scope-num">TBD</div><div className="scope-label">BLE beacons — qty after ramp review</div></div>}
          {soldProducts.includes("x_inspect") && <div className="scope-card"><div className="scope-num">{stakeholders.filter(s => s.role?.toLowerCase().includes("operator")).length || "TBD"}</div><div className="scope-label">Mobile devices (operators)</div></div>}
        </div>
      </div>
      <div className="card">
        <div className="card-section-title">🗓 Site Readiness Checklist</div>
        {["Schedule site readiness call — CS lead, Impl. lead, customer IT, operations","Confirm installer PPE requirements and site induction / safety orientation","Arrange underground escort if applicable","Confirm vehicle availability schedule for installation week","Send hardware shipping confirmation with tracking","Confirm OEM electrical diagrams available for each truck make/model","Book installation mobilisation flight and accommodation","Named contacts confirmed: IT (firewall), Operations (access scheduling), Maintenance (vehicle access)"].map((t, i, arr) => (
          <div key={i} className="checklist-row" style={{ borderBottom: i < arr.length - 1 ? "1px solid #1a2f4a" : "none" }}>
            <input type="checkbox" className="check" />
            <span>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SECTION: SYMX IOT (protocol-scoped) ───────────────────────────────────────
function SectionSymXIoT({ data, fleet, soldProducts }) {
  const protocols = [...new Set(fleet.filter(v => v.protocol).map(v => v.protocol))];
  const hasUG = data.mine_type === "Underground" || data.mine_type === "Both";

  // Only show tasks relevant to sold products
  const tasks = [
    { task: "Verify latest firmware version on all Symbot devices before site deployment", products: ["x_machines","x_tires","x_dispatch"] },
    { task: "Configure CAN/J1939 parameters per vehicle make/model: RPM, speed, fuel, coolant, oil pressure, engine hours, DTCs", products: ["x_machines"] },
    { task: "Send test MQTT V2 Symbot message to sensors/{customer_code}/symbotTest — verify in S3 raw bucket", products: ["x_machines"] },
    { task: "Verify ingestdecodefanout Lambda ran successfully for test message", products: ["x_machines"] },
    { task: "Whitelist Symbot MAC addresses with customer IT if required by network policy", products: ["x_machines","x_tires"] },
    { task: "Update TPMS sensor firmware and set baseline pressure thresholds per tire spec", products: ["x_tires"] },
    { task: "Install BLE beacons at all underground intersections, loading/dumping points, ramps, parking bays", products: ["x_dispatch"], condition: hasUG },
    { task: "Verify GPS lock at all surface mine zones and haul roads", products: ["x_dispatch"], condition: !hasUG || data.mine_type === "Both" },
    { task: "Confirm HTTPS (443) and MQTT outbound ports open — run port test from device on-site", products: ["x_machines","x_tires","x_dispatch"] },
    { task: "Test data latency: device → dashboard. Target: <2 min lag on live dashboard", products: ["x_machines"] },
    { task: "Validate Wi-Fi AP coverage at all key sync points: loading, dump, workshop, haul road, fuel bay", products: ["x_machines","x_tires","x_dispatch","x_inspect"] },
    { task: "Confirm X.Inspect app installed on all operator mobile devices — verify version", products: ["x_inspect"] },
    { task: "Test photo capture and upload from mine site environment on all operator devices", products: ["x_inspect"] },
  ].filter(t => {
    if (t.condition === false) return false;
    return t.products.some(p => soldProducts.includes(p));
  });

  return (
    <div>
      <SectionHeader icon="🔌" title="IoT, Firmware & Connectivity — Amit + Ajaypal" tag="symx"
        subtitle="Hardware configuration, firmware validation, and connectivity verification — scoped to purchased products only." />
      {protocols.length > 0 && (
        <div className="card purple-card">
          <div className="card-section-title" style={{ color: "#c084fc" }}>🔬 Detected Protocols — from fleet submission</div>
          <div className="tag-row">
            {protocols.map(p => <span key={p} className="tag tag-ai">{PROTOCOLS.find(x => x.value === p)?.label || p}</span>)}
          </div>
          <div style={{ marginTop: 10, fontSize: 12, color: "#64748b" }}>
            Ajay to configure CAN decoders for each detected protocol. OEM Proprietary CAN may require manufacturer documentation or a reverse-engineering pass before installation.
          </div>
        </div>
      )}
      <div className="card">
        <div className="card-section-title">✅ Task Checklist</div>
        {tasks.map((t, i) => (
          <div key={i} className="checklist-row" style={{ borderBottom: i < tasks.length - 1 ? "1px solid #1a2f4a" : "none" }}>
            <input type="checkbox" className="check" />
            <span>{t.task}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SECTION: SYMX DATA (product-scoped) ───────────────────────────────────────
function SectionSymXData({ data, soldProducts }) {
  const dataTasks = [
    { task: "Add customer short code to config/deployment/deployment-prod.json — raise Terraform IAC PR", products: null },
    { task: "Add customer to airflow/dags/common/customer_list.py — raise PR, review all config parameters", products: null },
    { task: "Redeploy app-db sync Lambda TWICE: (1) dev; (2) prod with release — merge auto-generated deployment PR", products: null },
    { task: "Manually trigger DTC job and other DAGs if stuck on first run after customer add", products: null },
    { task: "Create new customer account in 4Sight — enable ONLY purchased modules", products: null },
    { task: "Create user accounts for all stakeholders — set correct roles per persona", products: null },
    { task: "Add customer to master_algo/config.py — configure all site parameters", products: ["x_machines"] },
    { task: "Update curated.kpi_thresholds in Athena: over-speed, idling, productivity, payload thresholds", products: ["x_machines"] },
    { task: "Input geo-fenced zone coordinates: dump (primary/secondary/waste), loading, waiting, parking", products: ["x_machines","x_dispatch"] },
    { task: "Configure speed limits per road stretch for accurate over-speed detection", products: ["x_machines"] },
    { task: "Map all sensor tags to standard SymX schema per vehicle model — validate speed, RPM, engine hours, fuel, coolant, oil pressure", products: ["x_machines"] },
    { task: "Configure work order data feed (API or manual upload) — map customer WO fields to X.Parts schema", products: ["x_parts"] },
    { task: "Set per-tire pressure thresholds (warning/critical) and temperature thresholds per tire spec", products: ["x_tires"] },
    { task: "Build custom pre-shift inspection checklist from customer requirements collected in Prerequisites", products: ["x_inspect"] },
    { task: "Configure dispatch zones (loading, dumping, haul routes, parking) in X.Dispatch", products: ["x_dispatch"] },
    { task: "Trigger autorulecreation Lambda (dev + prod) to create standard alert rules", products: null },
    { task: "Create report schedules in Terraform IaC — set correct delivery time per shift schedule", products: null },
  ].filter(t => !t.products || t.products.some(p => soldProducts.includes(p)));

  const validationTasks = [
    { label: "X.Machines", task: "Confirm telemetry KPIs (speed, RPM, engine hours, idling, trips) flowing — cross-check ground truth", product: "x_machines" },
    { label: "X.Parts",    task: "Work orders visible, health scores generating for all assets, DTCs captured", product: "x_parts" },
    { label: "X.Tires",    task: "All TPMS sensors reporting, pressure cross-checked with handheld gauge (±2 PSI), tire life predictions visible", product: "x_tires" },
    { label: "X.Inspect",  task: "Test inspection records and photos visible in dashboard", product: "x_inspect" },
    { label: "X.Dispatch", task: "Live truck positions correct, trip records complete, zone assignments accurate", product: "x_dispatch" },
  ].filter(t => soldProducts.includes(t.product));

  return (
    <div>
      <SectionHeader icon="🧱" title="Data Engineering & Pipelines — Mayank" tag="symx"
        subtitle="Platform configuration, master algorithm setup, and X.Radar validation — scoped to purchased products only." />
      <div className="card">
        <div className="card-section-title">🚀 Configuration Tasks ({dataTasks.length} items)</div>
        {dataTasks.map((t, i) => (
          <div key={i} className="checklist-row" style={{ borderBottom: i < dataTasks.length - 1 ? "1px solid #1a2f4a" : "none" }}>
            <input type="checkbox" className="check" />
            <span className="mono-task">{t.task}</span>
          </div>
        ))}
      </div>
      {validationTasks.length > 0 && (
        <div className="card">
          <div className="card-section-title">🔬 X.Radar Validation Sign-Off</div>
          {validationTasks.map((t, i) => (
            <div key={i} className="checklist-row" style={{ borderBottom: i < validationTasks.length - 1 ? "1px solid #1a2f4a" : "none" }}>
              <input type="checkbox" className="check" />
              <span><strong style={{ color: "#60a5fa" }}>{t.label}:</strong> {t.task}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── SECTION: INTELLIGENCE ─────────────────────────────────────────────────────
function SectionIntelligence({ aiOutput, aiLoading, fleet, stakeholders, soldProducts, formData, slackStatus }) {
  if (aiLoading) return (
    <div className="ai-loading">
      <div className="ai-spinner">⚡</div>
      <h2>Generating Intelligence Brief</h2>
      <p>SymX is reading fleet data, mapping stakeholders, detecting protocols, and calculating ROI...</p>
      <div className="loading-steps">
        {["Analysing fleet for CAN/J1939 protocol detection...","Building org chart from stakeholder data...","Assessing connectivity and infrastructure gaps...","Calculating ROI — fuel, tires, productivity, fatigue...","Assigning tasks to Amit, Ajay, and Mayank..."].map((m, i) => (
          <div key={i} className="loading-step" style={{ animationDelay: `${i * 0.5}s` }}>{m}</div>
        ))}
      </div>
    </div>
  );

  if (!aiOutput) return (
    <div className="ai-empty">
      <div style={{ fontSize: 48 }}>⚡</div>
      <h3>Submit the form to generate the SymX Intelligence Brief</h3>
      <p>Complete the customer sections, then click "Submit & Generate" — available at any time</p>
    </div>
  );

  if (aiOutput.error) return (
    <div className="card" style={{ borderColor:"var(--red)" }}>
      <div style={{ color:"var(--red)", fontWeight:700, marginBottom:8 }}>⚠️ Intelligence Brief — Generation Failed</div>
      <div style={{ color:"var(--text2)", fontSize:13, lineHeight:1.6, marginBottom:12 }}>{aiOutput.message}</div>
      <div style={{ background:"var(--bg2)", border:"1px solid var(--border)", borderRadius:8, padding:"10px 14px", fontSize:12, color:"var(--text3)" }}>
        <strong>Diagnosis checklist:</strong>
        <div style={{ marginTop:6, display:"flex", flexDirection:"column", gap:4 }}>
          <div>1. Netlify → Site config → Environment variables → confirm <code>ANTHROPIC_API_KEY</code> is set</div>
          <div>2. Netlify → Deploys → trigger a fresh deploy after adding the key</div>
          <div>3. Netlify → Functions → anthropic-proxy → check logs for the exact error</div>
          <div>4. If key is set: confirm billing is enabled at console.anthropic.com</div>
        </div>
      </div>
    </div>
  );

  const dc = aiOutput.data_completeness || {};
  const roi = aiOutput.roi_model || {};

  return (
    <div>
      <SectionHeader icon="⚡" title="SymX Intelligence Brief" tag="ai"
        subtitle={`${formData.company_name || "This customer"} · ${formData.site_name || ""} · ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`} />

      {/* Status row */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div className={`slack-status-card ${slackStatus}`} style={{ flex: 1, marginBottom: 0 }}>
          {slackStatus === "sent" ? "✅ Slack notified — Amit, Ajay, Mayank alerted with site link" : slackStatus === "error" ? "⚠️ Slack not configured — set VITE_SLACK_WEBHOOK_URL in Netlify" : "⏳ Sending Slack alert..."}
        </div>
        <div className="slack-status-card sent" style={{ marginBottom: 0 }}>
          📧 Confirmation emails queued
        </div>
      </div>

      {/* Data completeness */}
      {dc.score_pct !== undefined && (
        <div className="card" style={{ borderColor: dc.score_pct >= 80 ? "#1a4a30" : dc.score_pct >= 50 ? "#4a3000" : "#3a1a1a" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div className="card-section-title" style={{ margin: 0 }}>📊 Form Completeness</div>
            <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: 22, fontWeight: 700, color: dc.score_pct >= 80 ? "var(--green)" : dc.score_pct >= 50 ? "var(--yellow)" : "var(--red)" }}>{dc.score_pct}%</div>
          </div>
          <div className="grid2">
            {dc.customer_provided?.length > 0 && (
              <div>
                <div style={{ fontSize: 10, color: "var(--green)", fontWeight: 700, textTransform: "uppercase", marginBottom: 6 }}>✓ Customer Provided</div>
                {dc.customer_provided.map((f, i) => <div key={i} style={{ fontSize: 12, color: "#64748b", padding: "2px 0" }}>• {f}</div>)}
              </div>
            )}
            {dc.symx_suggested?.length > 0 && (
              <div>
                <div style={{ fontSize: 10, color: "var(--purple)", fontWeight: 700, textTransform: "uppercase", marginBottom: 6 }}>⚡ SymX Suggested — @amit to verify</div>
                {dc.symx_suggested.map((f, i) => <div key={i} style={{ fontSize: 12, color: "#64748b", padding: "2px 0" }}>• {f}</div>)}
              </div>
            )}
          </div>
          {dc.still_missing?.length > 0 && (
            <div className="warning-box" style={{ marginTop: 12 }}>
              <strong>⚠️ Still missing:</strong> {dc.still_missing.join(" · ")}
            </div>
          )}
        </div>
      )}

      {/* Executive Summary */}
      {aiOutput.customer_summary && (
        <div className="card">
          <div className="card-section-title">📋 Executive Summary</div>
          <p style={{ fontSize: 14, color: "#94a3b8", lineHeight: 1.7 }}>{aiOutput.customer_summary}</p>
        </div>
      )}

      {/* ROI Model — machine-specific breakdown */}
      {aiOutput._roi && (
        <div className="card" style={{ borderColor: "#1e4a8a" }}>
          <div className="card-section-title">💰 ROI Model — Machine-Specific (OEM Spec Anchored)</div>
          <div style={{ fontSize: 11, color: "#4a6080", marginBottom: 14 }}>
            Based on {aiOutput._roi.fleet_size} vehicle{aiOutput._roi.fleet_size !== 1?"s":""} · Fuel @ ${DIESEL_USD_PER_L}/L · {aiOutput._roi.assumptions.annual_hrs.toLocaleString()} operating hours/year · {aiOutput._roi.assumptions.commodity} pricing
          </div>

          {/* Per-vehicle table */}
          {aiOutput._roi.breakdowns.length > 0 && (
            <div style={{ overflowX:"auto", marginBottom:16 }}>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
                <thead>
                  <tr style={{ borderBottom:"1px solid #1a2f4a" }}>
                    {["Vehicle","Payload","Fuel L/hr","Annual Fuel Cost","Fuel Saving","Tire Saving","Maint Saving","Downtime Saving","Productivity","Total Low","Total High"].map(h => (
                      <th key={h} style={{ textAlign:"left", padding:"6px 10px", fontSize:10, color:"#4a6080", textTransform:"uppercase", letterSpacing:".04em", whiteSpace:"nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {aiOutput._roi.breakdowns.map((b, i) => (
                    <tr key={i} style={{ borderBottom:"1px solid #1a2f4a" }}>
                      <td style={{ padding:"8px 10px", color:"#e8edf5", fontWeight:500, whiteSpace:"nowrap" }}>{b.unit}</td>
                      <td style={{ padding:"8px 10px", color:"#94a3b8" }}>{b.payload_t}t</td>
                      <td style={{ padding:"8px 10px", color:"#94a3b8" }}>{b.fuel_lph}</td>
                      <td style={{ padding:"8px 10px", color:"#fbbf24" }}>${b.annual_fuel_cost?.toLocaleString()}</td>
                      <td style={{ padding:"8px 10px", color:"#34d399" }}>${b.fuel_low?.toLocaleString()}–${b.fuel_high?.toLocaleString()}</td>
                      <td style={{ padding:"8px 10px", color: b.tire_low > 0 ? "#34d399" : "#334155" }}>{b.tire_low > 0 ? `$${b.tire_low?.toLocaleString()}–$${b.tire_high?.toLocaleString()}` : "—"}</td>
                      <td style={{ padding:"8px 10px", color: b.maint_low > 0 ? "#34d399" : "#334155" }}>{b.maint_low > 0 ? `$${b.maint_low?.toLocaleString()}–$${b.maint_high?.toLocaleString()}` : "—"}</td>
                      <td style={{ padding:"8px 10px", color:"#60a5fa" }}>${b.dt_low?.toLocaleString()}–${b.dt_high?.toLocaleString()}</td>
                      <td style={{ padding:"8px 10px", color:"#c084fc" }}>${b.prod_low?.toLocaleString()}–${b.prod_high?.toLocaleString()}</td>
                      <td style={{ padding:"8px 10px", color:"#93c5fd", fontWeight:600 }}>${b.total_low?.toLocaleString()}</td>
                      <td style={{ padding:"8px 10px", color:"#93c5fd", fontWeight:700 }}>${b.total_high?.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Fleet totals */}
          <div style={{ display:"flex", flexWrap:"wrap", gap:10, marginBottom:14 }}>
            {[
              { label:"Fuel Saving", low: aiOutput._roi.totals.fuel_low, high: aiOutput._roi.totals.fuel_high, icon:"⛽", show: true },
              { label:"Tire Saving", low: aiOutput._roi.totals.tire_low, high: aiOutput._roi.totals.tire_high, icon:"🔧", show: aiOutput._roi.totals.tire_low > 0 },
              { label:"Maintenance", low: aiOutput._roi.totals.maint_low, high: aiOutput._roi.totals.maint_high, icon:"🔩", show: aiOutput._roi.totals.maint_low > 0 },
              { label:"Downtime Reduction", low: aiOutput._roi.totals.dt_low, high: aiOutput._roi.totals.dt_high, icon:"⏱", show: true },
              { label:"Productivity Gain", low: aiOutput._roi.totals.prod_low, high: aiOutput._roi.totals.prod_high, icon:"📈", show: true },
            ].filter(r => r.show).map((r,i) => (
              <div key={i} style={{ background:"var(--bg2)", border:"1px solid var(--border)", borderRadius:8, padding:"10px 14px", flex:"1 1 150px" }}>
                <div style={{ fontSize:11, color:"var(--text3)" }}>{r.icon} {r.label}</div>
                <div style={{ fontSize:14, color:"#93c5fd", fontWeight:600, marginTop:3 }}>
                  ${r.low?.toLocaleString()} – ${r.high?.toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          <div className="roi-box">
            <div className="roi-label">Total Annual Value — Fleet of {aiOutput._roi.fleet_size}</div>
            <div className="roi-text">${aiOutput._roi.totals.grand_low?.toLocaleString()} – ${aiOutput._roi.totals.grand_high?.toLocaleString()}</div>
            <div style={{ fontSize:11, color:"#4a6080", marginTop:6 }}>
              Payback: {aiOutput._roi.payback_low || 46}–{aiOutput._roi.payback_high || 90} days on $750K implementation · Sources: Cat Performance Handbook, OxMaint industry benchmarks, OTR tire surveys 2025
            </div>
          </div>
        </div>
      )}

      {/* Suggested KPIs */}
      {aiOutput.suggested_kpis && aiOutput.kpi_defaults_applied && (
        <div className="card" style={{ borderColor: "#4a2a6a" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <div className="card-section-title" style={{ margin: 0 }}>⚡ SymX Suggested KPIs</div>
            <span className="symx-tag">Auto-filled</span>
          </div>
          <div style={{ fontSize: 12, color: "#64748b", marginBottom: 12 }}>Customer did not provide operational KPIs. SymX applied industry defaults — @amit to verify on site readiness call.</div>
          <div className="grid3">
            {Object.entries(aiOutput.suggested_kpis).map(([k, v]) => (
              <div key={k} style={{ padding: "8px 12px", background: "var(--bg2)", border: "1px solid #4a2a6a", borderRadius: 8 }}>
                <div style={{ fontSize: 10, color: "var(--purple)", textTransform: "uppercase", letterSpacing: ".04em" }}>{k.replace(/_/g," ")}</div>
                <div style={{ fontSize: 13, color: "#e8edf5", marginTop: 3, fontWeight: 500 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Org Chart */}
      {aiOutput.org_chart?.length > 0 && (
        <div className="card">
          <div className="card-section-title">👥 Customer Org Chart</div>
          <div className="org-grid">
            {aiOutput.org_chart.map((p, i) => (
              <div key={i} className="org-card">
                <div className="org-name">{p.name || "TBD"}</div>
                <div className="org-role">{p.role}</div>
                <div className="org-dept">{p.department}</div>
              </div>
            ))}
          </div>
          {aiOutput.missing_roles?.length > 0 && (
            <div className="warning-box" style={{ marginTop: 12 }}>
              <strong>⚠️ Missing roles — critical for go-live:</strong> {aiOutput.missing_roles.join(", ")}
            </div>
          )}
        </div>
      )}

      {/* Protocol Analysis */}
      {aiOutput.sensor_protocol_analysis && (
        <div className="card">
          <div className="card-section-title">🔬 Sensor & Protocol Analysis</div>
          <div className="grid2">
            <div>
              <div className="field-label">Detected Protocols</div>
              <div className="tag-row">{(aiOutput.sensor_protocol_analysis.detected_protocols || []).map(p => <span key={p} className="tag tag-ai">{p}</span>)}</div>
            </div>
            <div>
              <div className="field-label">Integration Complexity</div>
              <span className={`complexity-badge ${(aiOutput.sensor_protocol_analysis.integration_complexity || "").toLowerCase()}`}>{aiOutput.sensor_protocol_analysis.integration_complexity}</span>
            </div>
          </div>
          {aiOutput.sensor_protocol_analysis.notes && <p style={{ marginTop: 12, fontSize: 12, color: "#64748b", fontStyle: "italic" }}>{aiOutput.sensor_protocol_analysis.notes}</p>}
        </div>
      )}

      {/* Connectivity */}
      {aiOutput.connectivity_assessment && (
        <div className="card">
          <div className="card-section-title">📡 Connectivity Recommendation</div>
          <div className="rec-box">{aiOutput.connectivity_assessment.recommended_solution}</div>
          {aiOutput.connectivity_assessment.ap_placement_recommendation && <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 10 }}>{aiOutput.connectivity_assessment.ap_placement_recommendation}</p>}
        </div>
      )}

      {/* Team Assignments */}
      {aiOutput.team_assignments && (
        <div className="card">
          <div className="card-section-title">⚡ Team Task Assignments</div>
          {[
            { key: "amit_pm", name: "Amit", role: "PM & Coordination", color: "#60a5fa" },
            { key: "ajay_iot", name: "Ajaypal Sandhu", role: "IoT & Firmware", color: "#c084fc" },
            { key: "mayank_data", name: "Mayank Mahajan", role: "Data Engineering", color: "#34d399" },
          ].map(t => (
            <div key={t.key} className="team-block">
              <div className="team-header">
                <div className="team-avatar" style={{ background: `${t.color}22`, border: `1px solid ${t.color}44`, color: t.color }}>{t.name[0]}</div>
                <div><div className="team-name" style={{ color: t.color }}>{t.name}</div><div className="team-role">{t.role}</div></div>
              </div>
              {(aiOutput.team_assignments[t.key] || []).map((task, i) => (
                <div key={i} className="checklist-row small" style={{ borderBottom: "1px solid #1a2f4a" }}>
                  <input type="checkbox" className="check" /><span>{task}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Risk Flags */}
      {aiOutput.risk_flags?.length > 0 && (
        <div className="card">
          <div className="card-section-title">⚠️ Risk Flags</div>
          {aiOutput.risk_flags.map((r, i) => (
            <div key={i} className={`risk-card ${(r.severity||"").toLowerCase()}`}>
              <div className="risk-header">
                <span className={`risk-sev ${(r.severity||"").toLowerCase()}`}>{r.severity}</span>
                <span className="risk-risk">{r.risk}</span>
              </div>
              <div className="risk-mit">→ {r.mitigation}</div>
            </div>
          ))}
        </div>
      )}

      {/* Timeline */}
      {aiOutput.estimated_timeline && (
        <div className="card">
          <div className="card-section-title">🗓 Estimated Timeline</div>
          <div className="timeline-grid">
            {Object.entries(aiOutput.estimated_timeline).map(([k, v]) => (
              <div key={k} className="timeline-card">
                <div className="timeline-key">{k.replace(/_/g, " ")}</div>
                <div className="timeline-val">{v}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── STYLES ────────────────────────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Space+Grotesk:wght@500;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}

  /* ── DARK THEME (default) ── */
  :root{--bg:#0a0f1a;--bg2:#07101d;--bg3:#0d1526;--border:#1a2f4a;--border2:#1e3a5f;--text:#e8edf5;--text2:#94a3b8;--text3:#64748b;--text4:#4a6080;--accent:#3b82f6;--accent2:#2563eb;--green:#34d399;--purple:#c084fc;--yellow:#fbbf24;--red:#f87171;--card-bg:#0d1526;--header-bg:linear-gradient(135deg,#050c18,#0a1628)}

  /* ── LIGHT THEME ── */
  .theme-light{--bg:#f4f6fa;--bg2:#eef1f7;--bg3:#ffffff;--border:#d1d9e6;--border2:#b8c5d9;--text:#0f1928;--text2:#374151;--text3:#6b7280;--text4:#9ca3af;--accent:#2563eb;--accent2:#1d4ed8;--green:#059669;--purple:#7c3aed;--yellow:#d97706;--red:#dc2626;--card-bg:#ffffff;--header-bg:linear-gradient(135deg,#1e3a5f,#1d4ed8)}
  .theme-light body{background:var(--bg)}
  .theme-light .inp{background:#f9fafb;color:var(--text)}
  .theme-light .inp:focus{border-color:var(--accent)}
  .theme-light .card{background:#ffffff;box-shadow:0 1px 3px rgba(0,0,0,.08)}
  .theme-light .sidebar{background:#f0f4fa}
  .theme-light .nav-btn.active{background:#dbeafe;border-color:#93c5fd;color:#1d4ed8}
  .theme-light .product-card{background:#f9fafb}
  .theme-light .product-card.selected{background:#eff6ff;border-color:#3b82f6}
  .theme-light .progress-badge{background:#fff;border-color:var(--accent);color:var(--accent)}
  .theme-light code{background:#e5e7eb;color:#1f2937}

  body{font-family:'DM Sans',sans-serif;background:var(--bg);color:var(--text);min-height:100vh}
  ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:var(--bg)}::-webkit-scrollbar-thumb{background:#1e4a8a;border-radius:2px}
  .app{display:flex;flex-direction:column;height:100vh;overflow:hidden}
  .header{background:var(--header-bg,linear-gradient(135deg,#050c18,#0a1628));border-bottom:1px solid var(--border);padding:12px 24px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;z-index:10}
  .header-left{display:flex;align-items:center;gap:14px;min-width:0}
  .logo{width:34px;height:34px;background:linear-gradient(135deg,#1d4ed8,#7c3aed);border-radius:8px;display:flex;align-items:center;justify-content:center;font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:16px;color:white;flex-shrink:0}
  .logo-name{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:15px}
  .logo-sub{font-size:11px;color:var(--text4)}
  .header-right{display:flex;align-items:center;gap:8px;flex-shrink:0}
  .save-badge{font-size:11px;color:var(--green);background:#0c2a1c;border:1px solid #1a4a30;border-radius:12px;padding:3px 10px}
  .progress-badge{background:var(--bg3);border:1px solid var(--border2);border-radius:16px;padding:4px 12px;font-size:12px;font-weight:600;color:var(--accent)}
  .layout{display:flex;flex:1;overflow:hidden}
  .sidebar{width:248px;background:var(--bg2);border-right:1px solid var(--border);padding:14px;overflow-y:auto;flex-shrink:0;display:flex;flex-direction:column;gap:0}
  .nav-group{margin-bottom:16px}
  .nav-label{font-size:10px;font-weight:700;color:var(--text4);text-transform:uppercase;letter-spacing:.1em;margin-bottom:6px;padding-left:12px}
  .nav-btn{background:transparent;border:none;text-align:left;cursor:pointer;padding:10px 12px;border-radius:7px;transition:all .15s;width:100%;font-family:inherit;display:flex;align-items:center;gap:8px;color:var(--text3);font-size:12px;min-height:44px}
  .nav-btn.active{background:#0d1f3c;border:1px solid #1e4a8a;color:#93c5fd;font-weight:600}
  .nav-btn:hover:not(.active){background:var(--bg3)}
  .nav-icon{font-size:13px;flex-shrink:0}
  .nav-text{flex:1}
  .nav-team{font-size:9px;color:var(--text4);white-space:nowrap}
  .sidebar-actions{margin-top:auto;padding:12px 4px 0}
  .btn-submit{background:linear-gradient(135deg,#1d4ed8,#2563eb);color:white;border:none;border-radius:8px;padding:11px 20px;font-size:13px;font-weight:600;cursor:pointer;width:100%;font-family:inherit;transition:all .2s;min-height:44px}
  .btn-submit:hover{background:linear-gradient(135deg,#2563eb,#3b82f6);transform:translateY(-1px)}
  .submit-note{font-size:10px;color:var(--text4);text-align:center;margin-top:6px}
  .btn-clear{background:transparent;border:none;font-size:10px;color:var(--text4);cursor:pointer;margin-top:8px;width:100%;text-align:center;font-family:inherit}
  .btn-clear:hover{color:var(--text3)}
  .slack-badge{background:var(--bg3);border:1px solid var(--border);border-radius:8px;padding:10px 12px;display:flex;align-items:center;gap:10px;margin-top:12px}
  .slack-badge.sent{border-color:#1a4a30;background:#0c2a1c}
  .slack-badge.error{border-color:#3a1a1a;background:#1a0a0a}
  .slack-icon{font-size:18px}
  .slack-text{font-size:11px;color:var(--text3);line-height:1.4}
  .content{flex:1;overflow-y:auto;padding:24px 32px;-webkit-overflow-scrolling:touch}
  .section-header{margin-bottom:22px}
  .sh-top{display:flex;align-items:center;gap:12px;margin-bottom:6px}
  .sh-icon{font-size:26px}
  .sh-title{font-family:'Space Grotesk',sans-serif;font-size:20px;font-weight:700}
  .sh-sub{color:var(--text3);font-size:13px;line-height:1.6;margin-left:38px}
  .tag{display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600;margin-top:4px}
  .tag-customer{background:#0c2340;color:#60a5fa;border:1px solid #1e4a8a}
  .tag-symx{background:#0c3020;color:var(--green);border:1px solid #1a4a30}
  .tag-ai{background:#2d1a4a;color:var(--purple);border:1px solid #4a2a6a}
  .card{background:var(--bg3);border:1px solid var(--border);border-radius:12px;padding:18px;margin-bottom:14px}
  .card-header-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
  .card-num{font-size:12px;font-weight:700;color:var(--accent)}
  .card-section-title{font-size:12px;font-weight:700;color:var(--accent);margin-bottom:14px}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:13px}
  .grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:13px}
  .field{margin-bottom:2px}
  .field-label,.label{font-size:11px;font-weight:600;color:var(--text3);text-transform:uppercase;letter-spacing:.04em;margin-bottom:5px;display:block}
  .req{color:var(--red);margin-left:3px}
  .inp{background:var(--bg2);border:1px solid var(--border);border-radius:7px;color:var(--text);padding:9px 12px;width:100%;font-size:14px;transition:border-color .15s;font-family:inherit;min-height:44px}
  .inp:focus{outline:none;border-color:var(--accent)}
  .inp::placeholder{color:var(--text4)}
  select.inp option{background:var(--bg2)}
  textarea.inp{resize:vertical;min-height:60px}
  .btn-primary{background:linear-gradient(135deg,#1d4ed8,#2563eb);color:white;border:none;border-radius:7px;padding:10px 20px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;transition:all .15s;min-height:44px}
  .btn-primary:hover{transform:translateY(-1px)}
  .btn-ghost{background:transparent;color:var(--text3);border:1px solid var(--border);border-radius:7px;padding:9px 16px;font-size:13px;cursor:pointer;font-family:inherit;transition:all .15s;min-height:44px}
  .btn-ghost:hover{border-color:var(--accent);color:var(--text)}
  .btn-ghost:disabled{opacity:.3;cursor:not-allowed}
  .btn-remove{background:transparent;border:1px solid #3a1a1a;border-radius:5px;color:var(--red);font-size:11px;padding:5px 10px;cursor:pointer;font-family:inherit;min-height:36px}
  .btn-remove:hover{background:#1a0a0a}
  .btn-add{background:transparent;border:1px dashed var(--border2);border-radius:8px;color:var(--text3);font-size:13px;padding:14px;width:100%;cursor:pointer;font-family:inherit;transition:all .15s;margin-top:4px;min-height:44px}
  .btn-add:hover{border-color:var(--accent);color:var(--text)}
  .btn-micro{background:var(--bg2);border:1px solid var(--border);border-radius:5px;color:var(--text3);font-size:11px;padding:5px 10px;cursor:pointer;font-family:inherit;min-height:36px}
  .btn-micro:hover{border-color:var(--accent);color:var(--text)}
  .link-btn{background:none;border:none;color:var(--accent);cursor:pointer;font-family:inherit;font-size:13px;text-decoration:underline;padding:0}
  .nav-footer{display:flex;justify-content:space-between;margin-top:28px;padding-top:18px;border-top:1px solid var(--border);gap:10px}
  .product-grid{display:flex;flex-direction:column;gap:9px;margin-bottom:14px}
  .product-card{background:var(--bg3);border:1px solid var(--border);border-radius:10px;padding:13px 16px;cursor:pointer;display:flex;align-items:center;gap:13px;transition:all .15s}
  .product-card.selected{border-color:#2563eb;background:#0d1f3c}
  .product-card:hover{border-color:var(--border2)}
  .pc-check{width:22px;height:22px;border-radius:4px;border:2px solid #334155;background:transparent;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0;color:white}
  .product-card.selected .pc-check{background:#2563eb;border-color:#2563eb}
  .pc-body{flex:1;min-width:0}
  .pc-name{font-family:'Space Grotesk',sans-serif;font-size:14px;font-weight:700;color:var(--text2)}
  .product-card.selected .pc-name{color:#93c5fd}
  .pc-desc{font-size:12px;color:var(--text4);margin-top:2px}
  .pc-hw{font-size:11px;color:var(--text3);text-align:right;width:200px;flex-shrink:0;line-height:1.4}
  .info-box{background:#0c1f35;border:1px solid var(--border2);border-radius:8px;padding:10px 14px;font-size:12px;color:#60a5fa}
  .theme-light .info-box{background:#eff6ff;border-color:#93c5fd;color:#1d4ed8}
  .warning-box{background:#1a1200;border:1px solid #4a3a00;border-radius:8px;padding:10px 14px;font-size:12px;color:var(--yellow)}
  .checkbox-group{display:flex;flex-wrap:wrap;gap:10px;margin-top:4px}
  .checkbox-label{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--text2);cursor:pointer;min-height:36px}
  .toggle-bar{display:flex;align-items:center;gap:8px;margin-bottom:14px;flex-wrap:wrap}
  .toggle-btn{background:var(--bg3);border:1px solid var(--border);border-radius:6px;padding:9px 14px;font-size:12px;color:var(--text3);cursor:pointer;font-family:inherit;transition:all .15s;min-height:40px}
  .toggle-btn.active{border-color:var(--accent);color:var(--accent);background:#0c1f35}
  .fleet-count{font-size:12px;color:var(--text4);margin-left:auto}
  .csv-hint{font-size:11px;color:var(--text4);margin-bottom:8px}
  .csv-area{font-family:monospace;font-size:12px}
  .error-msg{color:var(--red);font-size:12px;margin-top:6px}
  .upload-btn{background:var(--bg2);border:1px solid var(--border);border-radius:7px;padding:9px 14px;font-size:13px;color:var(--text2);cursor:pointer;transition:all .15s;white-space:nowrap;display:inline-block;min-height:44px;display:flex;align-items:center}
  .upload-btn:hover{border-color:var(--accent);color:var(--text)}
  .doc-row{display:flex;align-items:center;gap:14px;padding:10px 0;border-bottom:1px solid var(--border);flex-wrap:wrap}
  .doc-row:last-child{border-bottom:none}
  .doc-info{min-width:220px;flex:1}
  .doc-label{font-size:13px;color:var(--text);font-weight:500}
  .doc-note{font-size:11px;color:var(--text4);margin-top:2px}
  .ai-note{background:#2d1a4a;border:1px solid #4a2a6a;border-radius:8px;padding:10px 14px;font-size:12px;color:var(--purple);margin-bottom:14px}
  .danger-card{border-color:#3a1a1a}
  .hard-stop-row{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border)}
  .hard-stop-row:last-child{border-bottom:none}
  .hard-stop-row.ok .hs-icon{background:#15803d;color:white}
  .hard-stop-row.missing .hs-icon{background:#7f1d1d;color:white}
  .hard-stop-row.ok span{color:#86efac}
  .hard-stop-row.missing span{color:#fca5a5}
  .hs-icon{width:22px;height:22px;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0}
  .scope-grid{display:flex;flex-wrap:wrap;gap:12px;margin-top:4px}
  .scope-card{padding:14px 18px;background:var(--bg2);border:1px solid var(--border);border-radius:8px;min-width:140px}
  .scope-card.warning{border-color:#4a3a00}
  .scope-num{font-size:28px;font-weight:700;font-family:'Space Grotesk',sans-serif;color:#93c5fd}
  .scope-label{font-size:11px;color:var(--text4);margin-top:4px}
  .checklist-row{display:flex;align-items:flex-start;gap:10px;padding:8px 0;font-size:13px;color:var(--text2)}
  .checklist-row.small{font-size:12px}
  .check{margin-top:2px;flex-shrink:0;accent-color:var(--accent);width:16px;height:16px}
  .mono-task{font-size:12px;color:var(--text3);font-family:monospace}
  .purple-card{border-color:#4a2a6a;background:#1a0d2a}
  .tag-row{display:flex;flex-wrap:wrap;gap:8px}
  .ai-loading{text-align:center;padding:60px 20px}
  .ai-spinner{font-size:48px;margin-bottom:16px;animation:pulse 2s infinite}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
  .ai-loading h2{font-family:'Space Grotesk',sans-serif;font-size:20px;font-weight:700;margin-bottom:8px}
  .ai-loading p{color:var(--text3);font-size:13px;margin-bottom:28px}
  .loading-steps{display:flex;flex-direction:column;gap:8px;max-width:380px;margin:0 auto}
  .loading-step{background:var(--bg3);border:1px solid var(--border);border-radius:8px;padding:9px 13px;font-size:12px;color:var(--text4);animation:pulse 2s infinite}
  .ai-empty{text-align:center;padding:60px 20px}
  .ai-empty h3{font-family:'Space Grotesk',sans-serif;font-size:18px;color:var(--text3);margin:12px 0 8px}
  .ai-empty p{font-size:13px;color:#334155}
  .slack-status-card{border-radius:8px;padding:11px 14px;font-size:12px;font-weight:500}
  .slack-status-card.sent{background:#0c2a1c;border:1px solid #1a4a30;color:var(--green)}
  .slack-status-card.error{background:#1a0d0d;border:1px solid #3a1a1a;color:var(--yellow)}
  .slack-status-card.sending{background:var(--bg3);border:1px solid var(--border);color:var(--text3)}
  .roi-box{background:#0c2340;border:1px solid #1e4a8a;border-radius:8px;padding:12px 14px;margin-top:14px}
  .theme-light .roi-box{background:#eff6ff;border-color:#3b82f6}
  .roi-label{font-size:10px;font-weight:700;color:#60a5fa;text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px}
  .roi-text{font-size:14px;color:#93c5fd}
  .org-grid{display:flex;flex-wrap:wrap;gap:10px}
  .org-card{padding:10px 14px;background:var(--bg2);border:1px solid var(--border);border-radius:8px;min-width:170px}
  .org-name{font-size:13px;font-weight:600;color:var(--text)}
  .org-role{font-size:11px;color:#60a5fa;margin-top:3px}
  .org-dept{font-size:10px;color:var(--text4);margin-top:3px}
  .complexity-badge{font-size:15px;font-weight:700}
  .complexity-badge.high{color:var(--red)}
  .complexity-badge.medium{color:var(--yellow)}
  .complexity-badge.low{color:var(--green)}
  .rec-box{background:#0d1f3c;border:1px solid #1e4a8a;border-radius:8px;padding:12px 16px;font-size:16px;font-weight:700;color:#93c5fd;font-family:'Space Grotesk',sans-serif}
  .theme-light .rec-box{background:#eff6ff;border-color:#3b82f6;color:#1d4ed8}
  .team-block{background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:14px;margin-bottom:12px}
  .team-header{display:flex;align-items:center;gap:10px;margin-bottom:12px}
  .team-avatar{width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;flex-shrink:0}
  .team-name{font-size:13px;font-weight:700}
  .team-role{font-size:11px;color:var(--text4)}
  .risk-card{padding:10px 14px;background:#1a0a0a;border:1px solid #3a1a1a;border-radius:8px;margin-bottom:8px}
  .risk-header{display:flex;align-items:center;gap:8px;margin-bottom:4px}
  .risk-sev{font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px}
  .risk-sev.high{background:#3a0a0a;color:var(--red)}
  .risk-sev.medium{background:#3a2a00;color:var(--yellow)}
  .risk-sev.low{background:#0a2a10;color:var(--green)}
  .risk-risk{font-size:13px;color:var(--text);font-weight:500}
  .risk-mit{font-size:12px;color:var(--text4)}
  .timeline-grid{display:flex;flex-wrap:wrap;gap:10px}
  .timeline-card{padding:10px 16px;background:var(--bg2);border:1px solid var(--border);border-radius:8px}
  .timeline-key{font-size:10px;color:var(--text4);text-transform:uppercase;letter-spacing:.05em}
  .timeline-val{font-size:14px;font-weight:700;color:#93c5fd;margin-top:4px;font-family:'Space Grotesk',sans-serif}
  .nav-score-wrap{display:flex;align-items:center;gap:4px;flex-shrink:0}
  .nav-score{font-size:10px;font-weight:700;padding:1px 6px;border-radius:10px;min-width:32px;text-align:center}
  .nav-score.complete{background:#0c2a1c;color:var(--green);border:1px solid #1a4a30}
  .nav-score.partial{background:#1a1200;color:var(--yellow);border:1px solid #4a3000}
  .nav-score.empty{background:#1a0808;color:var(--red);border:1px solid #3a1010}
  .nav-warn-dot{font-size:10px;color:var(--yellow)}
  .nav-btn.nav-critical{border-left:2px solid var(--yellow) !important}
  .critical-banner{background:#1a1000;border:1px solid #4a3000;border-radius:8px;padding:10px 12px;font-size:11px;color:var(--yellow);margin-bottom:10px;line-height:1.5}
  .critical-section-warning{background:#1a1000;border:1px solid #5a3500;border-radius:10px;padding:14px 16px;font-size:13px;color:#fbbf24;margin-bottom:18px;line-height:1.6}
  .critical-section-warning strong{color:#fcd34d}
  .suggest-banner{background:#1a0d2a;border:1px solid #4a2a6a;border-radius:10px;padding:14px 16px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:14px;font-size:13px;color:var(--purple);flex-wrap:wrap}
  .btn-suggest{background:linear-gradient(135deg,#6d28d9,#7c3aed);color:white;border:none;border-radius:7px;padding:9px 16px;font-size:12px;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap;flex-shrink:0;min-height:40px}
  .btn-suggest:hover{background:linear-gradient(135deg,#7c3aed,#8b5cf6)}
  .symx-tag{display:inline-block;background:#2d1a4a;color:var(--purple);border:1px solid #4a2a6a;border-radius:10px;font-size:9px;font-weight:700;padding:1px 7px;margin-left:6px;vertical-align:middle}
  .inp-suggested{border-color:#4a2a6a !important;color:var(--purple) !important}
  code{font-family:monospace;font-size:12px;background:var(--bg2);padding:2px 6px;border-radius:4px;color:var(--yellow)}

  /* ── MOBILE RESPONSIVE ── */
  @media(max-width:900px){.grid3{grid-template-columns:1fr 1fr}}
  @media(max-width:640px){
    .grid2,.grid3{grid-template-columns:1fr}
    .layout{flex-direction:column}
    .sidebar{width:100%;height:auto;flex-direction:row;overflow-x:auto;border-right:none;border-bottom:1px solid var(--border);padding:8px;flex-shrink:0}
    .sidebar > *{display:none}
    .sidebar .sidebar-actions{display:flex;flex-direction:row;gap:8px;margin-top:0;padding:0;align-items:center;min-width:max-content}
    .sidebar .btn-submit{white-space:nowrap;padding:8px 14px;font-size:12px}
    .mobile-nav{display:flex !important}
    .content{padding:14px 16px}
    .header{padding:10px 14px}
    .logo-sub{display:none}
    .header-right .save-badge{display:none}
    .pc-hw{display:none}
    .sh-title{font-size:16px}
    .sh-icon{font-size:20px}
    .upload-btn{font-size:12px;padding:8px 12px}
    .nav-footer{flex-direction:column}
    .nav-footer .btn-ghost,.nav-footer .btn-primary,.nav-footer .btn-submit{width:100%}
  }

  /* ── MOBILE BOTTOM NAV ── */
  .mobile-nav{display:none;position:fixed;bottom:0;left:0;right:0;background:var(--bg2);border-top:1px solid var(--border);z-index:50;padding:8px 4px;padding-bottom:max(8px,env(safe-area-inset-bottom))}
  .mobile-nav-inner{display:flex;justify-content:space-around;max-width:480px;margin:0 auto}
  .mob-nav-btn{display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:none;color:var(--text4);cursor:pointer;font-family:inherit;padding:6px 10px;border-radius:8px;transition:all .15s;flex:1;min-height:48px}
  .mob-nav-btn.active{color:var(--accent)}
  .mob-nav-icon{font-size:18px}
  .mob-nav-label{font-size:9px;font-weight:600;text-transform:uppercase;letter-spacing:.04em}

  /* ── SYMBOT GAMIFICATION ── */
  .symbot-bar{background:var(--bg3);border:1px solid var(--border);border-radius:10px;padding:10px 14px;margin-bottom:14px;display:flex;align-items:center;gap:12px}
  .symbot-mascot{font-size:24px;flex-shrink:0}
  .symbot-msg{font-size:12px;color:var(--text2);flex:1}
  .symbot-progress{height:6px;background:var(--border);border-radius:3px;flex:1;overflow:hidden}
  .symbot-fill{height:100%;background:linear-gradient(90deg,var(--accent),var(--green));transition:width .5s ease;border-radius:3px}
`;

