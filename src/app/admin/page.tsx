"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/types";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";

const SESSION_KEY = "ikyy-jasdor-admin-pwd";

export default function AdminPage() {
  const [password, setPassword] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch("/api/products", { cache: "no-store" });
        if (res.ok) {
          setProducts((await res.json()) as Product[]);
        }
      } catch {
        // ignore
      }

      try {
        const saved = window.sessionStorage.getItem(SESSION_KEY);
        if (saved) {
          const check = await fetch("/api/admin/auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password: saved }),
          });
          if (check.ok) {
            setPassword(saved);
          } else {
            window.sessionStorage.removeItem(SESSION_KEY);
          }
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <ProductGridSkeleton count={4} />
      </div>
    );
  }

  if (!password) {
    return (
      <AdminLogin
        onSuccess={(pwd) => {
          try {
            window.sessionStorage.setItem(SESSION_KEY, pwd);
          } catch {
            // ignore
          }
          setPassword(pwd);
        }}
      />
    );
  }

  return (
    <AdminDashboard
      initialProducts={products}
      adminPassword={password}
      onLogout={() => {
        try {
          window.sessionStorage.removeItem(SESSION_KEY);
        } catch {
          // ignore
        }
        setPassword(null);
      }}
    />
  );
}
