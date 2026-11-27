import { useState } from "react";
import { useTheme } from "./hooks/useTheme";
import Sidebar from "./components/Sidebar";
import SongsPage from "./pages/SongsPage";
import RecognitionPage from "./pages/RecognitionPage";
import AddSongPage from "./pages/AddSongPage";
import PlaceholderPage from "./pages/PlaceholderPage";

type Page =
  | "songs"
  | "recognition"
  | "bible"
  | "projection"
  | "add-song"
  | "settings";

export default function App() {
  const { theme, toggle } = useTheme();
  const [page, setPage] = useState<Page>("songs");

  const renderPage = () => {
    switch (page) {
      case "songs":
        return <SongsPage />;
      case "recognition":
        return <RecognitionPage />;
      case "add-song":
        return <AddSongPage />;
      case "bible":
        return (
          <PlaceholderPage
            title="Bible Intelligence"
            description="Detect and display Bible verses from live audio. Coming in Phase 4."
          />
        );
      case "projection":
        return (
          <PlaceholderPage
            title="Projection Window"
            description="Independent lyrics display for the congregation. Coming in Phase 3."
          />
        );
      case "settings":
        return (
          <PlaceholderPage
            title="Settings"
            description="Configure your church name, audio device, and preferences. Coming soon."
          />
        );
      default:
        return <SongsPage />;
    }
  };

  return (
    <div style={styles.shell}>
      <Sidebar
        active={page}
        onNavigate={(p) => setPage(p as Page)}
        theme={theme}
        onToggleTheme={toggle}
      />
      <main style={styles.main}>{renderPage()}</main>
      <div style={styles.footer}>
        <span>WorshipDesk v1.0</span>
        <span style={styles.pill}>Ready</span>
        <span style={{ marginLeft: "auto" }}>SQLite · Local</span>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  shell: {
    display: "flex",
    height: "100vh",
    width: "100vw",
    overflow: "hidden",
    flexDirection: "row",
    flexWrap: "wrap",
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    minWidth: 0,
  },
  footer: {
    width: "100%",
    background: "var(--bg2)",
    borderTop: "0.5px solid var(--line)",
    padding: "6px 16px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "10px",
    color: "var(--txt3)",
  },
  pill: {
    background: "var(--accent-bg)",
    color: "var(--accent-fg)",
    fontSize: "9px",
    borderRadius: "8px",
    padding: "2px 7px",
    border: "0.5px solid var(--accent-border)",
  },
};
