import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  Bell,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Compass,
  Filter,
  Heart,
  Laptop,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";

type Item = {
  id: number;
  title: string;
  category: string;
  location: string;
  date: string;
  status: "Lost" | "Found";
  description: string;
  icon: "laptop" | "wallet" | "phone" | "book";
  color: string;
};

const initialItems: Item[] = [
  { id: 1, title: "MacBook Air sleeve", category: "Electronics", location: "Library, Block C", date: "Today, 10:20 AM", status: "Lost", description: "Navy blue laptop sleeve with a small keychain attached.", icon: "laptop", color: "lavender" },
  { id: 2, title: "Brown leather wallet", category: "Accessories", location: "Cafeteria", date: "Today, 9:05 AM", status: "Found", description: "Found near the central seating area. Initials inside.", icon: "wallet", color: "peach" },
  { id: 3, title: "iPhone 13", category: "Electronics", location: "AB-1, Room 204", date: "Yesterday", status: "Lost", description: "Midnight colour, transparent case with stickers.", icon: "phone", color: "blue" },
  { id: 4, title: "DBMS notebook", category: "Study material", location: "Block A, Lab 3", date: "Yesterday", status: "Found", description: "Spiral notebook with handwritten DBMS notes.", icon: "book", color: "mint" },
];

const iconMap = { laptop: Laptop, wallet: Wallet, phone: Smartphone, book: BookOpen };

