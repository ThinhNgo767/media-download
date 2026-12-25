import React from "react";
import { NavLink } from "react-router-dom";
import { useState } from "react";

import "./HeaderDropdown.css";

export default function HeaderDropdown({ name, router }) {
  const [showDropdown, setShowDropdown] = useState(false);

  const activeLink = ({ isActive }) => (isActive ? "active-link" : "");

  return (
    <div className="header_dropdown">
      <div className="dropdown">
        <button
          onClick={() => setShowDropdown((prev) => !prev)}
          className="dropbtn"
        >
          {name}
        </button>
        <div
          id="myDropdown"
          className={`dropdown-content ${showDropdown ? "show" : ""}`}
        >
          {router.map((r, i) => (
            <NavLink
              to={r.route}
              className={activeLink}
              key={i}
              onClick={() => setShowDropdown((prev) => !prev)}
            >
              {r.name}
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
}
