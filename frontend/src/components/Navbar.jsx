import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light sticky-top app-navbar">
      <div className="container">
        <NavLink className="navbar-brand brand-mark" to="/">
          <span className="brand-icon"><i className="bi bi-egg-fried" /></span>Recipe<span>Hub</span>
        </NavLink>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="mainNav">
          <div className="navbar-nav mx-auto">
            <NavLink className="nav-link" to="/">Home</NavLink>
            <NavLink className="nav-link" to="/explore">Explore recipes</NavLink>
            {user && <NavLink className="nav-link" to="/my-recipes">My recipes</NavLink>}
          </div>
          <div className="d-flex align-items-center gap-2 navbar-actions">
            {user ? (
              <>
                <span className="welcome-user">Hi, {user.username}</span>
                <button className="btn btn-outline-terracotta btn-sm rounded-pill px-3" onClick={signOut}>Log out</button>
              </>
            ) : (
              <a className="btn btn-terracotta btn-sm rounded-pill px-4" href="/#account">Join the table</a>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
