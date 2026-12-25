import React from "react";
import { useState, useRef, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { RiArrowDownSFill } from "react-icons/ri";

export default function NavSidebar({ data }) {
  const [openNav, setOpenNav] = useState(true);
  const [contentHeight, setContentHeight] = useState("0px");
  const contentRef = useRef(null);

  useEffect(() => {
    if (openNav && contentRef.current) {
      // Đặt chiều cao bằng chiều cao scroll của nội dung để có hiệu ứng slide-down
      setContentHeight(`${contentRef.current.scrollHeight + 50}px`);
    } else {
      // Đặt chiều cao về 0 khi đóng
      setContentHeight("0px");
    }
  }, [openNav]);

  const activeLink = ({ isActive }) => (isActive ? "active-link" : "");

  const { route, label, icon } = data;

  return (
    <nav className={openNav ? "nav-list-open" : ""}>
      <h4 onClick={() => setOpenNav(!openNav)} className="title-navlist">
        <p>
          <span>{icon}</span>
          <span>{label}</span>
        </p>

        <span>
          <RiArrowDownSFill />
        </span>
      </h4>
      <ul
        ref={contentRef}
        className="nav-list"
        style={{ maxHeight: contentHeight }}
      >
        {route?.map((r) => (
          <li key={r.id}>
            <NavLink to={r.route} className={activeLink}>
              {r.name}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
