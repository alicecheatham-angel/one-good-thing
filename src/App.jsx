import { useState, useEffect, useRef } from "react";

const FONT_URL = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&family=Jost:wght@300;400;500&display=swap";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return `${DAYS[date.getDay()]}, ${MONTHS[m - 1]} ${d}`;
}

function todayStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
}

const styles = `
  @import url('${FONT_URL}');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #E8DDD0; }
  .app { max-width: 420px; margin: 0 auto; min-height: 100vh; background: #E8DDD0; font-family: 'Jost', sans-serif; padding-bottom: 80px; }
  .header { padding: 36px 24px 12px; }
  .header-eyebrow { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #8a9fa8; font-family: 'Jost', sans-serif; font-weight: 400; margin-bottom: 8px; }
  .header-title { font-family: 'Playfair Display', serif; font-size: 30px; color: #1e3540; font-weight: 400; line-height: 1.2; }
  .header-title em { font-style: italic; color: #6B8FA3; }
  .streak-bar { margin: 0 20px 24px; background: #A8C5C0; border-radius: 14px; padding: 12px 16px; display: flex; align-items: center; gap: 10px; }
  .streak-icon { width: 28px; height: 28px; background: #C45E3A; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .streak-icon svg { width: 14px; height: 14px; }
  .streak-text { font-size: 13px; color: #1e3540; }
  .streak-text strong { color: #1e3540; font-weight: 500; }
  .section-label { font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: #6B8FA3; padding: 0 24px; margin-bottom: 12px; font-weight: 500; }
  .today-card { margin: 0 16px 28px; background: #f7f3ee; border-radius: 20px; overflow: hidden; border: 1px solid #c8bfb0; }
  .today-date { padding: 16px 20px 0; font-size: 13px; color: #6B8FA3; font-family: 'Jost', sans-serif; font-weight: 300; letter-spacing: 0.04em; }
  .photo-zone { margin: 12px 20px; border-radius: 12px; overflow: hidden; background: #ddd5c8; min-height: 120px; cursor: pointer; position: relative; border: 1.5px dashed #A8C5C0; display: flex; align-items: center; justify-content: center; transition: background 0.2s; }
  .photo-zone:hover { background: #d0c8ba; }
  .photo-zone img { width: 100%; height: 200px; object-fit: cover; display: block; }
  .photo-zone-empty { text-align: center; padding: 20px; }
  .photo-zone-label { font-size: 12px; color: #8a9fa8; font-family: 'Jost', sans-serif; }
  .photo-remove { position: absolute; top: 8px; right: 8px; background: rgba(30,53,64,0.5); border: none; border-radius: 50%; width: 26px; height: 26px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
  .photo-remove svg { width: 12px; height: 12px; color: white; }
  .text-area-wrap { padding: 0 20px 4px; }
  .good-thing-input { width: 100%; border: none; outline: none; background: transparent; font-family: 'Playfair Display', serif; font-size: 17px; color: #1e3540; line-height: 1.75; resize: none; min-height: 80px; }
  .good-thing-input::placeholder { color: #b0bfc5; font-style: italic; }
  .save-row { padding: 12px 20px 16px; display: flex; justify-content: flex-end; }
  .save-btn { background: #1e3540; color: #E8DDD0; border: none; border-radius: 10px; padding: 10px 22px; font-size: 13px; font-family: 'Jost', sans-serif; font-weight: 500; cursor: pointer; letter-spacing: 0.04em; transition: background 0.2s, transform 0.1s; }
  .save-btn:hover { background: #2a4a58; }
  .save-btn:active { transform: scale(0.97); }
  .save-btn:disabled { background: #A8C5C0; cursor: default; }
  .saved-badge { font-size: 12px; color: #6B8FA3; font-family: 'Jost', sans-serif; display: flex; align-items: center; gap: 5px; }
  .entries-list { padding: 0 16px; display: flex; flex-direction: column; gap: 12px; }
  .entry-card { background: #f7f3ee; border-radius: 16px; overflow: hidden; border: 1px solid #c8bfb0; cursor: pointer; transition: transform 0.15s; }
  .entry-card:hover { transform: translateY(-1px); }
  .entry-card:active { transform: scale(0.98); }
  .entry-photo { width: 100%; height: 140px; object-fit: cover; display: block; }
  .entry-photo-placeholder { width: 100%; height: 4px; background: #A8C5C0; }
  .entry-body { padding: 12px 16px 14px; }
  .entry-date { font-size: 11px; color: #6B8FA3; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 6px; font-family: 'Jost', sans-serif; font-weight: 400; }
  .entry-text { font-family: 'Playfair Display', serif; font-size: 15px; color: #1e3540; line-height: 1.6; }
  .entry-text-truncated { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .empty-entries { text-align: center; padding: 40px 24px; color: #8a9fa8; font-size: 15px; font-family: 'Playfair Display', serif; font-style: italic; line-height: 1.8; }
  .modal-overlay { position: fixed; inset: 0; background: rgba(30,53,64,0.65); z-index: 100; display: flex; align-items: flex-end; justify-content: center; }
  .modal { background: #f7f3ee; border-radius: 24px 24px 0 0; width: 100%; max-width: 420px; max-height: 90vh; overflow-y: auto; padding: 24px 20px 40px; }
  .modal-handle { width: 36px; height: 4px; background: #A8C5C0; border-radius: 2px; margin: 0 auto 20px; }
  .modal-date { font-size: 12px; color: #6B8FA3; margin-bottom: 14px; letter-spacing: 0.06em; text-transform: uppercase; font-family: 'Jost', sans-serif; }
  .modal-photo { width: 100%; border-radius: 14px; margin-bottom: 18px; max-height: 300px; object-fit: cover; display: block; }
  .modal-text { font-family: 'Playfair Display', serif; font-size: 18px; color: #1e3540; line-height: 1.8; }
  .modal-close { position: absolute; top: 20px; right: 20px; background: #ddd5c8; border: none; border-radius: 50%; width: 32px; height: 32px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
  .hidden-input { display: none; }
  .tab-bar { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 420px; background: rgba(232,221,208,0.96); border-top: 1px solid #c8bfb0; display: flex; padding: 10px 0 16px; backdrop-filter: blur(8px); z-index: 50; }
  .tab { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; cursor: pointer; border: none; background: transparent; }
  .tab svg { width: 20px; height: 20px; }
  .tab span { font-size: 10px; font-family: 'Jost', sans-serif; letter-spacing: 0.08em; text-transform: uppercase; }
  .tab.active svg { color: #6B8FA3; }
  .tab.active span { color: #6B8FA3; font-weight: 500; }
  .tab:not(.active) svg { color: #A8C5C0; }
  .tab:not(.active) span { color: #A8C5C0; }
  .toast { position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%); background: #1e3540; color: #E8DDD0; padding: 10px 22px; border-radius: 20px; font-size: 13px; font-family: 'Jost', sans-serif; z-index: 200; animation: fadeup 0.3s ease; white-space: nowrap; }
  @keyframes fadeup { from { opacity: 0; transform: translateX(-50%) translateY(8px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
`;

