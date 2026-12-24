"use client";

import { useEffect } from "react";
import { Toaster, toast } from "sonner";

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Global error", error);
    toast.error("এই মুহূর্তে পেজ খোলা যাচ্ছে না। আবার চেষ্টা করুন।", {
      id: "global-error",
    });
  }, [error]);

  return (
    <html lang="bn">
      <body
        style={{
          margin: 0,
          background: "#f8f5ef",
          color: "#0f1a2c",
          fontFamily: "'Hind Siliguri', system-ui, sans-serif",
        }}
      >
        <Toaster richColors closeButton />
        <main
          style={{
            maxWidth: 560,
            margin: "72px auto",
            padding: "40px 28px",
            textAlign: "center",
            background: "#fffdf9",
            border: "1px solid rgba(20,32,51,0.1)",
            borderRadius: 16,
            boxShadow: "0 16px 36px -20px rgba(15,26,44,0.18)",
          }}
        >
          <h1 style={{ fontSize: 28, margin: "0 0 10px" }}>
            পেজ খোলা যাচ্ছে না
          </h1>
          <p style={{ margin: "0 0 24px", color: "#4a586e", lineHeight: 1.6 }}>
            আপনার তথ্য নিরাপদ আছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।
          </p>
          <button
            type="button"
            onClick={retry}
            style={{
              background: "#0f1a2c",
              color: "#f8f5ef",
              border: 0,
              borderRadius: 10,
              padding: "12px 26px",
              fontSize: 16,
              fontFamily: "inherit",
              cursor: "pointer",
            }}
          >
            আবার চেষ্টা করুন
          </button>
          {error.digest && (
            <p style={{ marginTop: 18, fontSize: 12, color: "#7c7569" }}>
              সমস্যার কোড: {error.digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
