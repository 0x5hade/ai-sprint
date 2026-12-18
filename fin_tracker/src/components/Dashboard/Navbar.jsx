import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
  { to: '/transactions', label: 'Transactions', icon: 'bi-arrow-left-right' },
  { to: '/categories', label: 'Categories', icon: 'bi-tags' },
  { to: '/budgets', label: 'Budgets', icon: 'bi-piggy-bank' },
  { to: '/analytics', label: 'Analytics', icon: 'bi-graph-up' },
  { to: '/profile', label: 'Profile', icon: 'bi-person-circle' },
  { to: '/settings', label: 'Settings', icon: 'bi-gear' },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom">
      <div className="container">
        <Link
          to="/dashboard"
          className="navbar-brand fw-bold text-primary"
          onClick={closeMenu}
        >
          <i className="bi bi-wallet2 me-2"></i>FinTrack
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="main-nav"
          aria-expanded={isOpen}
          aria-label="Toggle navigation"
          onClick={() => setIsOpen((open) => !open)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse ${isOpen ? 'show' : ''}`} id="main-nav">
          <ul className="navbar-nav ms-auto">
            {NAV_ITEMS.map((item) => (
              <li className="nav-item" key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={closeMenu}
                className={({ isActive }) =>
                    `nav-link rounded-3 px-3 ${
                      isActive
                        ? 'fw-semibold bg-primary-subtle text-primary-emphasis'
                        : 'text-secondary'
                    }`
                  }
                >
                  <i className={`bi ${item.icon} me-1`}></i>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
