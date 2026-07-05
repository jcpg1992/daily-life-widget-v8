function DevPanel({
  open,
  onToggleOpen,
  onExportBackup,
  onImportBackup,
  onImportBackupText,
  onExportThemeBackup,
  onImportThemeBackup,
  onResetTheme,
  onClearAll,
  fallback,
  onDismissFallback,
}) {
  const backupInputRef = React.useRef(null);
  const themeInputRef = React.useRef(null);
  const fallbackTextRef = React.useRef(null);
  const [pastedBackupJson, setPastedBackupJson] = React.useState("");

  const copyFallbackJson = async () => {
    if (!fallback?.json) return;
    try {
      await navigator.clipboard.writeText(fallback.json);
    } catch {
      fallbackTextRef.current?.focus();
      fallbackTextRef.current?.select();
      return;
    }
    fallbackTextRef.current?.focus();
    fallbackTextRef.current?.select();
  };

  return (
    <>
      <button className="dev-launcher utilities-launcher" onClick={onToggleOpen} type="button">
        Utilities
      </button>
      {open && (
        <aside className="dev-panel utilities-panel" aria-label="Utilities">
          <div className="dev-panel-title">
            <strong>Utilities</strong>
            <button onClick={onToggleOpen} type="button" aria-label="Close utilities">×</button>
          </div>

          <div className="dev-section utilities-section">
            <button onClick={onExportBackup} type="button">Export Backup</button>
            <button onClick={() => backupInputRef.current?.click()} type="button">Import Backup</button>
            <details className="backup-paste-import">
              <summary>Paste Backup JSON</summary>
              <textarea
                aria-label="Paste backup JSON"
                onChange={(event) => setPastedBackupJson(event.target.value)}
                placeholder="Paste backup JSON here"
                value={pastedBackupJson}
              />
              <button
                onClick={() => {
                  onImportBackupText?.(pastedBackupJson);
                  setPastedBackupJson("");
                }}
                type="button"
              >
                Import Pasted Backup
              </button>
            </details>
            <button onClick={onExportThemeBackup} type="button">Export Theme Backup</button>
            <button onClick={() => themeInputRef.current?.click()} type="button">Import Theme Backup</button>
            <button onClick={onResetTheme} type="button">Reset Theme to Locked Defaults</button>
            <input
              ref={backupInputRef}
              accept="application/json,text/plain,.json,.txt"
              hidden
              onChange={(event) => {
                onImportBackup(event.target.files?.[0]);
                event.target.value = "";
              }}
              type="file"
            />
            <input
              ref={themeInputRef}
              accept="application/json,text/plain,.json,.txt"
              hidden
              onChange={(event) => {
                onImportThemeBackup(event.target.files?.[0]);
                event.target.value = "";
              }}
              type="file"
            />
            <button className="danger" onClick={onClearAll} type="button">Reset Data</button>
          </div>
          {fallback && (
            <div className="backup-fallback" role="status">
              <div className="backup-fallback-head">
                <strong>{fallback.message}</strong>
                {fallback.filename && <span>{fallback.filename}</span>}
              </div>
              {fallback.json && (
                <>
                  <textarea
                    ref={fallbackTextRef}
                    readOnly
                    value={fallback.json}
                    onFocus={(event) => event.target.select()}
                    aria-label="Backup JSON"
                  />
                  <div className="backup-fallback-actions">
                    <button onClick={copyFallbackJson} type="button">Copy / Select JSON</button>
                    <button onClick={onDismissFallback} type="button">Hide</button>
                  </div>
                </>
              )}
            </div>
          )}
        </aside>
      )}
    </>
  );
}

window.HabitTrackerComponents = {
  ...(window.HabitTrackerComponents || {}),
  DevPanel,
};