export default function App() {
  const [entries, setEntries] = useState([]);
  const [tab, setTab] = useState("today");
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState(null);
  const [saved, setSaved] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const fileRef = useRef();
  const today = todayStr();

  useEffect(() => {
    try {
      const raw = localStorage.getItem("ogt-entries");
      if (raw) {
        const loaded = JSON.parse(raw);
        setEntries(loaded);
        const todayEntry = loaded.find(e => e.date === today);
        if (todayEntry) {
          setText(todayEntry.text);
          setPhoto(todayEntry.photo || null);
          setSaved(true);
        }
      }
    } catch {}
    setLoading(false);
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  }

  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      setPhoto(ev.target.result);
      setSaved(false);
    };
    reader.readAsDataURL(file);
  }

  function handleSave() {
    if (!text.trim()) return;
    const entry = { date: today, text: text.trim(), photo: photo || null };
    const updated = [entry, ...entries.filter(e => e.date !== today)].sort((a,b) => b.date.localeCompare(a.date));
    setEntries(updated);
    setSaved(true);
    try {
      localStorage.setItem("ogt-entries", JSON.stringify(updated));
    } catch {}
    showToast("Saved");
  }

  const streak = (() => {
    if (!entries.length) return 0;
    let count = 0;
    let d = new Date();
    while (true) {
      const ds = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
      if (entries.find(e => e.date === ds)) { count++; d.setDate(d.getDate()-1); }
      else break;
    }
    return count;
  })();

  const pastEntries = entries.filter(e => e.date !== today);

  if (loading) return null;

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <div className="header">
          <p className="header-eyebrow">Daily journal</p>
          <h1 className="header-title">One <em>good</em> thing</h1>
        </div>

        {streak > 1 && (
          <div className="streak-bar">
            <div className="streak-icon">
              <svg viewBox="0 0 24 24" fill="white"><path d="M12 2C9 7 6 9 6 13a6 6 0 0012 0c0-4-3-6-6-11z"/></svg>
            </div>
            <p className="streak-text"><strong>{streak}-day streak</strong> — you're on a roll</p>
          </div>
        )}

        {tab === "today" && (
          <>
            <p className="section-label">Today</p>
            <div className="today-card">
              <p className="today-date">{formatDate(today)}</p>
              <div className="photo-zone" onClick={() => !photo && fileRef.current.click()}>
                {photo ? (
                  <>
                    <img src={photo} alt="Today's photo" />
                    <button className="photo-remove" onClick={e => { e.stopPropagation(); setPhoto(null); setSaved(false); }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                    </button>
                  </>
                ) : (
                  <div className="photo-zone-empty">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{width:28,height:28,color:"#8a9fa8",display:"block",margin:"0 auto 6px"}}><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M9 5l1.5-2h3L15 5"/></svg>
                    <p className="photo-zone-label">Tap to add a photo</p>
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden-input" onChange={handlePhotoChange} />
              <div className="text-area-wrap">
                <textarea
                  className="good-thing-input"
                  placeholder="What was one good thing today?"
                  value={text}
                  onChange={e => { setText(e.target.value); setSaved(false); }}
                  rows={3}
                />
              </div>
              <div className="save-row">
                {saved && text ? (
                  <span className="saved-badge">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14}}><path d="M5 13l4 4L19 7"/></svg>
                    Saved
                  </span>
                ) : (
                  <button className="save-btn" onClick={handleSave} disabled={!text.trim()}>Save today's entry</button>
                )}
              </div>
            </div>

            {pastEntries.length > 0 && (
              <>
                <p className="section-label">Recent</p>
                <div className="entries-list">
                  {pastEntries.slice(0,3).map(e => (
                    <div key={e.date} className="entry-card" onClick={() => setSelectedEntry(e)}>
                      {e.photo ? <img src={e.photo} className="entry-photo" alt="" /> : <div className="entry-photo-placeholder"/>}
                      <div className="entry-body">
                        <p className="entry-date">{formatDate(e.date)}</p>
                        <p className="entry-text entry-text-truncated">{e.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {tab === "all" && (
          <>
            <p className="section-label">{entries.length} {entries.length === 1 ? "entry" : "entries"}</p>
            {entries.length === 0 ? (
              <p className="empty-entries">Every good day deserves a place to live.<br/>Start with today's.</p>
            ) : (
              <div className="entries-list">
                {entries.map(e => (
                  <div key={e.date} className="entry-card" onClick={() => setSelectedEntry(e)}>
                    {e.photo ? <img src={e.photo} className="entry-photo" alt="" /> : <div className="entry-photo-placeholder"/>}
                    <div className="entry-body">
                      <p className="entry-date">{formatDate(e.date)}</p>
                      <p className="entry-text entry-text-truncated">{e.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <div className="tab-bar">
        <button className={`tab ${tab==="today"?"active":""}`} onClick={() => setTab("today")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
          <span>Today</span>
        </button>
        <button className={`tab ${tab==="all"?"active":""}`} onClick={() => setTab("all")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 6h16M4 10h16M4 14h10"/></svg>
          <span>All entries</span>
        </button>
      </div>

      {selectedEntry && (
        <div className="modal-overlay" onClick={() => setSelectedEntry(null)}>
          <div className="modal" style={{position:"relative"}} onClick={e => e.stopPropagation()}>
            <div className="modal-handle"/>
            <button className="modal-close" onClick={() => setSelectedEntry(null)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14}}><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
            <p className="modal-date">{formatDate(selectedEntry.date)}</p>
            {selectedEntry.photo && <img src={selectedEntry.photo} className="modal-photo" alt="" />}
            <p className="modal-text">{selectedEntry.text}</p>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
