"use client";

/*
 * Global error boundary (Next.js app/global-error.tsx): replaces the root
 * layout when even the layout fails. Must define its own <html>/<body> and
 * cannot rely on globals.css, so styles are inline.
 */

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          background: "#eef2f7",
          color: "#0f1e3d",
          display: "flex",
          justifyContent: "center",
          minHeight: "100dvh",
        }}
      >
        <main
          style={{
            width: "100%",
            maxWidth: 430,
            minHeight: "100dvh",
            boxSizing: "border-box",
            borderLeft: "2px solid #cbd5e1",
            borderRight: "2px solid #cbd5e1",
            background: "#ffffff",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "40px 24px",
            textAlign: "center",
          }}
        >
          <span
            aria-hidden
            style={{
              display: "grid",
              placeItems: "center",
              width: 64,
              height: 64,
              borderRadius: 20,
              border: "2px solid #fecaca",
              background: "#fef2f2",
              fontSize: 28,
            }}
          >
            ⚠
          </span>
          <h1 style={{ margin: "20px 0 0", fontSize: 24, fontWeight: 800, color: "#0b1b3a" }}>
            Something went wrong
          </h1>
          <p style={{ margin: "10px 0 0", maxWidth: 320, fontSize: 14, lineHeight: 1.55, color: "#64748b" }}>
            Ascend hit an unexpected error. Your saved data on the server is safe — try again.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: 24,
              width: "100%",
              minHeight: 52,
              borderRadius: 15,
              border: "none",
              background: "linear-gradient(to right, #2f6fed, #2456e6)",
              color: "#fff",
              fontSize: 15,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          <a
            href="/"
            style={{
              marginTop: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              minHeight: 48,
              borderRadius: 14,
              border: "2px solid #cbd5e1",
              background: "#fff",
              color: "#475569",
              fontSize: 14,
              fontWeight: 800,
              textDecoration: "none",
              boxSizing: "border-box",
            }}
          >
            Open Ascend
          </a>
          <details style={{ marginTop: 24, width: "100%", textAlign: "left" }}>
            <summary
              style={{
                cursor: "pointer",
                textAlign: "center",
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#94a3b8",
              }}
            >
              Technical detail
            </summary>
            <p
              style={{
                margin: "10px 0 0",
                width: "100%",
                boxSizing: "border-box",
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                background: "#f8fafc",
                padding: "10px 12px",
                fontFamily: "ui-monospace, monospace",
                fontSize: 11,
                lineHeight: 1.5,
                color: "#64748b",
                wordBreak: "break-word",
                textAlign: "left",
              }}
            >
              {error.message}
              {error.digest ? `\nID: ${error.digest}` : ""}
            </p>
          </details>
        </main>
      </body>
    </html>
  );
}
