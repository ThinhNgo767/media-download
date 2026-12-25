import { useState, useEffect, useRef } from "react";
import { FcPicture, FcClapperboard, FcKindle, FcList } from "react-icons/fc";
import {
  HiOutlineDownload,
  HiFolderDownload,
  HiCheck,
  HiOutlineRefresh,
} from "react-icons/hi";
import "./TelegramDownload.css";

// ── Helpers ───────────────────────────────────────────────────
function formatSize(bytes) {
  if (!bytes) return null;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}
function formatDuration(seconds) {
  if (!seconds) return null;
  const totalSeconds = Math.floor(seconds);
  const hour = Math.floor(totalSeconds / 60 / 60);
  const mins = Math.floor((totalSeconds / 60) % 60);
  const secs = totalSeconds % 60;
  if (hour === 0) {
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(hour).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
function classify(msg) {
  if (msg.startsWith("✅") || msg.startsWith("🎉") || msg.startsWith("🟢"))
    return "success";
  if (msg.startsWith("❌")) return "error";
  if (msg.startsWith("⏳") || msg.startsWith("📦") || msg.startsWith("🔍"))
    return "info";
  if (msg.startsWith("⚠")) return "warn";
  return "";
}

// ── Nút tái sử dụng ──────────────────────────────────────────
function Btn({
  onClick,
  disabled,
  variant = "secondary",
  className = "",
  children,
  title = "",
}) {
  const cls = ["tg-btn", variant === "primary" ? "primary" : "", className]
    .filter(Boolean)
    .join(" ");
  return (
    <button className={cls} onClick={onClick} disabled={disabled} title={title}>
      {children}
    </button>
  );
}

const uri = import.meta.env.VITE_URI_ROOT_API;
const key = import.meta.env.VITE_API_KEY;

// ── App chính ─────────────────────────────────────────────────
export default function TelegramDownload() {
  const [url, setUrl] = useState("");
  const [prefix, setPrefix] = useState("");
  const [filter, setFilter] = useState("all");
  const [status, setStatus] = useState({ type: "", text: "Đang khởi động..." });
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState([]);
  const [fileList, setFileList] = useState([]);
  const logRef = useRef(null);

  // Tự scroll log xuống dưới
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  function addLog(msg) {
    const time = new Date().toLocaleTimeString("vi-VN");
    setLogs((prev) => [...prev, { time, msg, cls: classify(msg) }]);
  }
  function setDot(type, text) {
    setStatus({ type, text });
  }

  // Kiểm tra server khi load
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${uri}/api/v1/telegram/status`);
        const data = await res.json();
        if (data.ready) {
          addLog("🟢 Bot đã sẵn sàng!");
          setDot("ready", "Sẵn sàng");
        } else {
          addLog("⚠ Server đang khởi động Telegram...");
          setDot("busy", "Đang kết nối...");
        }
      } catch {
        addLog("❌ Không kết nối được server. Đảm bảo server.js đang chạy.");
        setDot("error", "Mất kết nối server");
      }
    })();
  }, []);

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
    } catch {
      addLog("⚠ Không đọc được clipboard — hãy dán thủ công.");
    }
  }

  async function handleFetch() {
    const link = url.trim();
    if (!link) {
      addLog("⚠ Vui lòng nhập link Telegram.");
      return;
    }
    if (!link.includes("t.me/")) {
      addLog("❌ Link phải chứa t.me/");
      return;
    }
    setBusy(true);
    setFileList([]);
    setDot("busy", "Đang phân tích...");
    addLog("🔍 Đang phân tích link...");
    try {
      const res = await fetch(
        `${uri}/api/info?link=${encodeURIComponent(link)}&filter=${filter}`,
      );
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      const list = data.files.map((f) => ({
        ...f,
        downloading: false,
        done: false,
        dlError: null,
      }));
      setFileList(list);
      addLog(
        `✅ Tìm thấy ${data.total} file. Nhấn "Tải" để download từng file.`,
      );
      setDot("ready", "Sẵn sàng tải");
    } catch (e) {
      addLog(`❌ ${e.message}`);
      setDot("error", "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  async function downloadFile(file) {
    const dlUrl = `${uri}${file.download.trim()}`;
    const name = prefix ? prefix : file.defaultName;

    setFileList((prev) =>
      prev.map((f) =>
        f.index === file.index
          ? { ...f, downloading: true, progress: 0, dlError: null }
          : f,
      ),
    );
    addLog(
      `⏳ Bắt đầu tải file ${file.index + 1}/${fileList.length} (${name}.${file.ext})...`,
    );
    addLog(`📦 Safari sẽ hỏi lưu vào "Photos" hoặc "Files".`);

    try {
      const response = await fetch(dlUrl, {
        method: "GET",
        headers: { "x-api-key": key },
      });
      if (!response.ok) throw new Error("Không thể tải file từ server");

      const contentLength = response.headers.get("Content-Length");
      const totalBytes = contentLength ? parseInt(contentLength, 10) : 0;
      const reader = response.body.getReader();
      let loadedBytes = 0;
      const chunks = [];
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        loadedBytes += value.length;
        if (totalBytes > 0) {
          const percent = Math.round((loadedBytes / totalBytes) * 100);
          setFileList((prev) =>
            prev.map((f) =>
              f.index === file.index ? { ...f, progress: percent } : f,
            ),
          );
        }
      }

      const contentType =
        response.headers.get("Content-Type") || "application/octet-stream";
      const blob = new Blob(chunks, { type: contentType });
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${name}_${file.index}.${file.ext}`;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);

      setTimeout(() => {
        setFileList((prev) =>
          prev.map((f) =>
            f.index === file.index
              ? { ...f, downloading: false, progress: 100, done: true }
              : f,
          ),
        );
        addLog(
          `✅ File ${file.defaultName}.${file.ext} đã được gửi về trình duyệt!`,
        );
        const allDone = fileList.every((f) => f.index === file.index || f.done);
        if (allDone) {
          setDot("ready", "Hoàn tất!");
          addLog("🎉 Tất cả file đã được tải!");
        }
      }, 1200);
    } catch (error) {
      console.error("Lỗi tải file:", error);
      addLog(
        `❌ File ${file.defaultName}.${file.ext} tải thất bại: ${error.message}`,
      );
      setFileList((prev) =>
        prev.map((f) =>
          f.index === file.index
            ? { ...f, downloading: false, dlError: error.message }
            : f,
        ),
      );
    }
  }

  async function downloadAll() {
    for (const file of fileList) {
      if (file.done) continue;
      downloadFile(file);
      await new Promise((r) => setTimeout(r, 800));
    }
  }

  function reDownload(idx) {
    setFileList((prev) =>
      prev.map((f) => (f.index === idx ? { ...f, done: false } : f)),
    );
  }

  function clearLog() {
    setLogs([]);
    setTimeout(() => {
      addLog("🟢 Bot đã sẵn sàng!");
    }, 500);
  }

  const MEDIA_OPTIONS = [
    { value: "all", icon: "📥", label: "Tất cả", sub: "video + ảnh" },
    { value: "video", icon: "🎬", label: "Video", sub: "mp4, mkv..." },
    { value: "image", icon: "🖼", label: "Ảnh", sub: "jpg, png..." },
  ];

  const ready = status.type === "ready";

  return (
    <div className="tg-page">
      {/* Header */}
      <div className="tg-header">
        <div className={`tg-header-icon ${ready ? "on" : "off"}`}>✈</div>
        <h2 className="tg-title">Telegram Downloader</h2>
        <span className="tg-version-tag">
          <span className={`tg-dot ${ready ? "on" : "off"}`}></span>
          v3.0.1
        </span>
      </div>

      {/* Config card */}
      <div className="tg-card">
        <span className="tg-label">Tên file (tuỳ chọn)</span>
        <input
          className="tg-input"
          type="text"
          placeholder="Prefix tên file, để trống = tự đặt..."
          value={prefix}
          onChange={(e) => setPrefix(e.target.value)}
          disabled={busy}
          name="prefix"
        />

        <div className="tg-divider" />

        {/* Media filter */}
        <span className="tg-label">Loại phương tiện</span>
        <div className="tg-media-grid">
          {MEDIA_OPTIONS.map((opt) => (
            <div
              key={opt.value}
              className={`tg-media-opt ${filter === opt.value ? "selected" : ""}`}
              onClick={() => !busy && setFilter(opt.value)}
            >
              <span className="tg-media-icon">{opt.icon}</span>
              <span className="tg-media-lbl">{opt.label}</span>
              <span className="tg-media-sub">{opt.sub}</span>
            </div>
          ))}
        </div>

        <div className="tg-divider" />

        {/* Link */}
        <span className="tg-label">Link Telegram</span>
        <div className="tg-row">
          <input
            className="tg-input grow"
            type="url"
            inputMode="url"
            placeholder="Dán link t.me/... vào đây..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={busy}
            onKeyDown={(e) => e.key === "Enter" && !busy && handleFetch()}
            name="targetURL"
          />
          <Btn
            onClick={handlePaste}
            disabled={busy}
            className="pill"
            title="Paste"
          >
            <FcKindle className="tg-icon-sm" />
          </Btn>
          <Btn
            onClick={handlePaste}
            disabled={busy}
            className="pill"
            title="History"
          >
            <FcList className="tg-icon-sm" />
          </Btn>
        </div>

        <Btn
          variant="primary"
          onClick={handleFetch}
          disabled={busy || !url.trim()}
        >
          {busy ? "⏳ Đang xử lý..." : "🔍 Phân tích link"}
        </Btn>
      </div>

      {/* File list */}
      {fileList.length > 0 && (
        <div className="tg-card">
          <div className="tg-file-list-header">
            <span className="tg-label">File tìm thấy ({fileList.length})</span>
            {fileList.length > 1 && (
              <Btn variant="primary" className="sm" onClick={downloadAll}>
                <HiFolderDownload className="tg-icon-md" /> Tải tất cả
              </Btn>
            )}
          </div>

          {fileList.map((file) => (
            <div key={file.index} className="tg-file-item">
              <span className="tg-file-icon">
                {file.ext === "mp4" ? <FcClapperboard /> : <FcPicture />}
              </span>
              <span className="tg-file-ext">{file.mimeType}</span>
              <span className="tg-file-size">
                {file.size ? formatSize(file.size) : <i>None</i>}
              </span>
              <span className="tg-file-duration">
                {file.duration ? formatDuration(file.duration) : <i>None</i>}
              </span>

              {file.done ? (
                <span className="tg-file-done-actions">
                  <button className="tg-file-done-btn check">
                    <HiCheck />
                  </button>
                  <button
                    className="tg-file-done-btn refresh"
                    onClick={() => reDownload(file.index)}
                  >
                    <HiOutlineRefresh />
                  </button>
                </span>
              ) : file.downloading ? (
                <span className="tg-file-progress">
                  <small>{file.progress || 0}%</small>
                  <span
                    className="tg-file-progress-bar"
                    style={{ width: `${file.progress || 0}%` }}
                  />
                </span>
              ) : (
                <Btn
                  variant="primary"
                  className="sm"
                  onClick={() => downloadFile(file)}
                  disabled={file.downloading}
                >
                  <HiOutlineDownload /> Tải
                </Btn>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Log */}
      <div className="tg-log-wrap">
        <div className="tg-log-header">
          <span className="tg-log-header-label">📟 Console</span>
          <Btn onClick={clearLog} className="xs">
            Xoá
          </Btn>
        </div>
        <div className="tg-log" ref={logRef}>
          {logs.map((l, i) => (
            <div key={i} className="tg-log-line">
              <span className="tg-log-time">{l.time}</span>
              <span className={`tg-log-msg ${l.cls}`}>{l.msg}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="tg-modal"></div>
    </div>
  );
}
