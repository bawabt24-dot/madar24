"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, ArrowRight } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "فشل تسجيل الدخول");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#1f2937] px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="bg-[#2f2f2f] px-6 py-5 text-center text-white">
          <img
            src="/images/logo.jpg"
            alt="وكالة مصر 27"
            className="mx-auto mb-2 h-16 w-16 rounded-lg bg-white object-contain p-0.5 shadow"
          />
          <h1 className="text-xl font-black">
            غرفة تحرير وكالة <span className="text-[#c90000]">مصر 27</span>
          </h1>
          <p className="mt-1 text-xs text-gray-300">
            تسجيل دخول المديرين والصحفيين والمحررين
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="rounded bg-red-50 p-3 text-center text-xs font-bold text-[#c90000]">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-bold text-gray-700">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail className="absolute right-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@misr27.com"
                className="w-full rounded-lg border border-gray-300 py-2 pl-3 pr-9 text-sm focus:border-[#c90000] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-gray-700">
              كلمة المرور
            </label>
            <div className="relative">
              <Lock className="absolute right-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-gray-300 py-2 pl-3 pr-9 text-sm focus:border-[#c90000] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#c90000] py-2.5 text-sm font-extrabold text-white transition hover:bg-[#a30000] disabled:opacity-60"
          >
            {loading ? "جاري التحقق..." : "دخول إلى لوحة التحكم"}
          </button>

          <div className="pt-2 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-[#c90000]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>العودة إلى واجهة الموقع</span>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
