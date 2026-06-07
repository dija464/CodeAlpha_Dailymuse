import { useState, useEffect, useCallback } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "firebase/auth";
import {
  doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove
} from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";

// ── Global styles ─────────────────────────────────────────────────────────────
const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Inter:wght@300;400;500;600&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  :root{
    --c50:#fffdf7;--c100:#fef9ec;--c200:#fdf0d0;--c300:#fae3b0;
    --a100:#fef3c7;--a200:#fde68a;--a300:#fcd34d;--a400:#fbbf24;
    --a500:#f59e0b;--a600:#d97706;--a700:#b45309;--a800:#92400e;
    --g400:#9ca3af;--g500:#6b7280;--g600:#4b5563;--g700:#374151;--g800:#1f2937;--g900:#111827;
    --font-d:'Playfair Display',Georgia,serif;--font-b:'Inter',sans-serif;
    --shadow:0 8px 32px rgba(180,83,9,.10),0 2px 8px rgba(0,0,0,.06);
    --rsm:10px;--rmd:16px;--rlg:24px;--rxl:32px;
  }
  body{font-family:var(--font-b);background:var(--c50);color:var(--g800);min-height:100vh}
  .warm-bg{
    background:
      radial-gradient(ellipse 70% 50% at 5% 0%,rgba(251,191,36,.18) 0%,transparent 55%),
      radial-gradient(ellipse 60% 60% at 95% 5%,rgba(253,211,77,.13) 0%,transparent 50%),
      #fffdf7;
    min-height:100vh;
  }
  .card{background:rgba(255,253,247,.92);border:1.5px solid rgba(253,240,208,.9);box-shadow:var(--shadow);backdrop-filter:blur(12px)}
  .btn{font-family:var(--font-b);font-weight:600;font-size:15px;padding:12px 28px;border:none;border-radius:var(--rsm);cursor:pointer;transition:all .2s;letter-spacing:.01em}
  .btn-p{background:linear-gradient(135deg,var(--a500),var(--a600));color:#fff;box-shadow:0 4px 14px rgba(217,119,6,.32)}
  .btn-p:hover{transform:translateY(-1px);box-shadow:0 6px 20px rgba(217,119,6,.40)}
  .btn-p:disabled{opacity:.6;cursor:not-allowed;transform:none}
  .btn-o{background:transparent;color:var(--a700);border:1.5px solid var(--a500)}
  .btn-o:hover{background:var(--a100)}
  .btn-g{background:transparent;color:var(--g600);border:none;padding:8px 16px;border-radius:var(--rsm)}
  .btn-g:hover{background:var(--c200);color:var(--g800)}
  .btn-google{background:#fff;color:#3c4043;border:1.5px solid #dadce0;display:flex;align-items:center;gap:10px;justify-content:center;width:100%;padding:12px;border-radius:var(--rsm);font-family:var(--font-b);font-weight:500;font-size:14px;cursor:pointer;transition:all .18s;box-shadow:0 1px 4px rgba(0,0,0,.08)}
  .btn-google:hover{box-shadow:0 2px 8px rgba(0,0,0,.14);background:#f8f9fa}
  .inp{width:100%;padding:12px 16px;font-family:var(--font-b);font-size:14px;background:rgba(255,253,247,.9);border:1.5px solid var(--c300);border-radius:var(--rsm);color:var(--g800);outline:none;transition:border-color .18s,box-shadow .18s}
  .inp:focus{border-color:var(--a400);box-shadow:0 0 0 3px rgba(251,191,36,.15)}
  .inp::placeholder{color:var(--g400)}
  .nav{position:sticky;top:0;z-index:100;background:rgba(255,253,247,.88);backdrop-filter:blur(12px);border-bottom:1px solid var(--c300);padding:0 32px;height:64px;display:flex;align-items:center;justify-content:space-between}
  .nav-logo{font-family:var(--font-d);font-weight:700;font-size:22px;color:var(--a700);display:flex;align-items:center;gap:9px;cursor:pointer}
  .badge{display:inline-flex;align-items:center;gap:5px;background:var(--a100);color:var(--a800);border:1px solid var(--a200);border-radius:999px;font-size:12px;font-weight:600;padding:4px 12px}
  .section{padding:80px 32px;max-width:1100px;margin:0 auto}
  .divider{display:flex;align-items:center;gap:12px;margin:16px 0}
  .divider::before,.divider::after{content:'';flex:1;height:1px;background:var(--c300)}
  .divider span{font-size:12px;color:var(--g400);white-space:nowrap}
  @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  .fu{animation:fadeUp .5s ease both}
  .fu2{animation:fadeUp .5s .1s ease both}
  .fu3{animation:fadeUp .5s .2s ease both}
  @keyframes quoteFade{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
  .qfade{animation:quoteFade .5s ease both}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  .float{animation:float 5s ease-in-out infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  .spin{animation:spin 1s linear infinite}
  ::-webkit-scrollbar{width:6px}
  ::-webkit-scrollbar-thumb{background:var(--a300);border-radius:999px}
  @media(max-width:700px){.section{padding:48px 16px}.nav{padding:0 16px}.hide-m{display:none!important}}
`;

// ── Fallback quotes ────────────────────────────────────────────────────────────
const QUOTES = [
  {content:"The only way to do great work is to love what you do.",author:"Steve Jobs"},
  {content:"In the middle of every difficulty lies opportunity.",author:"Albert Einstein"},
  {content:"It does not matter how slowly you go as long as you do not stop.",author:"Confucius"},
  {content:"Life is what happens when you're busy making other plans.",author:"John Lennon"},
  {content:"The future belongs to those who believe in the beauty of their dreams.",author:"Eleanor Roosevelt"},
  {content:"Spread love everywhere you go. Let no one ever come to you without leaving happier.",author:"Mother Teresa"},
  {content:"The greatest glory in living lies not in never falling, but in rising every time we fall.",author:"Nelson Mandela"},
  {content:"Life is either a daring adventure or nothing at all.",author:"Helen Keller"},
  {content:"You have brains in your head. You have feet in your shoes. You can steer yourself any direction you choose.",author:"Dr. Seuss"},
  {content:"In the end, it's not the years in your life that count. It's the life in your years.",author:"Abraham Lincoln"},
  {content:"Never let the fear of striking out keep you from playing the game.",author:"Babe Ruth"},
  {content:"Many of life's failures are people who did not realize how close they were to success when they gave up.",author:"Thomas Edison"},
  {content:"You will face many defeats in life, but never let yourself be defeated.",author:"Maya Angelou"},
  {content:"Do not go where the path may lead, go instead where there is no path and leave a trail.",author:"Ralph Waldo Emerson"},
  {content:"Life is not measured by the number of breaths we take, but by the moments that take our breath away.",author:"Maya Angelou"},
];

// ── Icons ──────────────────────────────────────────────────────────────────────
const Logo = () => <svg width="28" height="28" viewBox="0 0 28 28" fill="none"><rect width="28" height="28" rx="8" fill="#d97706"/><path d="M8 10c0-1.1.9-2 2-2h8a2 2 0 012 2v2a6 6 0 01-6 6 6 6 0 01-6-6v-2z" fill="#fff" opacity=".9"/><path d="M14 18v4M11 22h6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/></svg>;
const GoogleIcon = () => <svg width="18" height="18" viewBox="0 0 18 18"><path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/><path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/><path d="M3.964 10.707A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.039l3.007-2.332z" fill="#FBBC05"/><path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.961L3.964 6.293C4.672 4.166 6.656 3.58 9 3.58z" fill="#EA4335"/></svg>;
const RefreshIcon = () => <svg width="17" height="17" viewBox="0 0 18 18" fill="none"><path d="M3 9a6 6 0 0110.5-4M15 9a6 6 0 01-10.5 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/><path d="M13.5 5V2.5L16 5M4.5 13v2.5L2 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const CopyIcon = () => <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><rect x="5" y="5" width="9" height="9" rx="2" stroke="currentColor" strokeWidth="1.4"/><path d="M3 11V3a2 2 0 012-2h8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
const BookmarkIcon = () => <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M4 2h8a1 1 0 011 1v11l-5-3-5 3V3a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>;
const ShareIcon = () => <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><circle cx="13" cy="3" r="1.5" stroke="currentColor" strokeWidth="1.3"/><circle cx="13" cy="13" r="1.5" stroke="currentColor" strokeWidth="1.3"/><circle cx="3" cy="8" r="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M4.4 7.2l7.2-3.4M4.4 8.8l7.2 3.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>;
const CheckIcon = () => <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M3 8l3.5 3.5L13 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const ArrowR = () => <svg width="17" height="17" viewBox="0 0 18 18" fill="none"><path d="M4 9h10M10 5l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const QuoteIcon = () => <svg width="30" height="30" viewBox="0 0 32 32" fill="none"><path d="M6 14c0-3.3 2.7-6 6-6v4a2 2 0 00-2 2v6H6v-6zM18 14c0-3.3 2.7-6 6-6v4a2 2 0 00-2 2v6h-4v-6z" fill="currentColor" opacity=".6"/></svg>;

// ── Quote hook ─────────────────────────────────────────────────────────────────
function useQuote() {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [key, setKey] = useState(0);

  const fetchQuote = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("https://api.quotable.io/random?maxLength=180");
      if (!res.ok) throw new Error();
      const d = await res.json();
      setQuote({ content: d.content, author: d.author, tags: d.tags });
    } catch {
      const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      setQuote({ content: q.content, author: q.author, tags: ["inspiration"] });
    } finally {
      setLoading(false);
      setKey(k => k + 1);
    }
  }, []);

  useEffect(() => { fetchQuote(); }, []);
  return { quote, loading, key, fetchQuote };
}

// ── Navbar ─────────────────────────────────────────────────────────────────────
function Navbar({ page, setPage, user, logout }) {
  return (
    <nav className="nav">
      <div className="nav-logo" onClick={() => setPage("landing")}><Logo /> DailyMuse</div>
      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
        {user ? (
          <>
            <button className="btn btn-g" onClick={() => setPage("quote")}>Quotes</button>
            <button className="btn btn-g" onClick={() => setPage("dashboard")}>Dashboard</button>
            <button className="btn btn-g" onClick={logout}>Sign out</button>
            <div style={{ width:34,height:34,borderRadius:"50%",background:"linear-gradient(135deg,#fbbf24,#d97706)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:14,flexShrink:0 }}>
              {(user.displayName||user.email||"U")[0].toUpperCase()}
            </div>
          </>
        ) : (
          <>
            <button className="btn btn-g hide-m" onClick={() => setPage("pricing")}>Pricing</button>
            <button className="btn btn-g" onClick={() => setPage("login")}>Sign in</button>
            <button className="btn btn-p" onClick={() => setPage("signup")}>Get started</button>
          </>
        )}
      </div>
    </nav>
  );
}

// ── Auth Page ──────────────────────────────────────────────────────────────────
function AuthPage({ mode, setPage, setUser }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEmail = async () => {
    if (mode === "signup" && !name.trim()) { setErr("Please enter your name"); return; }
    if (!email.includes("@")) { setErr("Enter a valid email"); return; }
    if (pass.length < 6) { setErr("Password must be at least 6 characters"); return; }
    setLoading(true); setErr("");
    try {
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(auth, email, pass);
        await updateProfile(cred.user, { displayName: name });
        await setDoc(doc(db, "users", cred.user.uid), {
          name, email, plan: "free", savedQuotes: [], createdAt: Date.now()
        });
        setUser(cred.user);
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, pass);
        setUser(cred.user);
      }
      setPage("dashboard");
    } catch (e) {
      const msgs = {
        "auth/email-already-in-use": "This email is already registered. Sign in instead.",
        "auth/user-not-found": "No account found with this email.",
        "auth/wrong-password": "Incorrect password.",
        "auth/invalid-credential": "Invalid email or password.",
        "auth/too-many-requests": "Too many attempts. Please wait a moment.",
      };
      setErr(msgs[e.code] || "Something went wrong. Please try again.");
    } finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    setLoading(true); setErr("");
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const ref = doc(db, "users", cred.user.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, {
          name: cred.user.displayName || "",
          email: cred.user.email || "",
          plan: "free", savedQuotes: [], createdAt: Date.now()
        });
      }
      setUser(cred.user);
      setPage("dashboard");
    } catch (e) {
      setErr("Google sign-in failed. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <div className="warm-bg" style={{ display:"flex",alignItems:"center",justifyContent:"center",minHeight:"calc(100vh - 64px)",padding:20 }}>
      <div className="card fu" style={{ width:"100%",maxWidth:420,borderRadius:"var(--rxl)",padding:"44px 40px" }}>
        <div style={{ textAlign:"center",marginBottom:28 }}>
          <Logo />
          <h2 style={{ fontFamily:"var(--font-d)",fontWeight:700,fontSize:26,color:"var(--g900)",marginTop:12,marginBottom:6 }}>
            {mode === "signup" ? "Join DailyMuse" : "Welcome back"}
          </h2>
          <p style={{ color:"var(--g400)",fontSize:14 }}>{mode === "signup" ? "Your daily dose of wisdom awaits" : "Your quotes are waiting"}</p>
        </div>

        {/* Google button */}
        <button className="btn-google" onClick={handleGoogle} disabled={loading}>
          <GoogleIcon /> Continue with Google
        </button>

        <div className="divider"><span>or continue with email</span></div>

        <div style={{ display:"flex",flexDirection:"column",gap:13 }}>
          {mode === "signup" && (
            <div>
              <label style={{ fontSize:13,fontWeight:500,color:"var(--g600)",display:"block",marginBottom:5 }}>Full name</label>
              <input className="inp" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
            </div>
          )}
          <div>
            <label style={{ fontSize:13,fontWeight:500,color:"var(--g600)",display:"block",marginBottom:5 }}>Email</label>
            <input className="inp" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize:13,fontWeight:500,color:"var(--g600)",display:"block",marginBottom:5 }}>Password</label>
            <input className="inp" type="password" placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)} onKeyDown={e => e.key === "Enter" && handleEmail()} />
          </div>
          {err && <div style={{ fontSize:13,color:"#b45309",background:"var(--a100)",border:"1px solid var(--a200)",borderRadius:8,padding:"10px 14px" }}>{err}</div>}
          <button className="btn btn-p" style={{ width:"100%",padding:"13px",fontSize:15,marginTop:4 }} onClick={handleEmail} disabled={loading}>
            {loading ? "Please wait..." : mode === "signup" ? "Create account" : "Sign in"} {!loading && "→"}
          </button>
        </div>

        <p style={{ textAlign:"center",marginTop:20,fontSize:13,color:"var(--g400)" }}>
          {mode === "signup" ? "Already have an account? " : "Don't have an account? "}
          <span style={{ color:"var(--a700)",cursor:"pointer",fontWeight:600 }} onClick={() => setPage(mode === "signup" ? "login" : "signup")}>
            {mode === "signup" ? "Sign in" : "Sign up free"}
          </span>
        </p>
      </div>
    </div>
  );
}

// ── Quote Card ─────────────────────────────────────────────────────────────────
function QuoteCard({ quote, loading, qkey, onNew, user, savedQuotes, setSavedQuotes }) {
  const [copied, setCopied] = useState(false);

  const isSaved = quote ? savedQuotes.some(q => q.content === quote.content) : false;

  const copy = () => {
    if (!quote) return;
    navigator.clipboard.writeText(`"${quote.content}" — ${quote.author}`);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const toggleSave = async () => {
    if (!user || !quote) return;
    const ref = doc(db, "users", user.uid);
    const qObj = { content: quote.content, author: quote.author, savedAt: Date.now() };
    if (isSaved) {
      const updated = savedQuotes.filter(q => q.content !== quote.content);
      setSavedQuotes(updated);
      await updateDoc(ref, { savedQuotes: updated });
    } else {
      const updated = [qObj, ...savedQuotes];
      setSavedQuotes(updated);
      await updateDoc(ref, { savedQuotes: arrayUnion(qObj) });
    }
  };

  const share = () => {
    if (!quote) return;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`"${quote.content}" — ${quote.author}`)}`, "_blank");
  };

  return (
    <div className="card" style={{ borderRadius:"var(--rxl)",padding:"44px 40px",maxWidth:600,width:"100%",position:"relative",overflow:"hidden" }}>
      <div style={{ position:"absolute",top:-20,right:-20,width:110,height:110,borderRadius:"50%",background:"radial-gradient(circle,rgba(251,191,36,.12),transparent 70%)",pointerEvents:"none" }}/>
      {quote?.tags?.[0] && <div style={{ marginBottom:20 }}><span className="badge">{quote.tags[0]}</span></div>}
      <div style={{ color:"var(--a300)",marginBottom:6 }}><QuoteIcon /></div>

      {loading ? (
        <div style={{ display:"flex",alignItems:"center",gap:12,padding:"20px 0",color:"var(--a600)" }}>
          <div className="spin" style={{ width:20,height:20,border:"2px solid var(--a200)",borderTopColor:"var(--a500)",borderRadius:"50%" }}/>
          <span style={{ fontSize:14,fontStyle:"italic" }}>Finding your next quote...</span>
        </div>
      ) : quote ? (
        <div key={qkey} className="qfade">
          <p style={{ fontFamily:"var(--font-d)",fontSize:"clamp(17px,2.5vw,22px)",fontWeight:400,fontStyle:"italic",color:"var(--g800)",lineHeight:1.65,marginBottom:24 }}>"{quote.content}"</p>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <div style={{ width:32,height:2,background:"linear-gradient(90deg,var(--a400),var(--a300))",borderRadius:2 }}/>
            <span style={{ fontFamily:"var(--font-b)",fontWeight:600,fontSize:14,color:"var(--a800)" }}>{quote.author}</span>
          </div>
        </div>
      ) : null}

      <div style={{ height:1,background:"linear-gradient(90deg,var(--c300),transparent)",margin:"24px 0" }}/>

      <div style={{ display:"flex",gap:8,flexWrap:"wrap",alignItems:"center" }}>
        <button className="btn btn-p" style={{ display:"flex",alignItems:"center",gap:7,flex:1,justifyContent:"center",minWidth:130 }} onClick={onNew} disabled={loading}>
          <RefreshIcon /> New quote
        </button>
        <button className="btn btn-g" style={{ padding:"11px 13px",border:"1.5px solid var(--c300)",borderRadius:"var(--rsm)",display:"flex",alignItems:"center",gap:6,fontSize:13 }} onClick={copy}>
          {copied ? <><CheckIcon/> Copied!</> : <><CopyIcon/> Copy</>}
        </button>
        {user && (
          <button className="btn btn-g" style={{ padding:"11px 13px",border:"1.5px solid var(--c300)",borderRadius:"var(--rsm)",display:"flex",alignItems:"center",gap:6,fontSize:13,color:isSaved?"var(--a600)":undefined }} onClick={toggleSave}>
            <BookmarkIcon/> {isSaved ? "Saved" : "Save"}
          </button>
        )}
        <button className="btn btn-g" style={{ padding:"11px 13px",border:"1.5px solid var(--c300)",borderRadius:"var(--rsm)",display:"flex",alignItems:"center",gap:6,fontSize:13 }} onClick={share}>
          <ShareIcon/> Share
        </button>
      </div>
    </div>
  );
}

// ── Quote Screen ───────────────────────────────────────────────────────────────
function QuoteScreen({ user, savedQuotes, setSavedQuotes }) {
  const { quote, loading, key, fetchQuote } = useQuote();
  const [cat, setCat] = useState("all");
  const cats = ["all","life","success","love","wisdom","courage","happiness"];

  return (
    <div className="warm-bg" style={{ minHeight:"calc(100vh - 64px)" }}>
      <div style={{ maxWidth:720,margin:"0 auto",padding:"44px 20px" }}>
        <div style={{ textAlign:"center",marginBottom:32 }}>
          <h2 style={{ fontFamily:"var(--font-d)",fontWeight:700,fontSize:28,color:"var(--g900)",marginBottom:8 }}>
            {user ? `Good day, ${(user.displayName || user.email).split(" ")[0]} ✨` : "Your daily quote"}
          </h2>
          <p style={{ color:"var(--g400)",fontSize:15 }}>A new perspective whenever you need one</p>
        </div>
        <div style={{ display:"flex",gap:8,flexWrap:"wrap",justifyContent:"center",marginBottom:28 }}>
          {cats.map(c => (
            <button key={c} onClick={() => { setCat(c); fetchQuote(); }} style={{ padding:"6px 14px",borderRadius:999,fontSize:13,fontWeight:500,border:"1.5px solid",borderColor:cat===c?"var(--a400)":"var(--c300)",background:cat===c?"var(--a100)":"rgba(255,253,247,.8)",color:cat===c?"var(--a800)":"var(--g500)",cursor:"pointer",transition:"all .18s",textTransform:"capitalize" }}>
              {c === "all" ? "✦ All" : c}
            </button>
          ))}
        </div>
        <div style={{ display:"flex",justifyContent:"center",marginBottom:36 }}>
          <QuoteCard quote={quote} loading={loading} qkey={key} onNew={fetchQuote} user={user} savedQuotes={savedQuotes} setSavedQuotes={setSavedQuotes}/>
        </div>
        {user && savedQuotes.length > 0 && (
          <div>
            <h3 style={{ fontFamily:"var(--font-d)",fontWeight:600,fontSize:20,color:"var(--g800)",marginBottom:16 }}>Saved ({savedQuotes.length})</h3>
            <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
              {savedQuotes.map((q,i) => (
                <div key={i} className="card" style={{ borderRadius:"var(--rmd)",padding:"18px 22px" }}>
                  <p style={{ fontFamily:"var(--font-d)",fontSize:14,fontStyle:"italic",color:"var(--g700)",lineHeight:1.6,marginBottom:10 }}>"{q.content}"</p>
                  <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
                    <span style={{ fontSize:13,fontWeight:600,color:"var(--a700)" }}>— {q.author}</span>
                    <button className="btn btn-g" style={{ padding:"3px 10px",fontSize:12,color:"#ef4444" }} onClick={async () => {
                      const updated = savedQuotes.filter((_,j) => j !== i);
                      setSavedQuotes(updated);
                      if (user) await updateDoc(doc(db, "users", user.uid), { savedQuotes: updated });
                    }}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Dashboard ──────────────────────────────────────────────────────────────────
function Dashboard({ user, savedQuotes, setSavedQuotes, setPage, plan }) {
  return (
    <div className="warm-bg" style={{ minHeight:"calc(100vh - 64px)" }}>
      <div style={{ maxWidth:980,margin:"0 auto",padding:"40px 28px" }}>
        <div style={{ marginBottom:32 }}>
          <h1 style={{ fontFamily:"var(--font-d)",fontWeight:700,fontSize:28,color:"var(--g900)",marginBottom:4 }}>
            Welcome back, {(user?.displayName || user?.email || "friend").split(" ")[0]} ✨
          </h1>
          <p style={{ color:"var(--g400)",fontSize:14 }}>Here's your reading journey so far.</p>
        </div>

        {/* Plan badge */}
        <div className="card" style={{ borderRadius:"var(--rlg)",padding:"20px 24px",marginBottom:24,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12,background:"linear-gradient(135deg,rgba(254,243,199,.8),rgba(253,230,138,.4))" }}>
          <div>
            <div style={{ fontSize:12,fontWeight:600,color:"var(--a700)",letterSpacing:".06em",textTransform:"uppercase",marginBottom:4 }}>Current plan</div>
            <div style={{ fontFamily:"var(--font-d)",fontWeight:700,fontSize:20,color:"var(--g800)",textTransform:"capitalize" }}>{plan || "Free"} Plan</div>
          </div>
          <button className="btn btn-p" style={{ fontSize:13,padding:"9px 20px" }} onClick={() => setPage("pricing")}>Upgrade to Pro →</button>
        </div>

        {/* Stats */}
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:14,marginBottom:32 }}>
          {[
            {label:"Saved quotes",value:savedQuotes.length,icon:"🔖",bg:"var(--a100)"},
            {label:"Day streak",value:"12 days",icon:"🔥",bg:"var(--c200)"},
            {label:"Quotes read",value:"148",icon:"📖",bg:"#f5ebe0"},
            {label:"Categories",value:"6",icon:"🏷️",bg:"var(--a100)"},
          ].map((s,i) => (
            <div key={i} className="card" style={{ borderRadius:"var(--rmd)",padding:"20px",background:s.bg }}>
              <div style={{ fontSize:22,marginBottom:6 }}>{s.icon}</div>
              <div style={{ fontFamily:"var(--font-d)",fontWeight:700,fontSize:22,color:"var(--g800)" }}>{s.value}</div>
              <div style={{ fontSize:12,color:"var(--g500)" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Quick action */}
        <div className="card" style={{ borderRadius:"var(--rlg)",padding:"28px",marginBottom:28,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:14 }}>
          <div>
            <h3 style={{ fontFamily:"var(--font-d)",fontWeight:700,fontSize:18,color:"var(--g800)",marginBottom:5 }}>Ready for today's quote?</h3>
            <p style={{ color:"var(--g500)",fontSize:14 }}>A new perspective is one click away.</p>
          </div>
          <button className="btn btn-p" style={{ display:"flex",alignItems:"center",gap:7 }} onClick={() => setPage("quote")}>Get inspired <ArrowR/></button>
        </div>

        {/* Saved quotes */}
        <h2 style={{ fontFamily:"var(--font-d)",fontWeight:600,fontSize:19,color:"var(--g800)",marginBottom:16 }}>
          Saved quotes {savedQuotes.length > 0 && `(${savedQuotes.length})`}
        </h2>
        {savedQuotes.length === 0 ? (
          <div className="card" style={{ borderRadius:"var(--rlg)",padding:"44px",textAlign:"center" }}>
            <div style={{ fontSize:36,marginBottom:12 }}>🔖</div>
            <h3 style={{ fontFamily:"var(--font-d)",fontWeight:600,color:"var(--g700)",marginBottom:8 }}>No saved quotes yet</h3>
            <p style={{ color:"var(--g400)",fontSize:14,marginBottom:18 }}>Go to quotes and tap Save on any quote you love.</p>
            <button className="btn btn-p" onClick={() => setPage("quote")}>Find a quote</button>
          </div>
        ) : (
          <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:14 }}>
            {savedQuotes.map((q,i) => (
              <div key={i} className="card" style={{ borderRadius:"var(--rmd)",padding:"20px" }}>
                <p style={{ fontFamily:"var(--font-d)",fontSize:14,fontStyle:"italic",color:"var(--g700)",lineHeight:1.65,marginBottom:12 }}>"{q.content}"</p>
                <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
                  <span style={{ fontSize:12,fontWeight:600,color:"var(--a700)" }}>— {q.author}</span>
                  <button className="btn btn-g" style={{ padding:"3px 8px",fontSize:11,color:"#ef4444" }} onClick={async () => {
                    const updated = savedQuotes.filter((_,j) => j !== i);
                    setSavedQuotes(updated);
                    await updateDoc(doc(db, "users", user.uid), { savedQuotes: updated });
                  }}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Landing Page ───────────────────────────────────────────────────────────────
function Landing({ setPage }) {
  const { quote, loading, key, fetchQuote } = useQuote();
  const feats = [
    {e:"✨",t:"Real quotes, every time",d:"Thousands of quotes from philosophers, leaders, and thinkers."},
    {e:"🔖",t:"Save your favorites",d:"Bookmark quotes and build your personal collection, synced to your account."},
    {e:"🌅",t:"Daily inspiration",d:"Start every day with a fresh perspective and a new quote."},
    {e:"📋",t:"Copy & share",d:"One click to copy or share to Twitter in seconds."},
    {e:"🏷️",t:"Browse by category",d:"Filter by life, love, success, wisdom, courage and more."},
    {e:"📊",t:"Track your journey",d:"See your streaks, saved quotes, and reading stats."},
  ];
  return (
    <div className="warm-bg">
      <div style={{ maxWidth:1100,margin:"0 auto",padding:"80px 32px 40px",textAlign:"center" }}>
        <div className="fu" style={{ marginBottom:18 }}><span className="badge">☀️ A fresh quote, every single day</span></div>
        <h1 className="fu2" style={{ fontFamily:"var(--font-d)",fontSize:"clamp(36px,6vw,66px)",fontWeight:700,lineHeight:1.1,color:"var(--g900)",marginBottom:20,letterSpacing:"-.03em" }}>
          Words that move you,<br/><span style={{ color:"var(--a600)",fontStyle:"italic" }}>every morning</span>
        </h1>
        <p className="fu3" style={{ fontSize:17,color:"var(--g500)",maxWidth:480,margin:"0 auto 32px",lineHeight:1.65 }}>
          Discover beautiful quotes from the world's greatest minds. Save your favorites and let wisdom guide your day.
        </p>
        <div className="fu3" style={{ display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap",marginBottom:52 }}>
          <button className="btn btn-p" style={{ fontSize:16,padding:"13px 34px" }} onClick={() => setPage("signup")}>Start your day right →</button>
          <button className="btn btn-o" onClick={() => setPage("quote")}>Try it now</button>
        </div>
        <div className="float" style={{ display:"flex",justifyContent:"center" }}>
          <QuoteCard quote={quote} loading={loading} qkey={key} onNew={fetchQuote} user={null} savedQuotes={[]} setSavedQuotes={() => {}}/>
        </div>
      </div>

      <div className="section">
        <div style={{ textAlign:"center",marginBottom:48 }}>
          <span className="badge" style={{ marginBottom:14,display:"inline-flex" }}>Features</span>
          <h2 style={{ fontFamily:"var(--font-d)",fontSize:"clamp(26px,4vw,40px)",fontWeight:700,color:"var(--g900)",letterSpacing:"-.02em" }}>Built for daily inspiration</h2>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(290px,1fr))",gap:18 }}>
          {feats.map((f,i) => (
            <div key={i} className="card" style={{ borderRadius:"var(--rmd)",padding:"26px" }}>
              <div style={{ fontSize:30,marginBottom:12 }}>{f.e}</div>
              <h3 style={{ fontFamily:"var(--font-d)",fontWeight:600,fontSize:16,color:"var(--g800)",marginBottom:7 }}>{f.t}</h3>
              <p style={{ fontSize:13,color:"var(--g500)",lineHeight:1.65 }}>{f.d}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding:"60px 32px",textAlign:"center" }}>
        <div className="card" style={{ maxWidth:540,margin:"0 auto",borderRadius:"var(--rxl)",padding:"48px 36px" }}>
          <h2 style={{ fontFamily:"var(--font-d)",fontSize:"clamp(22px,4vw,34px)",fontWeight:700,color:"var(--g900)",marginBottom:12,letterSpacing:"-.02em" }}>Ready to find your daily muse?</h2>
          <p style={{ color:"var(--g500)",marginBottom:24,fontSize:14 }}>Join thousands who start every day inspired.</p>
          <button className="btn btn-p" style={{ fontSize:15,padding:"13px 38px" }} onClick={() => setPage("signup")}>Create free account →</button>
        </div>
      </div>

      <div style={{ borderTop:"1px solid var(--c300)",padding:"24px 32px",textAlign:"center" }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:9,marginBottom:6 }}><Logo/><span style={{ fontFamily:"var(--font-d)",fontWeight:700,color:"var(--a700)",fontSize:17 }}>DailyMuse</span></div>
        <p style={{ fontSize:12,color:"var(--g400)" }}>© 2025 DailyMuse. Crafted with warmth for curious minds.</p>
      </div>
    </div>
  );
}

// ── Pricing Page ───────────────────────────────────────────────────────────────
function Pricing({ setPage }) {
  const plans = [
    { name:"Free",price:"$0",period:"/month",bg:"var(--c100)",
      features:["5 quotes per day","Copy & share","Basic categories","Daily streak"] },
    { name:"Pro",price:"$5",period:"/month",popular:true,
      features:["Unlimited quotes","Save favorites (unlimited)","All categories","Weekly digest email","Ad-free","Priority support"] },
    { name:"Wisdom",price:"$12",period:"/month",bg:"var(--c100)",
      features:["Everything in Pro","Custom collections","Team sharing","API access","Dedicated support"] },
  ];
  return (
    <div className="warm-bg">
      <div className="section" style={{ textAlign:"center" }}>
        <span className="badge" style={{ marginBottom:14,display:"inline-flex" }}>Simple pricing</span>
        <h1 style={{ fontFamily:"var(--font-d)",fontSize:"clamp(28px,5vw,50px)",fontWeight:700,color:"var(--g900)",marginBottom:14,letterSpacing:"-.03em" }}>Inspiration for every budget</h1>
        <p style={{ color:"var(--g500)",fontSize:16,maxWidth:400,margin:"0 auto 56px" }}>Start free. Upgrade when you want more wisdom.</p>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:18,maxWidth:860,margin:"0 auto" }}>
          {plans.map((p,i) => (
            <div key={i} className={i===1?"card":""} style={{ borderRadius:"var(--rlg)",padding:"34px 26px",background:i!==1?p.bg||"var(--c100)":undefined,border:i===1?"2px solid var(--a300)":"1.5px solid var(--c300)",position:"relative",textAlign:"left" }}>
              {p.popular && <div style={{ position:"absolute",top:-12,left:"50%",transform:"translateX(-50%)",background:"linear-gradient(135deg,var(--a500),var(--a600))",color:"#fff",fontSize:11,fontWeight:700,padding:"3px 14px",borderRadius:999,whiteSpace:"nowrap" }}>Most popular</div>}
              <div style={{ fontFamily:"var(--font-d)",fontWeight:700,fontSize:19,color:"var(--g800)",marginBottom:7 }}>{p.name}</div>
              <div style={{ display:"flex",alignItems:"baseline",gap:2,marginBottom:22 }}>
                <span style={{ fontFamily:"var(--font-d)",fontWeight:700,fontSize:40,color:"var(--g900)" }}>{p.price}</span>
                <span style={{ color:"var(--g400)",fontSize:13 }}>{p.period}</span>
              </div>
              <div style={{ display:"flex",flexDirection:"column",gap:10,marginBottom:24 }}>
                {p.features.map((f,j) => <div key={j} style={{ display:"flex",alignItems:"center",gap:9,fontSize:13,color:"var(--g600)" }}><span style={{ color:"var(--a500)",flexShrink:0 }}><CheckIcon/></span>{f}</div>)}
              </div>
              <button className={`btn ${i===1?"btn-p":"btn-o"}`} style={{ width:"100%",textAlign:"center" }} onClick={() => setPage("signup")}>
                {i===0 ? "Get started free" : `Choose ${p.name}`}
              </button>
            </div>
          ))}
        </div>
        <p style={{ marginTop:36,color:"var(--g400)",fontSize:13 }}>All plans include a 14-day free trial. No credit card required.</p>
      </div>
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("landing");
  const [user, setUser] = useState(null);
  const [savedQuotes, setSavedQuotes] = useState([]);
  const [plan, setPlan] = useState("free");
  const [authReady, setAuthReady] = useState(false);

  // Inject styles
  useEffect(() => {
    const s = document.createElement("style");
    s.textContent = STYLE;
    document.head.appendChild(s);
    return () => document.head.removeChild(s);
  }, []);

  // Listen to Firebase auth state — this is the magic that keeps users logged in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        // Load their data from Firestore
        try {
          const snap = await getDoc(doc(db, "users", firebaseUser.uid));
          if (snap.exists()) {
            const data = snap.data();
            setSavedQuotes(data.savedQuotes || []);
            setPlan(data.plan || "free");
          }
        } catch (e) { console.error(e); }
        setPage("dashboard");
      } else {
        setUser(null);
        setSavedQuotes([]);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setSavedQuotes([]);
    setPage("landing");
  };

  const nav = (p) => {
    if ((p === "dashboard") && !user) { setPage("login"); return; }
    setPage(p);
  };

  // Show loading spinner while Firebase checks auth
  if (!authReady) return (
    <div style={{ display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",flexDirection:"column",gap:16 }}>
      <div className="spin" style={{ width:32,height:32,border:"3px solid var(--a200)",borderTopColor:"var(--a500)",borderRadius:"50%" }}/>
      <span style={{ fontFamily:"var(--font-d)",color:"var(--a700)",fontSize:16 }}>Loading DailyMuse...</span>
    </div>
  );

  return (
    <>
      <Navbar page={page} setPage={nav} user={user} logout={logout}/>
      {page==="landing"   && <Landing setPage={nav}/>}
      {page==="pricing"   && <Pricing setPage={nav}/>}
      {page==="signup"    && <AuthPage mode="signup" setPage={nav} setUser={setUser}/>}
      {page==="login"     && <AuthPage mode="login"  setPage={nav} setUser={setUser}/>}
      {page==="quote"     && <QuoteScreen user={user} savedQuotes={savedQuotes} setSavedQuotes={setSavedQuotes}/>}
      {page==="dashboard" && user && <Dashboard user={user} savedQuotes={savedQuotes} setSavedQuotes={setSavedQuotes} setPage={nav} plan={plan}/>}
    </>
  );
}