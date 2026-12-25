export const S = {
  page: {
    position: "relative",
    padding: "20px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    maxWidth: "100vw",
  },
  pageResponsive: {
    position: "relative",
    padding: "20px 5px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    maxWidth: "100vw",
  },

  modal: {
    position: "absolute",
  },

  header: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "2px",
  },
  headerIcon: {
    width: "34px",
    height: "34px",
    color: "var(--color-text)",

    borderRadius: "var(--radius)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "17px",
    flexShrink: 0,
  },
  headerIconBgOn: {
    background: "var(--accent)",
  },
  headerIconBgOff: {
    background: "var(--accent_2)",
  },

  h2: { fontSize: "17px", fontWeight: 700, letterSpacing: "-0.3px" },
  versionTag: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "10px",
    color: "var(--text-muted)",
    background: "var(--surface2)",
    border: "1px solid var(--border)",
    padding: "2px 7px",
    borderRadius: "99px",
    marginLeft: "auto",
    display: "flex",
    alignItems: "center",
    gap: "5px",
  },
  card: {
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "13px",
  },
  label: {
    fontSize: "10px",
    fontWeight: 700,
    letterSpacing: "1.2px",
    textTransform: "uppercase",
    color: "var(--text-muted)",
  },
  divider: { height: "1px", background: "var(--border)" },
  input: {
    background: "var(--surface2)",
    border: "1px solid var(--border)",
    color: "var(--text)",
    borderRadius: "var(--radius)",
    padding: "10px 12px",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "12px",
    outline: "none",
    width: "100%",
    WebkitAppearance: "none",
  },
  row: { display: "flex", gap: "8px", alignItems: "center" },
  // Buttons
  btnBase: {
    fontFamily: "'JetBrains Mono', monospace",
    fontWeight: 700,
    fontSize: "12px",
    padding: "10px 14px",
    border: "none",
    borderRadius: "var(--radius)",
    cursor: "pointer",
    whiteSpace: "nowrap",
    letterSpacing: "0.3px",
    WebkitAppearance: "none",
  },
  // Media options
  mediaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3,1fr)",
    gap: "7px",
  },
  mediaOpt: (selected) => ({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "4px",
    background: "var(--surface2)",
    border: `1.5px solid ${selected ? "var(--accent)" : "var(--border)"}`,
    borderRadius: "var(--radius)",
    padding: "10px 6px",
    cursor: "pointer",
    background: selected ? "rgba(0,136,204,0.09)" : "var(--surface2)",
    transition: "border-color .15s, background .15s",
    userSelect: "none",
    WebkitUserSelect: "none",
  }),
  mediaIcon: { fontSize: "18px", lineHeight: 1 },
  mediaLbl: (selected) => ({
    fontSize: "11px",
    fontWeight: 700,
    color: selected ? "var(--text)" : "var(--text-dim)",
  }),
  mediaSub: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    color: "var(--text-muted)",
  },
  // File list
  fileItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "var(--surface2)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    padding: "8px 10px",
    gap: "8px",
  },
  fileExt: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "11px",
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: "4px",
    padding: "2px 7px",
    color: "var(--accent)",
    textTransform: "uppercase",
    minWidth: "70px",
  },
  fileSize: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "11px",
    color: "var(--text-muted)",
    width: "10%",
  },
  fileDuration: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "11px",
    color: "var(--text-muted)",
    width: "10%",
  },
  fileCover: {
    width: "20%",
    height: "auto",
    aspectRatio: "9 / 16",
    objectFit: "fill",
  },
  // Log
  logWrap: {
    background: "#09090b",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    overflow: "hidden",
  },
  logHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "8px 13px",
    background: "var(--surface)",
    borderBottom: "1px solid var(--border)",
  },
  logHeaderLabel: {
    fontSize: "10px",
    fontWeight: 700,
    letterSpacing: "1.2px",
    textTransform: "uppercase",
    color: "var(--text-muted)",
  },
  log: {
    height: "200px",
    overflowY: "auto",
    padding: "10px 13px",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "11px",
    lineHeight: "1.7",
  },
  logLine: { display: "flex", gap: "9px" },
  logTime: { color: "var(--text-muted)", flexShrink: 0 },
  logMsg: (cls) => ({
    wordBreak: "break-all",
    color:
      cls === "success"
        ? "var(--green)"
        : cls === "error"
          ? "var(--red)"
          : cls === "info"
            ? "#60a5fa"
            : cls === "warn"
              ? "var(--yellow)"
              : "var(--text-dim)",
  }),
  // Status bar
  statusBar: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "11px",
    color: "var(--text-muted)",
    padding: "0 2px",
  },
  dot: (type) => ({
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    flexShrink: 0,
    background:
      type === "ready"
        ? "var(--green)"
        : type === "error"
          ? "var(--red)"
          : type === "busy"
            ? "var(--yellow)"
            : "var(--text-muted)",
    boxShadow:
      type === "ready"
        ? "0 0 6px var(--green)"
        : type === "busy"
          ? "0 0 6px var(--yellow)"
          : "none",
  }),
};
