import { useState, useEffect, useRef } from "react";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ── ⚙️  PASTE YOUR SUPABASE CREDENTIALS HERE ─────────────────────────────
const SUPABASE_URL  = "https://awnhmyowgmlwkekpcbfy.supabase.co";
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3bmhteW93Z21sd2tla3BjYmZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3ODY2NjcsImV4cCI6MjA4OTM2MjY2N30.olmbb8cz_0gziBKb59VYQ0g3orHA70C2wJ6mvaew7rM";
// ─────────────────────────────────────────────────────────────────────────

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const now = new Date();
const fmtMonth = (m, y) => `${MONTHS[m-1]} ${y}`;

const groupByMonth = (items) => {
  const map = {};
  items.forEach(i => {
    const key = `${i.year}-${String(i.month).padStart(2,'0')}`;
    if (!map[key]) map[key] = { label: fmtMonth(i.month, i.year), items: [] };
    map[key].items.push(i);
  });
  return Object.entries(map).sort((a,b) => b[0].localeCompare(a[0])).map(([,v]) => v);
};

async function uploadFile(file, bucket) {
  const ext  = file.name.split('.').pop();
  const path = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file);
  if (error) { console.error("Storage error:", error); return null; }
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

// ── Global Styles ─────────────────────────────────────────────────────────
const GlobalStyle = ({ dark }) => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --bg:       ${dark ? "#0e0f11" : "#f4f5f7"};
      --surface:  ${dark ? "#16181c" : "#ffffff"};
      --card:     ${dark ? "#1d2028" : "#ffffff"};
      --border:   ${dark ? "#2a2d35" : "#e2e4ea"};
      --accent:   #f0c040;
      --accent2:  #3ecf8e;
      --danger:   #ff5a5a;
      --text:     ${dark ? "#e8eaf0" : "#1a1c23"};
      --muted:    ${dark ? "#7b8196" : "#8a8fa8"};
      --font-head: 'Syne', sans-serif;
      --font-body: 'DM Sans', sans-serif;
      --radius: 12px; --radius-lg: 20px;
    }
    body { background: var(--bg); color: var(--text); font-family: var(--font-body); font-size: 16px; min-height: 100vh; transition: background .2s, color .2s; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: var(--bg); }
    ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }
    .pill { display: inline-flex; align-items: center; gap: 5px; padding: 4px 12px; border-radius: 99px; font-size: 13px; font-weight: 500; }
    .pill-green  { background: ${dark ? "#1a3a2a" : "#d4f5e7"}; color: ${dark ? "#3ecf8e" : "#0f7a4a"}; }
    .pill-red    { background: ${dark ? "#2e1a1a" : "#fde8e8"}; color: ${dark ? "#ff5a5a" : "#c0392b"}; }
    .pill-yellow { background: ${dark ? "#2e2710" : "#fef8e1"}; color: ${dark ? "#f0c040" : "#9a7700"}; }
    .pill-grey   { background: ${dark ? "#2a2d35" : "#eef0f5"}; color: var(--muted); }
    .btn { display: inline-flex; align-items: center; gap: 6px; padding: 9px 18px; border-radius: var(--radius); border: none; font-family: var(--font-body); font-size: 15px; font-weight: 500; cursor: pointer; transition: all .18s ease; }
    .btn-primary { background: var(--accent); color: #111; }
    .btn-primary:hover { background: #f5ce60; transform: translateY(-1px); }
    .btn-ghost { background: transparent; color: var(--muted); border: 1px solid var(--border); }
    .btn-ghost:hover { background: var(--card); color: var(--text); }
    .btn-green  { background: ${dark ? "#1a3a2a" : "#d4f5e7"}; color: ${dark ? "#3ecf8e" : "#0f7a4a"}; border: 1px solid ${dark ? "#1e4a34" : "#a8e6ce"}; }
    .btn-green:hover  { background: ${dark ? "#1e4a34" : "#b8f0d8"}; }
    .btn-danger { background: ${dark ? "#2e1a1a" : "#fde8e8"}; color: ${dark ? "#ff5a5a" : "#c0392b"}; border: 1px solid ${dark ? "#3e2020" : "#f5c0c0"}; }
    .btn-danger:hover { background: ${dark ? "#3e2020" : "#fbd0d0"}; }
    .btn-icon { background: transparent; color: var(--muted); border: 1px solid transparent; padding: 6px 8px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: all .15s; }
    .btn-icon:hover { background: ${dark ? "#2e1a1a" : "#fde8e8"}; color: var(--danger); border-color: ${dark ? "#3e2020" : "#f5c0c0"}; transform: scale(1.05); }
    .btn-sm { padding: 5px 11px; font-size: 12px; }
    .btn:disabled { opacity: .45; cursor: not-allowed; transform: none !important; }
    input, select { background: ${dark ? "#16181c" : "#f9fafc"}; border: 1px solid var(--border); color: var(--text); border-radius: var(--radius); padding: 11px 14px; font-family: var(--font-body); font-size: 15px; width: 100%; outline: none; transition: border-color .15s; }
    input:focus, select:focus { border-color: var(--accent); }
    input::placeholder { color: var(--muted); }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.65); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 16px; animation: fadeIn .15s ease; }
    .modal { background: var(--card); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 28px; width: 100%; max-width: 440px; animation: slideUp .2s ease; box-shadow: 0 20px 60px rgba(0,0,0,${dark ? ".5" : ".15"}); }
    .modal h3 { font-family: var(--font-head); font-size: 18px; margin-bottom: 20px; }
    @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
    @keyframes slideUp { from { transform: translateY(16px); opacity:0 } to { transform: translateY(0); opacity:1 } }
    @keyframes spin { to { transform: rotate(360deg); } }
    .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
    .form-group label { font-size: 12px; color: var(--muted); font-weight: 500; }
    .empty-state { text-align: center; padding: 40px 20px; color: var(--muted); font-size: 13px; }
    .empty-state .icon { font-size: 36px; margin-bottom: 10px; opacity: .5; }
    .file-upload-zone { border: 2px dashed var(--border); border-radius: var(--radius); padding: 20px; text-align: center; cursor: pointer; transition: all .2s; color: var(--muted); font-size: 13px; }
    .file-upload-zone:hover { border-color: var(--accent); color: var(--accent); }
    .file-upload-zone.has-file { border-color: var(--accent2); color: var(--accent2); }
    .spinner { width: 18px; height: 18px; border: 2px solid var(--border); border-top-color: var(--accent); border-radius: 50%; animation: spin .6s linear infinite; }
    .toast { position: fixed; bottom: 20px; right: 20px; background: var(--card); border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 18px; font-size: 13px; z-index: 200; animation: slideUp .2s ease; max-width: 280px; box-shadow: 0 8px 24px rgba(0,0,0,.15); }
    .toast.success { border-left: 3px solid var(--accent2); }
    .toast.error   { border-left: 3px solid var(--danger); }
    .toggle { position: relative; width: 40px; height: 22px; }
    .toggle input { opacity: 0; width: 0; height: 0; position: absolute; }
    .toggle-slider { position: absolute; inset: 0; background: var(--border); border-radius: 99px; cursor: pointer; transition: background .2s; }
    .toggle-slider:before { content: ""; position: absolute; width: 16px; height: 16px; left: 3px; top: 3px; background: white; border-radius: 50%; transition: transform .2s; box-shadow: 0 1px 3px rgba(0,0,0,.2); }
    .toggle input:checked + .toggle-slider { background: var(--accent); }
    .toggle input:checked + .toggle-slider:before { transform: translateX(18px); }
    .confirm-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.65); display: flex; align-items: center; justify-content: center; z-index: 200; padding: 16px; }
    .confirm-box { background: var(--card); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 24px; width: 100%; max-width: 360px; box-shadow: 0 20px 60px rgba(0,0,0,.3); }
    .confirm-box h4 { font-family: var(--font-head); font-size: 16px; margin-bottom: 8px; }
    .confirm-box p { font-size: 13px; color: var(--muted); margin-bottom: 20px; }
  `}</style>
);

// ── Toast ─────────────────────────────────────────────────────────────────
function Toast({ msg, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, []);
  return <div className={`toast ${type}`}>{msg}</div>;
}

// ── Confirm Dialog ─────────────────────────────────────────────────────────
function Confirm({ msg, onConfirm, onCancel }) {
  return (
    <div className="confirm-overlay" onClick={onCancel}>
      <div className="confirm-box" onClick={e => e.stopPropagation()}>
        <h4>Are you sure?</h4>
        <p>{msg}</p>
        <div style={{ display:"flex", gap:8, justifyContent:"flex-end" }}>
          <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ── Icon ──────────────────────────────────────────────────────────────────
const Icon = ({ name, size=16 }) => {
  const icons = {
    search:     "M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z",
    plus:       "M12 5v14M5 12h14",
    arrow_left: "M19 12H5M12 5l-7 7 7 7",
    file:       "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6",
    upload:     "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
    folder:     "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 0 2-2h5l2 3h9a2 2 0 0 1 2 2z",
    download:   "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
    trash:      "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
    moon:       "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
    sun:        "M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 6a6 6 0 1 0 0 12A6 6 0 0 0 12 6z",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
};

// ── App ───────────────────────────────────────────────────────────────────
export default function App() {
  const [dark,         setDark]         = useState(() => localStorage.getItem("theme") !== "light");
  const [clients,      setClients]      = useState([]);
  const [quotations,   setQuotations]   = useState([]);
  const [pos,          setPOs]          = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [view,         setView]         = useState("home");
  const [activeClient, setActiveClient] = useState(null);
  const [tab,          setTab]          = useState("quotations");
  const [search,       setSearch]       = useState("");
  const [toast,        setToast]        = useState(null);
  const [filterMonth,  setFilterMonth]  = useState(0);
  const [filterYear,   setFilterYear]   = useState(0);
  const [confirm,      setConfirm]      = useState(null); // { msg, onConfirm }

  const [showAddClient, setShowAddClient] = useState(false);
  const [showAddQuote,  setShowAddQuote]  = useState(false);
  const [showAddPO,     setShowAddPO]     = useState(false);

  const toggleDark = () => setDark(d => { localStorage.setItem("theme", d ? "light" : "dark"); return !d; });
  const showToast  = (msg, type="success") => setToast({ msg, type });

  const askConfirm = (msg, onConfirm) => setConfirm({ msg, onConfirm });

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [{ data: c }, { data: q }, { data: p }] = await Promise.all([
        supabase.from("clients").select("*").order("created_at"),
        supabase.from("quotations").select("*").order("created_at", { ascending: false }),
        supabase.from("purchase_orders").select("*").order("created_at", { ascending: false }),
      ]);
      setClients(c || []);
      setQuotations(q || []);
      setPOs(p || []);
      setLoading(false);
    })();
  }, []);

  const openClient = (c) => {
    setActiveClient(c); setView("client");
    setTab("quotations"); setFilterMonth(0); setFilterYear(0);
  };
  const goHome = () => { setView("home"); setActiveClient(null); };

  const addClient = async (name) => {
    const { data, error } = await supabase.from("clients")
      .insert({ name, since: String(now.getFullYear()) }).select().single();
    if (error) { showToast("Failed to add client", "error"); return; }
    setClients(cs => [...cs, data]);
    showToast(`${name} added`);
  };

  const deleteClient = (id) => {
    askConfirm("This will delete the client and all their data.", async () => {
      setConfirm(null);
      const { error } = await supabase.from("clients").delete().eq("id", id);
      if (error) { showToast("Failed to delete client", "error"); return; }
      setClients(cs => cs.filter(c => c.id !== id));
      setQuotations(qs => qs.filter(q => q.client_id !== id));
      setPOs(ps => ps.filter(p => p.client_id !== id));
      showToast("Client deleted");
    });
  };

  const addQuotation = async (form) => {
    const { data, error } = await supabase.from("quotations")
      .insert({ client_id: activeClient.id, ...form, status: "pending" }).select().single();
    if (error) { showToast("Failed to upload quotation", "error"); return; }
    setQuotations(qs => [data, ...qs]);
    showToast("Quotation uploaded");
  };

  const deleteQuotation = (id) => {
    askConfirm("This will permanently delete this quotation.", async () => {
      setConfirm(null);
      const { error } = await supabase.from("quotations").delete().eq("id", id);
      if (error) { showToast("Failed to delete", "error"); return; }
      setQuotations(qs => qs.filter(q => q.id !== id));
      showToast("Quotation deleted");
    });
  };

  const addPO = async (form) => {
    const { data, error } = await supabase.from("purchase_orders")
      .insert({ client_id: activeClient.id, ...form }).select().single();
    if (error) { showToast("Failed to upload PO", "error"); return; }
    setPOs(ps => [data, ...ps]);
    showToast("PO uploaded");
  };

  const deletePO = (id) => {
    askConfirm("This will permanently delete this purchase order.", async () => {
      setConfirm(null);
      const { error } = await supabase.from("purchase_orders").delete().eq("id", id);
      if (error) { showToast("Failed to delete", "error"); return; }
      setPOs(ps => ps.filter(p => p.id !== id));
      showToast("PO deleted");
    });
  };

  const togglePayment = async (po) => {
    const newStatus = po.payment_status === "paid" ? "unpaid" : "paid";
    const { error } = await supabase.from("purchase_orders").update({ payment_status: newStatus }).eq("id", po.id);
    if (error) { showToast("Failed to update payment", "error"); return; }
    setPOs(ps => ps.map(p => p.id===po.id ? {...p, payment_status: newStatus} : p));
    showToast(newStatus === "paid" ? "Marked as paid 💰" : "Marked as unpaid");
  };

  const setQuoteStatus = async (qid, status) => {
    const { error } = await supabase.from("quotations").update({ status }).eq("id", qid);
    if (error) { showToast("Failed to update", "error"); return; }
    setQuotations(qs => qs.map(q => q.id===qid ? {...q, status} : q));
  };

  // Derived
  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );
  const clientQuotes = activeClient ? quotations.filter(q => q.client_id===activeClient.id) : [];
  const clientPOs    = activeClient ? pos.filter(p => p.client_id===activeClient.id) : [];
  const filteredQuotes = clientQuotes.filter(q =>
    (filterMonth === 0 || q.month === filterMonth) &&
    (filterYear  === 0 || q.year  === filterYear)
  );
  const filteredPOs = clientPOs.filter(p =>
    (filterMonth === 0 || p.month === filterMonth) &&
    (filterYear  === 0 || p.year  === filterYear)
  );

  const cardStyle = {
    background:"var(--card)", border:"1px solid var(--border)",
    borderRadius:"var(--radius-lg)", padding:"16px 14px",
    boxShadow: dark ? "none" : "0 1px 4px rgba(0,0,0,.06)",
  };

  return (
    <>
      <GlobalStyle dark={dark} />
      <div style={{ minHeight:"100vh", background:"var(--bg)", transition:"background .2s" }}>

        {/* Header */}
        <header style={{
          background:"var(--surface)", borderBottom:"1px solid var(--border)",
          padding:"0 20px", height:56, display:"flex", alignItems:"center",
          justifyContent:"space-between", position:"sticky", top:0, zIndex:50,
          boxShadow: dark ? "none" : "0 1px 8px rgba(0,0,0,.06)",
        }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            {view==="client" && (
              <button className="btn btn-ghost btn-sm" onClick={goHome} style={{padding:"5px 8px"}}>
                <Icon name="arrow_left" size={15} />
              </button>
            )}
            <span style={{ fontFamily:"var(--font-body)", fontWeight:700, fontSize:20, letterSpacing:"0px" }}>
              SR<span style={{ color:"var(--accent)" }}>.</span>Client Desk
            </span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            {view==="client" && activeClient && (
              <span style={{ color:"var(--muted)", fontSize:13 }}>{activeClient.name}</span>
            )}
            <div style={{ display:"flex", alignItems:"center", gap:7 }}>
              <span style={{ color:"var(--muted)" }}><Icon name={dark ? "moon" : "sun"} size={15} /></span>
              <label className="toggle">
                <input type="checkbox" checked={dark} onChange={toggleDark} />
                <span className="toggle-slider" />
              </label>
            </div>
          </div>
        </header>

        <main style={{ padding:"20px", maxWidth:700, margin:"0 auto" }}>
          {loading ? (
            <div style={{ display:"flex", justifyContent:"center", paddingTop:60 }}>
              <div className="spinner" style={{ width:28, height:28 }} />
            </div>
          ) : (
            <>
              {/* ── HOME ──────────────────────────────────────── */}
              {view==="home" && (
                <>
                  <div style={{ textAlign:"center", marginBottom:24, paddingTop:8 }}>
                    <div style={{ fontSize:26, fontFamily:"var(--font-head)", fontWeight:700, color:"var(--text)", marginBottom:6 }}>Welcome to SR Enterprises</div>
                    <div style={{ fontSize:17, color:"var(--muted)" }}>Client Management System</div>
                  </div>

                  <div style={{ display:"flex", gap:10, marginBottom:20, alignItems:"center" }}>
                    <div style={{ position:"relative", flex:1 }}>
                      <span style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", color:"var(--muted)" }}>
                        <Icon name="search" size={15} />
                      </span>
                      <input placeholder="Search clients…" value={search}
                        onChange={e => setSearch(e.target.value)} style={{ paddingLeft:34 }} />
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowAddClient(true)}>
                      <Icon name="plus" size={15} /> Add Client
                    </button>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                    {filteredClients.length === 0 && (
                      <div className="empty-state"><div className="icon">🏢</div>No clients yet. Add your first one!</div>
                    )}
                    {filteredClients.map(c => {
                      const qCount  = quotations.filter(q=>q.client_id===c.id).length;
                      const conv    = quotations.filter(q=>q.client_id===c.id && q.status==="converted").length;
                      const poCount = pos.filter(p=>p.client_id===c.id).length;
                      return (
                        <div key={c.id} style={{
                          ...cardStyle, display:"flex",
                          alignItems:"center", gap:14, transition:"border-color .15s, transform .1s",
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor="var(--accent)"; e.currentTarget.style.transform="translateY(-1px)"; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor="var(--border)";  e.currentTarget.style.transform="translateY(0)"; }}
                        >
                          <div style={{ flex:1, minWidth:0, cursor:"pointer" }} onClick={() => openClient(c)}>
                            <div style={{ fontFamily:"var(--font-head)", fontWeight:600, fontSize:15 }}>{c.name}</div>
                            <div style={{ display:"flex", gap:8, marginTop:5, flexWrap:"wrap" }}>
                              <span className="pill pill-yellow">📄 {qCount} Quotes</span>
                              <span className="pill pill-green">✓ {conv} Converted</span>
                              <span className="pill pill-grey">🗂 {poCount} POs</span>
                            </div>
                          </div>
                          <button className="btn-icon" onClick={e => { e.stopPropagation(); deleteClient(c.id); }}>
                            <Icon name="trash" size={15} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* ── CLIENT DASHBOARD ──────────────────────────── */}
              {view==="client" && activeClient && (
                <>
                  {/* Current Month Summary */}
                  {(() => {
                    const cm = now.getMonth() + 1;
                    const cy = now.getFullYear();
                    const mQuotes = clientQuotes.filter(q => q.month===cm && q.year===cy);
                    const mPOs    = clientPOs.filter(p => p.month===cm && p.year===cy);
                    const mConv   = mQuotes.filter(q => q.status==="converted").length;
                    const mAmt    = mPOs.reduce((sum, p) => {
                      if (!p.amount) return sum;
                      const n = parseFloat(p.amount.replace(/[^0-9.]/g, ""));
                      return isNaN(n) ? sum : sum + n;
                    }, 0);
                    return (
                      <div style={{ marginBottom:20 }}>
                        <div style={{ fontSize:14, color:"var(--muted)", fontWeight:600, marginBottom:10, textTransform:"uppercase", letterSpacing:1 }}>
                          {MONTHS[cm-1]} {cy} — This Month
                        </div>
                        <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:10 }}>
                          {[
                            { label:"Quotations", val: mQuotes.length, color:"var(--accent)",  icon:"📄" },
                            { label:"Converted",  val: mConv,          color:"var(--accent2)", icon:"✓"  },
                            { label:"POs",        val: mPOs.length,    color:"#a78bfa",        icon:"🗂" },
                            { label:"PO Amount",  val: mAmt > 0 ? `₹${mAmt.toLocaleString("en-IN")}` : "—", color:"#f97316", icon:"₹" },
                          ].map(s => (
                            <div key={s.label} style={{
                              background:"var(--card)", border:"1px solid var(--border)",
                              borderRadius:"var(--radius)", padding:"16px",
                              boxShadow: dark ? "none" : "0 1px 4px rgba(0,0,0,.06)",
                            }}>
                              <div style={{ fontSize:13, color:"var(--muted)", marginBottom:6 }}>{s.icon} {s.label}</div>
                              <div style={{ fontSize:26, fontFamily:"var(--font-head)", fontWeight:700, color:s.color }}>{s.val}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  <div style={{ display:"flex", gap:10, marginBottom:18, alignItems:"center", flexWrap:"wrap" }}>
                    <select value={filterMonth} onChange={e => setFilterMonth(Number(e.target.value))} style={{ width:"auto", minWidth:120 }}>
                      <option value={0}>All Months</option>
                      {MONTHS.map((m,i) => <option key={m} value={i+1}>{m}</option>)}
                    </select>
                    <select value={filterYear} onChange={e => setFilterYear(Number(e.target.value))} style={{ width:"auto", minWidth:100 }}>
                      <option value={0}>All Years</option>
                      {[2024,2025,2026].map(y => <option key={y}>{y}</option>)}
                    </select>
                    {(filterMonth !== 0 || filterYear !== 0) && (
                      <button className="btn btn-ghost btn-sm" onClick={() => { setFilterMonth(0); setFilterYear(0); }}>✕ Clear</button>
                    )}
                  </div>

                  <div style={{ display:"flex", gap:6, marginBottom:18 }}>
                    {["quotations","pos"].map(t => (
                      <button key={t} onClick={() => setTab(t)} className={`btn ${tab===t ? "btn-primary" : "btn-ghost"}`}>
                        {t==="quotations" ? `📄 Quotations (${filteredQuotes.length})` : `🗂 Purchase Orders (${filteredPOs.length})`}
                      </button>
                    ))}
                  </div>

                  {/* Quotations tab */}
                  {tab==="quotations" && (
                    <>
                      <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:14 }}>
                        <button className="btn btn-primary" onClick={() => setShowAddQuote(true)}>
                          <Icon name="upload" size={15} /> Upload Quotation
                        </button>
                      </div>
                      {filteredQuotes.length===0
                        ? <div className="empty-state"><div className="icon">📄</div>{clientQuotes.length===0 ? "No quotations yet." : "No quotations for this period."}</div>
                        : groupByMonth(filteredQuotes).map(grp => (
                            <div key={grp.label} style={{ marginBottom:18 }}>
                              <div style={{ fontSize:14, color:"var(--muted)", fontWeight:600, marginBottom:10, textTransform:"uppercase", letterSpacing:1 }}>{grp.label}</div>
                              <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                                {grp.items.map(q => (
                                  <div key={q.id} style={{ ...cardStyle, borderRadius:"var(--radius)", display:"flex", alignItems:"center", gap:12, flexWrap:"wrap" }}>
                                    <Icon name="file" size={18} style={{ color:"var(--accent)", flexShrink:0 }} />
                                    <div style={{ flex:1, minWidth:140 }}>
                                      <div style={{ fontSize:15, fontWeight:500, wordBreak:"break-all" }}>{q.filename}</div>
                                    </div>
                                    <div style={{ display:"flex", gap:6, alignItems:"center", flexWrap:"wrap" }}>
                                      {q.status==="converted"     && <span className="pill pill-green">✓ Converted</span>}
                                      {q.status==="not_converted" && <span className="pill pill-red">✗ Not Converted</span>}
                                      {q.status==="pending" && (
                                        <>
                                          <button className="btn btn-green btn-sm" onClick={() => setQuoteStatus(q.id,"converted")}>Converted</button>
                                          <button className="btn btn-danger btn-sm" onClick={() => setQuoteStatus(q.id,"not_converted")}>Not Converted</button>
                                        </>
                                      )}
                                      {q.file_url && (
                                        <a href={q.file_url} download={q.filename} target="_blank" rel="noreferrer"
                                          className="btn btn-ghost btn-sm" style={{ textDecoration:"none" }}>
                                          <Icon name="download" size={13} /> Download
                                        </a>
                                      )}
                                      <button className="btn-icon" onClick={() => deleteQuotation(q.id)}>
                                        <Icon name="trash" size={14} />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))
                      }
                    </>
                  )}

                  {/* PO tab */}
                  {tab==="pos" && (
                    <>
                      <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:14 }}>
                        <button className="btn btn-primary" onClick={() => setShowAddPO(true)}>
                          <Icon name="upload" size={15} /> Upload PO
                        </button>
                      </div>
                      {filteredPOs.length===0
                        ? <div className="empty-state"><div className="icon">🗂</div>{clientPOs.length===0 ? "No purchase orders yet." : "No POs for this period."}</div>
                        : groupByMonth(filteredPOs).map(grp => (
                            <div key={grp.label} style={{ marginBottom:18 }}>
                              <div style={{ fontSize:14, color:"var(--muted)", fontWeight:600, marginBottom:10, textTransform:"uppercase", letterSpacing:1 }}>{grp.label}</div>
                              <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                                {grp.items.map(p => (
                                  <div key={p.id} style={{ ...cardStyle, borderRadius:"var(--radius)", display:"flex", alignItems:"center", gap:12, flexWrap:"wrap" }}>
                                    <Icon name="folder" size={18} style={{ color:"var(--accent2)", flexShrink:0 }} />
                                    <div style={{ flex:1, minWidth:140 }}>
                                      <div style={{ fontSize:15, fontWeight:500, wordBreak:"break-all" }}>{p.filename}</div>
                                      <div style={{ fontSize:14, color:"var(--muted)", marginTop:4, display:"flex", gap:10 }}>
                                        {p.po_number && <span>#{p.po_number}</span>}
                                        {p.amount    && <span style={{ color:"var(--accent2)" }}>{p.amount}</span>}
                                      </div>
                                    </div>
                                    <div style={{ display:"flex", gap:6, alignItems:"center", flexWrap:"wrap" }}>
                                      <span className="pill pill-green">PO Received</span>
                                      <button
                                        className={`btn btn-sm ${p.payment_status==="paid" ? "btn-green" : "btn-ghost"}`}
                                        onClick={() => togglePayment(p)}
                                        style={{ fontSize:13 }}>
                                        {p.payment_status==="paid" ? "💰 Paid" : "💳 Mark Paid"}
                                      </button>
                                      {p.file_url && (
                                        <a href={p.file_url} download={p.filename} target="_blank" rel="noreferrer"
                                          className="btn btn-ghost btn-sm" style={{ textDecoration:"none" }}>
                                          <Icon name="download" size={13} /> Download
                                        </a>
                                      )}
                                      <button className="btn-icon" onClick={() => deletePO(p.id)}>
                                        <Icon name="trash" size={14} />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))
                      }
                    </>
                  )}
                </>
              )}
            </>
          )}
        </main>
      </div>

      {showAddClient && <AddClientModal onClose={() => setShowAddClient(false)} onAdd={addClient} />}
      {showAddQuote  && <AddQuoteModal  onClose={() => setShowAddQuote(false)}  onAdd={addQuotation} defaultMonth={filterMonth} defaultYear={filterYear} />}
      {showAddPO     && <AddPOModal     onClose={() => setShowAddPO(false)}     onAdd={addPO}        defaultMonth={filterMonth} defaultYear={filterYear} />}
      {toast   && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}
      {confirm && <Confirm msg={confirm.msg} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}
    </>
  );
}

// ── Modal: Add Client ─────────────────────────────────────────────────────
function AddClientModal({ onClose, onAdd }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!name.trim()) return;
    setBusy(true); await onAdd(name.trim()); setBusy(false); onClose();
  };
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Add New Client</h3>
        <div className="form-group">
          <label>Client / Company Name</label>
          <input autoFocus placeholder="e.g. Apex Industries" value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key==="Enter" && submit()} />
        </div>
        <div style={{ display:"flex", gap:8, justifyContent:"flex-end", marginTop:8 }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={busy || !name.trim()}>
            {busy ? <div className="spinner" /> : "Add Client"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal: Add Quotation ──────────────────────────────────────────────────
function AddQuoteModal({ onClose, onAdd, defaultMonth=0, defaultYear=0 }) {
  const fileRef = useRef();
  const [file,     setFile]     = useState(null);
  const [filename, setFilename] = useState("");
  const [month,    setMonth]    = useState(defaultMonth || new Date().getMonth()+1);
  const [year,     setYear]     = useState(defaultYear  || new Date().getFullYear());
  const [busy,     setBusy]     = useState(false);

  const submit = async () => {
    if (!filename.trim()) return;
    setBusy(true);
    let file_url = null;
    if (file) file_url = await uploadFile(file, "quotations");
    await onAdd({ filename, month: Number(month), year: Number(year), file_url });
    setBusy(false); onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Upload Quotation</h3>
        <div className="form-group">
          <label>File</label>
          <div className={`file-upload-zone ${file ? "has-file" : ""}`}
            onClick={() => fileRef.current.click()}>
            <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv,.pdf" hidden
              onChange={e => { if(e.target.files[0]) { setFile(e.target.files[0]); setFilename(e.target.files[0].name); } }} />
            <div style={{ fontSize:20, marginBottom:4 }}>📎</div>
            {file ? file.name : "Click to select file (.xlsx / .pdf)"}
          </div>
          <input placeholder="Or type filename manually" value={filename}
            onChange={e => setFilename(e.target.value)} style={{ marginTop:8 }} />
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          <div className="form-group">
            <label>Month</label>
            <select value={month} onChange={e => setMonth(e.target.value)}>
              {MONTHS.map((m,i) => <option key={m} value={i+1}>{m}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Year</label>
            <select value={year} onChange={e => setYear(e.target.value)}>
              {[2024,2025,2026].map(y => <option key={y}>{y}</option>)}
            </select>
          </div>
        </div>
        {busy && <div style={{ fontSize:12, color:"var(--muted)", marginBottom:8 }}>⏳ Uploading file, please wait...</div>}
        <div style={{ display:"flex", gap:8, justifyContent:"flex-end", marginTop:8 }}>
          <button className="btn btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={busy || !filename.trim()}>
            {busy ? <div className="spinner" /> : "Upload"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal: Add PO ─────────────────────────────────────────────────────────
function AddPOModal({ onClose, onAdd, defaultMonth=0, defaultYear=0 }) {
  const fileRef = useRef();
  const [file,     setFile]     = useState(null);
  const [filename, setFilename] = useState("");
  const [poNumber, setPONumber] = useState("");
  const [amount,   setAmount]   = useState("");
  const [month,    setMonth]    = useState(defaultMonth || new Date().getMonth()+1);
  const [year,     setYear]     = useState(defaultYear  || new Date().getFullYear());
  const [busy,     setBusy]     = useState(false);

  const submit = async () => {
    if (!filename.trim()) return;
    setBusy(true);
    let file_url = null;
    if (file) file_url = await uploadFile(file, "purchase-orders");
    await onAdd({ filename, po_number: poNumber, amount, month: Number(month), year: Number(year), file_url });
    setBusy(false); onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Upload Purchase Order</h3>
        <div className="form-group">
          <label>PO File (PDF / Image / Excel)</label>
          <div className={`file-upload-zone ${file ? "has-file" : ""}`}
            onClick={() => fileRef.current.click()}>
            <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.xlsx" hidden
              onChange={e => { if(e.target.files[0]) { setFile(e.target.files[0]); setFilename(e.target.files[0].name); } }} />
            <div style={{ fontSize:20, marginBottom:4 }}>📎</div>
            {file ? file.name : "Click to select file"}
          </div>
          <input placeholder="Or type filename manually" value={filename}
            onChange={e => setFilename(e.target.value)} style={{ marginTop:8 }} />
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          <div className="form-group">
            <label>PO Number (optional)</label>
            <input placeholder="e.g. PO-2025-034" value={poNumber} onChange={e => setPONumber(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Amount (optional)</label>
            <input placeholder="e.g. ₹1,50,000" value={amount} onChange={e => setAmount(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Month</label>
            <select value={month} onChange={e => setMonth(e.target.value)}>
              {MONTHS.map((m,i) => <option key={m} value={i+1}>{m}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Year</label>
            <select value={year} onChange={e => setYear(e.target.value)}>
              {[2024,2025,2026].map(y => <option key={y}>{y}</option>)}
            </select>
          </div>
        </div>
        {busy && <div style={{ fontSize:12, color:"var(--muted)", marginBottom:8 }}>⏳ Uploading file, please wait...</div>}
        <div style={{ display:"flex", gap:8, justifyContent:"flex-end", marginTop:8 }}>
          <button className="btn btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={busy || !filename.trim()}>
            {busy ? <div className="spinner" /> : "Upload PO"}
          </button>
        </div>
      </div>
    </div>
  );
}
