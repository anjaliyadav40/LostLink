import { useMemo, useState } from "react";
import CampusWorld from "./CampusWorld";
import {
  ArrowDownRight, ArrowRight, Bell, BookOpen, Camera, CheckCircle2,
  ChevronDown, Clock3, Compass, Heart, MapPin, Plus, Search,
  ShieldCheck, SlidersHorizontal, Sparkles, X,
} from "lucide-react";

type Item = {
  id: number;
  title: string;
  category: string;
  location: string;
  date: string;
  status: "Lost" | "Found";
  description: string;
};

function App() {
  const [items] = useState<Item[]>([]);
  const [activeTab, setActiveTab] = useState("All items");
  const [query, setQuery] = useState("");
  const [showReport, setShowReport] = useState(false);
  const [notice, setNotice] = useState("");

  const filteredItems = useMemo(() => items.filter((item) => {
    const matchesTab = activeTab === "All items" || item.status === activeTab;
    const searchText = `${item.title} ${item.category} ${item.location}`.toLowerCase();
    return matchesTab && searchText.includes(query.toLowerCase());
  }), [items, activeTab, query]);

  function reportItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowReport(false);
    setNotice("Reporting is not available yet. Your information has not been submitted or saved.");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#top" aria-label="LostLink home">
          <span className="brand-mark"><Compass size={21} strokeWidth={2.3} /></span>
          <span>lost<span className="brand-light">link</span><small>GALgotias community</small></span>
        </a>
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav">
          <a className="side-link selected" href="#discover"><Compass size={18} /> Discover</a>
          <a className="side-link" href="#how-it-works"><BookOpen size={18} /> How it works</a>
        </nav>
        <div className="side-divider" />
        <div className="side-label">YOUR SPACE</div>
        <button className="side-link side-button" onClick={() => setNotice("Saved items will be available after sign-in is connected.")}><Heart size={18} /> Saved items</button>
        <button className="side-link side-button" onClick={() => setNotice("Your reports will appear here after sign-in and database storage are connected.")}><Clock3 size={18} /> My reports</button>
        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon"><ShieldCheck size={18} /></span>
            <strong>Community first.</strong>
            <p>Keep personal details private. Verify before you collect.</p>
            <a href="#safety">Safety guidelines <ArrowRight size={13} /></a>
          </div>
          <div className="campus-tag">Galgotias University <ChevronDown size={14} /></div>
        </div>
      </aside>

      <main className="main-content" id="top">
        <header className="topbar">
          <div className="breadcrumb">Campus community <span>/</span> <b>Discover</b></div>
          <div className="top-actions">
            <span className="campus-pill">GU campus</span>
            <button className="icon-button" aria-label="Notifications" onClick={() => setNotice("Notifications will be available after the account system is connected.")}><Bell size={18} /></button>
            <button className="avatar" aria-label="Account" onClick={() => setNotice("Sign-in is not available yet.")}>A</button>
          </div>
        </header>

        <section className="hero" id="discover">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={14} /> A LITTLE HELP GOES A LONG WAY</div>
            <h1>Lost something?<br /><em>Let’s bring it back.</em></h1>
            <p>LostLink is being built to help the Galgotias University community report and find misplaced belongings.</p>
            <div className="hero-actions">
              <button className="primary-button" onClick={() => setShowReport(true)}><Plus size={17} /> Report an item</button>
              <a className="text-button" href="#items">Explore listings <ArrowDownRight size={17} /></a>
            </div>
            <div className="hero-proof"><span>For the <b>Galgotias University community</b></span><span className="proof-separator">·</span><span>Privacy comes first</span></div>
          </div>
          <CampusWorld />
          <div className="hero-index">01 <span /> 01</div>
        </section>

        <section className="stats-row" aria-label="Platform status">
          <div className="stat-note"><span className="note-spark">✳</span> No community reports yet.<br />Be the first to help build the board.</div>
        </section>

        <section className="listings-section" id="items">
          <div className="section-heading">
            <div><div className="eyebrow muted">THE COMMUNITY BOARD</div><h2>Recently spotted</h2><p>Real reports will appear here once submissions and database storage are available.</p></div>
            <button className="outline-button" onClick={() => setShowReport(true)}><Plus size={16} /> Add a listing</button>
          </div>
          <div className="listing-toolbar">
            <div className="tabs">
              {["All items", "Lost", "Found"].map((tab) => <button key={tab} className={activeTab === tab ? "tab active" : "tab"} onClick={() => setActiveTab(tab)}>{tab}{tab === "All items" && <span>{items.length}</span>}</button>)}
            </div>
            <label className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search items, places..." /><span>⌘ K</span></label>
            <button className="filter-button" onClick={() => setNotice("Category and date filters will be added when real listings are connected.")}><SlidersHorizontal size={16} /> Filters</button>
          </div>
          <div className="items-grid">
            {filteredItems.length === 0 && <div className="empty-state"><Search size={24} /><b>{query ? "No matching items" : "No listings yet"}</b><span>{query ? "Try a different search." : "There are no lost or found reports on the board yet."}</span></div>}
          </div>
          <div className="board-footer"><span>Showing {filteredItems.length} real listings</span><span>Listings will appear here after database connection.</span></div>
        </section>

        <section className="how-section" id="how-it-works"><div><div className="eyebrow muted">SIMPLE BY DESIGN</div><h2>Three steps. One less worry.</h2></div><div className="how-steps"><div><span>01</span><b>Post what’s missing</b><p>Share the item details and where you last saw it.</p></div><div><span>02</span><b>Spot a match</b><p>Browse real campus listings when reports are available.</p></div><div><span>03</span><b>Verify & reconnect</b><p>Confirm ownership safely before meeting up.</p></div></div></section>
        <footer id="safety"><span>© 2027 LostLink · Built for the Galgotias University community</span><span>Keep personal details private <Heart size={13} /></span></footer>
      </main>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <a className="mobile-nav-link active" href="#discover"><Compass size={19} /><span>Home</span></a>
        <a className="mobile-nav-link" href="#items"><Search size={19} /><span>Explore</span></a>
        <button className="mobile-nav-link" onClick={() => setNotice("Saved items will be available after sign-in is connected.")}><Heart size={19} /><span>Saved</span></button>
        <button className="mobile-nav-link" onClick={() => setNotice("Your reports will appear here after sign-in and database storage are connected.")}><Clock3 size={19} /><span>My reports</span></button>
      </nav>
      {notice && <div className="toast"><CheckCircle2 size={17} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
      {showReport && <div className="modal-backdrop" onClick={() => setShowReport(false)}><section className="report-modal" onClick={(event) => event.stopPropagation()}><div className="modal-head"><div><div className="eyebrow muted">REPORT AN ITEM</div><h2>Reporting is coming soon</h2><p>LostLink is not connected to its database yet.</p></div><button className="icon-button" onClick={() => setShowReport(false)} aria-label="Close"><X size={19} /></button></div><div className="upload-hint"><Camera size={18} /><span><b>Reports are not being accepted yet</b><small>Nothing entered here will be submitted or saved.</small></span></div><button className="primary-button submit-button" type="button" onClick={() => setShowReport(false)}>Close <ArrowRight size={16} /></button><p className="form-footnote"><ShieldCheck size={14} /> Never share private contact or identity details in a public listing.</p></section></div>}
    </div>
  );
}

export default App;
