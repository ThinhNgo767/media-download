import React from "react";
import { Outlet } from "react-router-dom";

import "./DashBoard.css";
import NavSidebar from "../NavSidebar/NavSidebar";
import HeaderDropdown from "../HeaderDropdown/HeaderDropdown";
import { router } from "../../mock/router";
import { useWindowSize } from "../../hook/useWindowSize";

const DashBoard = () => {
  const { media, pilot } = router;
  const { width } = useWindowSize();

  return (
    <>
      <header
        className={`header-sidebar ${width > 450 ? "header-sidebar-hidden" : ""}`}
      >
        <HeaderDropdown name={media.label} router={media.route} />
        <HeaderDropdown name={pilot.label} router={pilot.route} />
      </header>
      <div className="dashBoard">
        <aside
          className={`dashboard-sidebar ${width < 450 ? "dashboard-sidebar-hidden" : ""}`}
        >
          <NavSidebar data={media} />
          <NavSidebar data={pilot} />
        </aside>

        <main className="dashboard-main-content">
          <Outlet />
        </main>
      </div>
    </>
  );
};

export default DashBoard;
