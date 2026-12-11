import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import RecipeCard from "../components/RecipeCard.jsx";
import RecipeDetailsModal from "../components/RecipeDetailsModal.jsx";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

function AccountForm({ mode, onSwitch }) {
  const { login, register } = useAuth();
  const [values, setValues] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "login") await login({ username: values.username, password: values.password });
      else await register(values);
      setValues({ username: "", email: "", password: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit}>
      {error && <div className="alert alert-danger py-2">{error}</div>}
      {mode === "register" && <div className="mb-3"><label className="form-label">Email</label><input className="form-control" type="email" autoComplete="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} required /></div>}
      <div className="mb-3"><label className="form-label">Username</label><input className="form-control" autoComplete="username" value={values.username} onChange={(e) => setValues({ ...values, username: e.target.value })} required /></div>
      <div className="mb-3"><label className="form-label">Password</label><input className="form-control" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} required minLength={mode === "register" ? 8 : undefined} /></div>
      <button className="btn btn-terracotta w-100 rounded-pill" disabled={busy}>{busy ? "One moment…" : mode === "login" ? "Log in" : "Create account"}</button>
      <p className="account-switch">{mode === "login" ? "New to RecipeHub?" : "Already have an account?"} <button type="button" onClick={onSwitch}>{mode === "login" ? "Create an account" : "Log in"}</button></p>
    </form>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [selected, setSelected] = useState(null);
  const [mode, setMode] = useState("login");
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    api.recipes().then((data) => setFeatured((Array.isArray(data) ? data : data.results || []).slice(0, 3))).catch((err) => setLoadError(err.message));
  }, []);

  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow"><i className="bi bi-stars" /> A little more delicious, every day</span>
            <h1 className="serif-heading">Good food is<br /><em>better shared.</em></h1>
            <p>Find your next favourite, save the recipes you love, and bring your own best dishes to the table.</p>
            <div className="d-flex flex-wrap gap-3">
              <Link to="/explore" className="btn btn-terracotta btn-lg rounded-pill px-4">Explore recipes <i className="bi bi-arrow-right ms-1" /></Link>
              {!user && <a href="#account" className="btn btn-outline-terracotta btn-lg rounded-pill px-4">Join RecipeHub</a>}
              {user && <Link to="/my-recipes" className="btn btn-outline-terracotta btn-lg rounded-pill px-4">Your kitchen</Link>}
            </div>
            <div className="hero-note"><span className="avatar-stack"><i className="bi bi-person-fill" /><i className="bi bi-person-fill" /><i className="bi bi-person-fill" /></span><span>Made for cooks of every kind</span></div>
          </div>
          <div className="hero-art" aria-label="A freshly prepared salad">
            <div className="hero-photo">
              <img src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1100&q=85" alt="Colorful fresh salad in a bowl" />
            </div>
            <div className="floating-note"><span className="note-icon"><i className="bi bi-heart-fill" /></span><span><strong>Made with love</strong><small>and a little extra olive oil</small></span></div>
            <span className="hero-sparkle sparkle-one">✳</span><span className="hero-sparkle sparkle-two">✳</span>
          </div>
        </div>
      </section>

      <section className="section-space container" id="featured">
        <div className="section-heading-row"><div><span className="eyebrow">FROM OUR COMMUNITY</span><h2 className="serif-heading">A few good things</h2><p>Recipes worth gathering around.</p></div><Link to="/explore" className="text-link">See all recipes <i className="bi bi-arrow-right" /></Link></div>
        {loadError && <p className="alert alert-warning">{loadError}</p>}
        {featured.length ? <div className="row g-4">{featured.map((recipe) => <div className="col-md-4" key={recipe.id}><RecipeCard recipe={recipe} onOpen={setSelected} /></div>)}</div> : !loadError && <div className="empty-state compact"><i className="bi bi-journal-heart" /><p>Our community recipes will be right here. Be the first to share one!</p></div>}
      </section>

      <section className="about-section">
        <div className="container about-grid">
          <div className="about-image"><img src="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1000&q=85" alt="Home cook preparing a meal" /><span className="about-sticker">Gather<br />& enjoy</span></div>
          <div className="about-copy"><span className="eyebrow">OUR LITTLE CORNER OF THE INTERNET</span><h2 className="serif-heading">A place for your<br /><em>kind of cooking.</em></h2><p>RecipeHub brings the joy of home cooking into one welcoming kitchen. Discover something new, keep your go-to favourites close, and pass your own recipes along.</p><div className="about-perks"><span><i className="bi bi-bookmark-heart" /> Save what you love</span><span><i className="bi bi-people" /> Share with cooks</span></div><Link to="/explore" className="text-link">Come on in <i className="bi bi-arrow-right" /></Link></div>
        </div>
      </section>

      {!user && <section className="account-section section-space" id="account"><div className="container account-grid"><div className="account-copy"><span className="eyebrow">PULL UP A CHAIR</span><h2 className="serif-heading">Your next favourite<br />starts <em>right here.</em></h2><p>Sign in to save recipes and share what’s cooking in your kitchen.</p><div className="account-doodle"><i className="bi bi-heart-fill" /> Good things are meant to be shared.</div></div><div className="account-card"><div className="account-tabs"><button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Log in</button><button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Create account</button></div><AccountForm key={mode} mode={mode} onSwitch={() => setMode(mode === "login" ? "register" : "login")} /></div></div></section>}

      <RecipeDetailsModal recipe={selected} onClose={() => setSelected(null)} />
    </>
  );
}
