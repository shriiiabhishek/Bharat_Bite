import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { FLASK_BLUEPRINT_FILES } from "../data/flaskBlueprintFiles";

export function FlaskBlueprintSection() {
  const [activePath, setActivePath] = useState(FLASK_BLUEPRINT_FILES[0].path);
  const [copied, setCopied] = useState(false);

  const activeFile =
    FLASK_BLUEPRINT_FILES.find((f) => f.path === activePath) ?? FLASK_BLUEPRINT_FILES[0];

  const groups: Array<"Setup" | "Backend" | "Templates" | "Static"> = [
    "Setup",
    "Backend",
    "Templates",
    "Static",
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="bb-section bb-section-alt" id="flask-setup">
      <div className="bb-container">
        <div className="bb-section-header">
          <div>
            <h2 className="bb-section-title">Phase 1 Python, Flask &amp; SQLite Source Files</h2>
            <p className="bb-section-desc">
              Every requested Phase 1 file—VS Code setup, virtual environment commands,
              requirements, SQLAlchemy models, Jinja2 templates, and Vanilla CSS3—is saved under{" "}
              <span className="bb-mono">bharatbite_flask/</span> and inspectable below.
            </p>
          </div>
        </div>

        <div className="bb-blueprint-shell">
          <div className="bb-blueprint-sidebar" role="tablist" aria-label="Flask Phase 1 files">
            {groups.map((group) => (
              <div key={group}>
                <div className="bb-blueprint-group-title">{group}</div>
                {FLASK_BLUEPRINT_FILES.filter((f) => f.group === group).map((file) => (
                  <button
                    key={file.path}
                    type="button"
                    role="tab"
                    aria-selected={activePath === file.path}
                    className={`bb-file-btn ${activePath === file.path ? "is-active" : ""}`}
                    onClick={() => {
                      setActivePath(file.path);
                      setCopied(false);
                    }}
                  >
                    <span>{file.path}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>

          <div className="bb-code-pane">
            <div className="bb-code-toolbar">
              <span className="bb-code-filename">bharatbite_flask/{activeFile.path}</span>
              <button
                type="button"
                className="bb-festival-strip-btn"
                onClick={handleCopy}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy File"}
              </button>
            </div>
            <div className="bb-code-desc">{activeFile.description}</div>
            <pre className="bb-code-pre">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
