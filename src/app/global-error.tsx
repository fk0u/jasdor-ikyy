"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Global Error Boundary]", error);
  }, [error]);

  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAF6F0",
          color: "#141615",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "20px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "420px",
            backgroundColor: "#FFFFFF",
            borderRadius: "28px",
            padding: "32px",
            textAlign: "center",
            boxShadow: "0 12px 32px rgba(20, 22, 21, 0.08)",
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: "42px",
              fontWeight: 800,
              color: "#DC2626",
            }}
          >
            500
          </p>
          <h1 style={{ margin: "8px 0 10px", fontSize: "22px" }}>
            Sistem Sedang Memulihkan Diri
          </h1>
          <p
            style={{
              margin: "0 0 24px",
              fontSize: "14px",
              color: "#5B5F5C",
              lineHeight: 1.55,
            }}
          >
            Terjadi gangguan tak terduga pada aplikasi IKYY JASDOR. Silakan muat
            ulang halaman ini.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              width: "100%",
              height: "48px",
              borderRadius: "9999px",
              border: "none",
              backgroundColor: "#1B3B2E",
              color: "#FAF6F0",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Muat Ulang Aplikasi
          </button>
        </div>
      </body>
    </html>
  );
}
