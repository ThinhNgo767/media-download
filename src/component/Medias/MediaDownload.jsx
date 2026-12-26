import { useState, useEffect, useRef } from "react";
import { FcKindle, FcList } from "react-icons/fc";
import {
  HiOutlineDownload,
  HiFolderDownload,
  HiCheck,
  HiOutlineRefresh,
} from "react-icons/hi";
import "./MediaDownload.css";

// ── Helpers ───────────────────────────────────────────────────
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
  const cls = ["md-btn", variant === "primary" ? "primary" : "", className]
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
export default function MediaDownload() {
  const [url, setUrl] = useState("");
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

  function displayText(text, length, hide) {
    if (!text) return "";

    if (text.length > Number(length)) {
      return `${text.slice(0, Number(hide))}...${text.slice(
        -8,
        text.length + 1,
      )}`;
    } else {
      return text;
    }
  }

  // Kiểm tra server khi load
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${uri}/api/v1/social/status`, {
          headers: { "x-api-key": key },
        });
        const data = await res.json();
        if (data.ready) {
          addLog("🟢 App đã sẵn sàng!");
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
      addLog("⚠ Vui lòng nhập link hợp lệ!");
      return;
    }

    setBusy(true);
    setFileList([]);
    setDot("busy", "Đang phân tích...");
    addLog("🔍 Đang phân tích link...");
    try {
      const res = await fetch(
        `${uri}/api/v1/social/multimedia?url=${encodeURIComponent(link)}`,
        { headers: { "x-api-key": key } },
      );
      const data = await res.json();
      const {
        result: { datas },
        cover,
      } = data;

      const arr = Object.values(datas);

      if (!data.ok) throw new Error(data.error);

      const list = arr.map((f) => ({
        ...f,
        cover,
        downloading: false,
        done: false,
        dlError: null,
      }));
      setFileList(list);
      addLog(
        `✅ Tìm thấy ${data.totals} file. Nhấn "Tải" để download từng file.`,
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
    const dlUrl = `${uri}/api/proxy-download?url=${file.url}&filename=${file.filename}`;
    const name = file.filename;

    setFileList((prev) =>
      prev.map((f) =>
        f.index === file.index
          ? { ...f, downloading: true, progress: 0, dlError: null }
          : f,
      ),
    );
    addLog(`⏳ Bắt đầu tải file ${file.index + 1}/${fileList.length}...`);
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
      a.download = `${name}`;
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
        addLog(`✅ File ${file.filename} đã được gửi về trình duyệt!`);
        const allDone = fileList.every((f) => f.index === file.index || f.done);
        if (allDone) {
          setDot("ready", "Hoàn tất!");
          addLog("🎉 Tất cả file đã được tải!");
        }
      }, 1200);
    } catch (error) {
      console.error("Lỗi tải file:", error);
      addLog(`❌ File ${file.filename} tải thất bại: ${error.message}`);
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
    setTimeout(() => {
      setFileList((prev) =>
        prev.map((f) =>
          f.index === idx ? { ...f, done: false, progress: 0 } : f,
        ),
      );
    }, 500);
  }

  function deleteItemDownloadDone(index) {
    setFileList((prev) => prev.filter((i) => i.index !== index));
  }

  function clearLog() {
    setLogs([]);
    setTimeout(() => {
      addLog("🟢 App đã sẵn sàng!");
    }, 500);
  }

  const ready = status.type === "ready";

  const hideText = displayText(url, 22, 12);

  return (
    <div className="md-page">
      {/* Header */}
      <div className="md-header">
        <div className={`md-header-icon ${ready ? "on" : "off"}`}>▶</div>
        <h2 className="md-title">Social Downloader</h2>
        <span className="md-version-tag">
          <span className={`md-dot ${ready ? "on" : "off"}`}></span>
          v3.0.1
        </span>
      </div>

      {/* Config card */}
      <div className="md-card">
        <div className="md-divider" />

        <span className="md-label">Link Social</span>

        <div className="md-row">
          <div className="md-input-wrap">
            <input
              className="md-input"
              type="url"
              inputMode="url"
              placeholder="Dán link media... vào đây..."
              value={hideText}
              onChange={(e) => setUrl(e.target.value)}
              disabled={busy}
              onKeyDown={(e) => e.key === "Enter" && !busy && handleFetch()}
              name="targetURL"
            />
            <button
              className={`md-input-clear ${url === "" ? "hidden" : ""}`}
              onClick={() => setUrl("")}
              type="button"
              aria-label="Clear input"
            >
              ✖️
            </button>
          </div>

          <Btn
            onClick={handlePaste}
            disabled={busy}
            className="pill"
            title="Paste"
          >
            <FcKindle className="md-icon-sm" />
          </Btn>
          <Btn
            onClick={handlePaste}
            disabled={busy}
            className="pill"
            title="History"
          >
            <FcList className="md-icon-sm" />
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
        <div className="md-card">
          <div className="md-file-list-header">
            <span className="md-label">File tìm thấy ({fileList.length})</span>
            {fileList.length > 1 && (
              <Btn variant="primary" className="sm" onClick={downloadAll}>
                <HiFolderDownload className="md-icon-md" /> Tải tất cả
              </Btn>
            )}
          </div>

          {fileList.map((file) => (
            <div key={file.index} className="md-file-item">
              <img
                src={file.cover}
                className="md-file-cover"
                loading="eager"
                alt={`cover-${file.index}`}
              />

              <div className="md-file-info">
                <div className="md-file-tags">
                  <span className="md-file-tag">{file.format}</span>
                  <span className="md-file-tag">{file.quality}</span>
                </div>

                {file.done ? (
                  <span className="md-file-done-actions">
                    <button
                      className="md-file-done-btn check"
                      type="button"
                      onClick={() => deleteItemDownloadDone(file.index)}
                    >
                      <HiCheck />
                    </button>
                    <button
                      className="md-file-done-btn refresh"
                      type="button"
                      onClick={() => reDownload(file.index)}
                    >
                      <HiOutlineRefresh />
                    </button>
                  </span>
                ) : (
                  <>
                    {file.downloading && (
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span className="text_download">
                          <small>Downloading</small>
                          <span className="ani-down">
                            <small>.</small>
                            <small>.</small>
                            <small>.</small>
                          </span>
                        </span>
                        <div
                          id="progressContainer"
                          style={{
                            backgroundColor: "#cccccc",
                            height: "13px",
                          }}
                        >
                          <div
                            id="progressBar"
                            style={{
                              width: `${file.progress}0%`,
                              height: "13px",
                              backgroundColor: "rgba(151, 183, 43, 1)",
                            }}
                          >
                            <small>{file.progress || 0}%</small>
                          </div>
                        </div>
                      </div>
                    )}
                    <Btn
                      variant="primary"
                      className="sm"
                      onClick={() => downloadFile(file)}
                      disabled={file.downloading}
                    >
                      <HiOutlineDownload /> Tải
                    </Btn>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Log placeholder (giữ nguyên vị trí, chưa có UI log) */}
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
      <div className="md-modal"></div>
    </div>
  );
}
