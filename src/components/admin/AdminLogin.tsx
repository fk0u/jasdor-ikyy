"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { APP_NAME } from "@/lib/constants";

interface AdminLoginProps {
  onSuccess: (password: string) => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!password.trim()) {
      setError("Masukkan password admin terlebih dahulu.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password.trim() }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          message?: string;
        };
        setError(data.message || "Password tidak valid.");
        return;
      }

      onSuccess(password.trim());
    } catch {
      setError("Gagal terhubung ke server. Coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md rounded-[26px] glass-surface border border-white/[0.1] p-7 shadow-elevated"
      >
        <div className="mx-auto mb-5 h-14 w-14 rounded-[18px] bg-obsidian-900 border border-gold/40 flex items-center justify-center shadow-gold-sm">
          <ShieldCheck className="h-7 w-7 text-gold-light" strokeWidth={1.8} />
        </div>

        <div className="text-center mb-6">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">
            {APP_NAME}
          </p>
          <h1 className="mt-1 font-serif text-[26px] font-semibold text-ink">
            Admin Dashboard
          </h1>
          <p className="mt-1.5 text-[13px] text-ink-secondary">
            Masukkan password admin untuk mengelola katalog & harga promo.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="text-[13px] font-medium text-ink flex items-center gap-1.5"
            >
              <Lock className="h-3.5 w-3.5 text-gold" />
              Password Admin
            </label>
            <div className="relative">
              <Input
                id="admin-password"
                type={showPwd ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password..."
                className="pr-11"
                error={error}
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                aria-label={
                  showPwd ? "Sembunyikan password" : "Lihat password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-tertiary hover:text-ink transition-colors p-1"
              >
                {showPwd ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {error && <p className="text-[12px] text-danger">{error}</p>}
          </div>

          <Button
            type="submit"
            size="lg"
            isLoading={isLoading}
            className="w-full"
          >
            <span>Masuk ke Dashboard</span>
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/[0.08] text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[12.5px] text-ink-secondary hover:text-gold-light transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Halaman Customer</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