function App() {
  const [items, setItems] = useState(initialItems);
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
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") || "").trim();
    const location = String(data.get("location") || "").trim();
    const status = String(data.get("status") || "Lost") as Item["status"];
    const category = String(data.get("category") || "Other");
    if (!title || !location) return;
    setItems((current) => [{
      id: Date.now(),
      title,
      category,
      location,
      date: "Just now",
      status,
      description: "New community report. Sign in to share more details.",
      icon: "book",
      color: "mint",
    }, ...current]);
    setActiveTab("All items");
    setQuery("");
    setShowReport(false);
    setNotice("Your report has been added to the demo board.");
    window.setTimeout(() => setNotice(""), 3500);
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
        <button className="side-link side-button" onClick={() => setNotice("Your personal dashboard will be available after authentication is connected.")}><Heart size={18} /> Saved items</button>
        <button className="side-link side-button" onClick={() => setNotice("Your reports will appear here once you sign in.")}><Clock3 size={18} /> My reports</button>
        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon"><ShieldCheck size={18} /></span>
            <strong>Community first.</strong>
            <p>Keep personal details private. Verify before you collect.</p>
            <a href="#safety">Safety guidelines <ArrowRight size={13} /></a>
          </div>
          <div className="campus-tag"><span className="online-dot" /> Galgotias University <ChevronDown size={14} /></div>
        </div>
      </aside>

      <main className="main-content" id="top">
        <header className="topbar">
          <div className="breadcrumb">Campus community <span>/</span> <b>Discover</b></div>
          <div className="top-actions">
            <span className="campus-pill"><span className="online-dot" /> GU campus</span>
            <button className="icon-button" aria-label="Notifications" onClick={() => setNotice("You're all caught up. No new notifications.")}><Bell size={18} /></button>
            <button className="avatar" aria-label="Account">A</button>
          </div>
        </header>

        <section className="hero" id="discover">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={14} /> A LITTLE HELP GOES A LONG WAY</div>
            <h1>Lost something?<br /><em>Let’s bring it back.</em></h1>
            <p>Your campus is full of good people. LostLink makes it easier to find them, and the things you thought were gone.</p>
            <div className="hero-actions">
              <button className="primary-button" onClick={() => setShowReport(true)}><Plus size={17} /> Report an item</button>
              <a className="text-button" href="#items">Explore listings <ArrowDownRight size={17} /></a>
            </div>
            <div className="hero-proof"><span className="proof-avatars"><i>A</i><i>R</i><i>S</i></span><span>Made for the <b>GU community</b></span><span className="proof-separator">·</span><span>Built on trust</span></div>
          </div>
          <div className="hero-art" aria-label="LostLink campus connection illustration">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
            <div className="art-sun"><Compass size={38} strokeWidth={1.2} /></div>
            <div className="art-card card-top"><span className="mini-icon mint"><Wallet size={17} /></span><span><b>Wallet found</b><small>Central cafeteria</small></span><CheckCircle2 size={17} className="success-icon" /></div>
            <div className="art-card card-bottom"><span className="mini-icon lilac"><Laptop size={17} /></span><span><b>Laptop sleeve</b><small>Library · Block C</small></span><span className="live-tag">NEW</span></div>
            <div className="art-pin pin-one"><MapPin size={17} /></div><div className="art-pin pin-two"><Heart size={15} /></div>
            <div className="art-caption">ONE CAMPUS. <b>CONNECTED.</b></div>
          </div>
          <div className="hero-index">01 <span /> 04</div>
        </section>

        <section className="stats-row" aria-label="Community overview">
          <div className="stat"><span className="stat-icon"><Search size={17} /></span><div><b>{items.length + 124}</b><small>Items reunited</small></div><span className="stat-trend">+12% <ArrowDownRight size={13} /></span></div>
          <div className="stat"><span className="stat-icon"><Clock3 size={17} /></span><div><b>{items.length + 18}</b><small>Active listings</small></div></div>
          <div className="stat"><span className="stat-icon"><ShieldCheck size={17} /></span><div><b>100%</b><small>Campus focused</small></div></div>
          <div className="stat-note"><span className="note-spark">✳</span> A small post can make<br />someone’s whole day.</div>
        </section>

        <section className="listings-section" id="items">
          <div className="section-heading">
            <div><div className="eyebrow muted">THE COMMUNITY BOARD</div><h2>Recently spotted</h2><p>Little things, big relief. See what’s happening around campus.</p></div>
            <button className="outline-button" onClick={() => setShowReport(true)}><Plus size={16} /> Add a listing</button>
          </div>
          <div className="listing-toolbar">
            <div className="tabs">
              {["All items", "Lost", "Found"].map((tab) => <button key={tab} className={activeTab === tab ? "tab active" : "tab"} onClick={() => setActiveTab(tab)}>{tab}{tab === "All items" && <span>{items.length}</span>}</button>)}
            </div>
            <label className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search items, places..." /><span>⌘ K</span></label>
            <button className="filter-button" onClick={() => setNotice("More filters, including category and date, are coming next.")}><SlidersHorizontal size={16} /> Filters</button>
          </div>
          <div className="items-grid">
            {filteredItems.map((item) => {
              const ItemIcon = iconMap[item.icon];
              return <article className="item-card" key={item.id}>
                <div className={`item-visual ${item.color}`}><div className="visual-grid" /><span className="item-symbol"><ItemIcon size={35} strokeWidth={1.35} /></span><span className={item.status === "Lost" ? "status-badge lost" : "status-badge found"}>{item.status === "Lost" ? "LOST ITEM" : "FOUND ITEM"}</span><button className="save-button" aria-label={`Save ${item.title}`} onClick={() => setNotice("Sign in to save items to your list.")}><Heart size={16} /></button></div>
                <div className="item-info"><div className="item-category">{item.category}<span>·</span>{item.date}</div><h3>{item.title}</h3><p>{item.description}</p><div className="item-footer"><span><MapPin size={14} />{item.location}</span><button onClick={() => setNotice("Sign in to contact the student who posted this item.")}>View details <ArrowRight size={14} /></button></div></div>
              </article>;
            })}
            {filteredItems.length === 0 && <div className="empty-state"><Search size={24} /><b>No matching items yet</b><span>Try another search or switch the listing tab.</span></div>}
          </div>
          <div className="board-footer"><span>Showing {filteredItems.length} of {items.length} demo listings</span><button onClick={() => setNotice("You're viewing all currently available demo listings.")}>View all listings <ArrowRight size={15} /></button></div>
        </section>

        <section className="how-section" id="how-it-works"><div><div className="eyebrow muted">SIMPLE BY DESIGN</div><h2>Three steps. One less worry.</h2></div><div className="how-steps"><div><span>01</span><b>Post what’s missing</b><p>Add a photo, a few details and where you last saw it.</p></div><div><span>02</span><b>Spot a match</b><p>Browse campus listings and find something familiar.</p></div><div><span>03</span><b>Verify & reconnect</b><p>Confirm ownership safely before meeting up.</p></div></div></section>
        <footer><span>© 2027 LostLink · A Galgotias University community initiative</span><span>Made with care, for campus life <Heart size={13} /></span></footer>
      </main>

      {notice && <div className="toast"><CheckCircle2 size={17} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
      {showReport && <div className="modal-backdrop" onClick={() => setShowReport(false)}><section className="report-modal" onClick={(event) => event.stopPropagation()}><div className="modal-head"><div><div className="eyebrow muted">HELP THE COMMUNITY</div><h2>Post an item</h2><p>Share a few details to get the word out.</p></div><button className="icon-button" onClick={() => setShowReport(false)} aria-label="Close"><X size={19} /></button></div><form onSubmit={reportItem}><label>What’s the item called?<input name="title" placeholder="e.g. Blue water bottle" required /></label><div className="form-row"><label>Listing type<select name="status"><option>Lost</option><option>Found</option></select></label><label>Category<select name="category"><option>Electronics</option><option>Accessories</option><option>Study material</option><option>Other</option></select></label></div><label>Where was it lost or found?<input name="location" placeholder="e.g. Library, Block C" required /></label><div className="upload-hint"><Camera size={18} /><span><b>Photo upload</b><small>Image uploads will be enabled with Supabase Storage.</small></span><span className="coming-soon">COMING NEXT</span></div><button className="primary-button submit-button" type="submit">Publish demo listing <ArrowRight size={16} /></button><p className="form-footnote"><ShieldCheck size={14} /> Don’t include private contact or identity details in a public listing.</p></form></section></div>}
    </div>
  );
}

export default App;
