import "./App.css";
import { Routes, Route } from "react-router-dom";
import { router } from "./mock/router";

import { useWindowSize } from "./hook/useWindowSize";
import HeaderDropdown from "./component/HeaderDropdown/HeaderDropdown";
import NavSidebar from "./component/NavSidebar/NavSidebar";
import DashBoard from "./component/DashBoard/DashBoard";
import TelegramDownload from "./component/Telegram/TelegramDownload";
import MediaDownload from "./component/Medias/MediaDownload";
import PilotAddAccount from "./component/PilotAddAccount/PilotAddAccount";
// ── App chính ─────────────────────────────────────────────────
export default function App() {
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

      <aside
        className={`dashboard-sidebar ${width < 450 ? "dashboard-sidebar-hidden" : ""}`}
      >
        <NavSidebar data={media} />
        <NavSidebar data={pilot} />
      </aside>
      <div className="App dashBoard">
        <main className="dashboard-main-content">
          <Routes>
            <Route path="/" element={<TelegramDownload />} />
            <Route path="/social" element={<MediaDownload />} />
            <Route path="/add-account" element={<PilotAddAccount />} />
          </Routes>
        </main>
      </div>
    </>
  );
}
