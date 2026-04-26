import { useState, useEffect } from "react";
import App from "./App";

const PASSWORD = import.meta.env.VITE_ACCESS_PASSWORD || "symx2026";
const SESSION_KEY = "symx_auth";

export default function Gate() {
  const [authed, setAuthed] = useState(false);
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === "1") setAuthed(true);
  }, []);

  const attempt = () => {
    if (input === PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, "1");
      setAuthed(true);
    } else {
      setError(true);
      setShake(true);
      setTimeout(() => { setShake(false); setError(false); setInput(""); }, 900);
    }
  };

  if (authed) return <App />;

  return (
    <div style={{
      minHeight: "100vh", background: "#0a0f1a",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap');
        @keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
        @keyframes fadeIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        .gate-box{animation:fadeIn .4s ease}
        .gate-box.shake{animation:shake .4s ease}
        .gate-inp{background:#0d1526;border:1px solid #1e3a5f;border-radius:8px;color:#e8edf5;padding:12px 16px;font-size:15px;width:100%;font-family:inherit;transition:border-color .2s;letter-spacing:.12em}
        .gate-inp:focus{outline:none;border-color:#3b82f6}
        .gate-inp.error{border-color:#ef4444}
        .gate-btn{background:linear-gradient(135deg,#1d4ed8,#2563eb);color:white;border:none;border-radius:8px;padding:12px;font-size:14px;font-weight:600;cursor:pointer;width:100%;font-family:inherit;margin-top:12px;transition:all .2s}
        .gate-btn:hover{background:linear-gradient(135deg,#2563eb,#3b82f6)}
      `}</style>
      <div className={"gate-box" + (shake ? " shake" : "")} style={{ width: 340, textAlign: "center" }}>
        <div style={{
          width: 56, height: 56, background: "linear-gradient(135deg,#1d4ed8,#7c3aed)",
          borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 24, fontWeight: 700, fontFamily: "'Space Grotesk',sans-serif",
          margin: "0 auto 20px", color: "white"
        }}>S</div>
        <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: 20, marginBottom: 4, color: "#e8edf5" }}>SymX.AI</div>
        <div style={{ color: "#4a6080", fontSize: 13, marginBottom: 28 }}>Customer Intelligence Onboarding</div>
        <input
          className={"gate-inp" + (error ? " error" : "")}
          type="password"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && attempt()}
          placeholder="Enter access code"
          autoFocus
        />
        {error && <div style={{ color: "#f87171", fontSize: 12, marginTop: 6 }}>Incorrect access code</div>}
        <button className="gate-btn" onClick={attempt}>Continue</button>
        <div style={{ marginTop: 16, fontSize: 11, color: "#334155" }}>For access, contact your SymX implementation lead</div>
      </div>
    </div>
  );
}
