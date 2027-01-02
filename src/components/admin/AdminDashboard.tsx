"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Newspaper,
  PenTool,
  Users,
  HardDrive,
  LogOut,
  ExternalLink,
  Plus,
  Trash2,
  Edit3,
  CheckCircle,
  Clock,
  Flame,
  Star,
  Upload,
  Copy,
  UserPlus,
  Shield,
  KeyRound,
  Bot,
  Share2,
} from "lucide-react";
import { formatBytes } from "@/lib/utils";

interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  title: string;
  avatar: string | null;
  canPublishDirectly: boolean;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface ArticleRow {
  id: string;
  title: string;
  subtitle: string | null;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string;
  imageCaption: string | null;
  status: string;
  isBreaking: boolean;
  isFeatured: boolean;
  isOpinion: boolean;
  views: number;
  tags: string;
  categoryId: string;
  authorId: string;
  category: { id: string; name: string; slug: string };
  author: { id: string; name: string; title: string };
  createdAt: string;
}

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: string;
  title: string;
  isActive: boolean;
  canPublishDirectly: boolean;
  _count: { articles: number; media: number };
}

interface MediaItem {
  id: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  createdAt: string;
  uploadedBy: { name: string };
}

interface StorageStats {
  usedBytes: number;
  maxBytes: number;
  fileCount: number;
  usedPercent: number;
}

export default function AdminDashboard({
  user,
  categories,
}: {
  user: CurrentUser;
  categories: Category[];
}) {
  const router = useRouter();
  const isAdmin = user.role === "ADMIN";
  const isEditorial = user.role === "ADMIN" || user.role === "EDITOR";

  const [activeTab, setActiveTab] = useState<
    "articles" | "compose" | "writers" | "storage"
  >("articles");

  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [loadingArticles, setLoadingArticles] = useState(true);

  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [storageStats, setStorageStats] = useState<StorageStats>({
    usedBytes: 0,
    maxBytes: 5120 * 1024 * 1024,
    fileCount: 0,
    usedPercent: 0,
  });

  // Compose / Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("<p></p>");
  const [coverImage, setCoverImage] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [tags, setTags] = useState("");
  const [isBreaking, setIsBreaking] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isOpinion, setIsOpinion] = useState(false);
  const [savingArticle, setSavingArticle] = useState(false);
  const [toast, setToast] = useState<string>("");

  // Add Writer state
  const [newWriterName, setNewWriterName] = useState("");
  const [newWriterEmail, setNewWriterEmail] = useState("");
  const [newWriterPassword, setNewWriterPassword] = useState("");
  const [newWriterTitle, setNewWriterTitle] = useState("محرر صحفي");
  const [newWriterRole, setNewWriterRole] = useState("WRITER");
  const [newWriterDirectPublish, setNewWriterDirectPublish] = useState(true);
  const [ingesting, setIngesting] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const fetchArticles = useCallback(async () => {
    setLoadingArticles(true);
    try {
      const url =
        statusFilter === "ALL"
          ? "/api/articles"
          : `/api/articles?status=${statusFilter}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setArticles(data.articles || []);
      }
    } finally {
      setLoadingArticles(false);
    }
  }, [statusFilter]);

  const fetchMedia = useCallback(async () => {
    const res = await fetch("/api/upload");
    if (res.ok) {
      const data = await res.json();
      setMedia(data.media || []);
      if (data.stats) setStorageStats(data.stats);
    }
  }, []);

  const fetchStaff = useCallback(async () => {
    if (!isAdmin) return;
    const res = await fetch("/api/users");
    if (res.ok) {
      const data = await res.json();
      setStaff(data.users || []);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchArticles();
    fetchMedia();
    fetchStaff();
  }, [fetchArticles, fetchMedia, fetchStaff]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSubtitle("");
    setCategoryId(categories[0]?.id || "");
    setExcerpt("");
    setContent("<p></p>");
    setCoverImage("");
    setImageCaption("");
    setTags("");
    setIsBreaking(false);
    setIsFeatured(false);
    setIsOpinion(false);
  };

  const startEdit = (art: ArticleRow) => {
    setEditingId(art.id);
    setTitle(art.title);
    setSubtitle(art.subtitle || "");
    setCategoryId(art.categoryId);
    setExcerpt(art.excerpt || "");
    setContent(art.content);
    setCoverImage(art.coverImage);
    setImageCaption(art.imageCaption || "");
    setTags(art.tags || "");
    setIsBreaking(art.isBreaking);
    setIsFeatured(art.isFeatured);
    setIsOpinion(art.isOpinion);
    setActiveTab("compose");
  };

  const handleSaveArticle = async (targetStatus: "PUBLISHED" | "PENDING" | "DRAFT") => {
    if (!title.trim() || !content.trim() || !categoryId) {
      showToast("يرجى إدخال العنوان والمحتوى والقسم");
      return;
    }
    setSavingArticle(true);
    try {
      const payload = {
        title,
        subtitle,
        categoryId,
        excerpt,
        content,
        coverImage:
          coverImage || "/images/seed/arab-economic-summit-2027-energy.svg",
        imageCaption,
        tags,
        isBreaking,
        isFeatured,
        isOpinion,
        status: targetStatus,
      };
      const res = await fetch(
        editingId ? `/api/articles/${editingId}` : "/api/articles",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "تعذر الحفظ");
        return;
      }
      showToast(editingId ? "تم تحديث الخبر بنجاح" : "تم حفظ الخبر بنجاح");
      resetForm();
      setActiveTab("articles");
      fetchArticles();
    } finally {
      setSavingArticle(false);
    }
  };

  const handleQuickUpdate = async (
    id: string,
    patch: Record<string, unknown>,
    msg: string
  ) => {
    const res = await fetch(`/api/articles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast(msg);
      fetchArticles();
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الخبر نهائياً؟")) return;
    const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("تم حذف الخبر");
      fetchArticles();
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    assignToCover = false
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "فشل رفع الملف");
      return;
    }
    if (assignToCover && data.media?.url) {
      setCoverImage(data.media.url);
    }
    if (data.stats) setStorageStats(data.stats);
    showToast("تم رفع الملف إلى الـ Storage بنجاح");
    fetchMedia();
  };

  const handleDeleteMedia = async (id: string) => {
    if (!confirm("حذف هذا الملف من التخزين؟")) return;
    const res = await fetch(`/api/upload?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("تم حذف الملف");
      fetchMedia();
    }
  };

  const handleCreateWriter = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newWriterName,
        email: newWriterEmail,
        password: newWriterPassword,
        title: newWriterTitle,
        role: newWriterRole,
        canPublishDirectly: newWriterDirectPublish,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "تعذر إضافة الصحفي");
      return;
    }
    showToast("تمت إضافة الصحفي بنجاح");
    setNewWriterName("");
    setNewWriterEmail("");
    setNewWriterPassword("");
    fetchStaff();
  };

  const handleToggleUser = async (
    id: string,
    patch: Record<string, unknown>
  ) => {
    const res = await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast("تم تحديث صلاحيات الحساب");
      fetchStaff();
    }
  };

  const handleRunIngest = async (autoPublish: boolean) => {
    if (ingesting) return;
    setIngesting(true);
    try {
      const res = await fetch("/api/cron/ingest-news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoPublish }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "تعذر سحب الأخبار");
        return;
      }
      showToast(
        `تم سحب ${data.createdCount} خبر (${data.pendingApprovalCount || 0} بانتظار موافقتك)`
      );
      fetchArticles();
    } finally {
      setIngesting(false);
    }
  };

  const handlePublishToFacebook = async (art: ArticleRow) => {
    const res = await fetch("/api/social/facebook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ articleId: art.id }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "تعذر النشر على فيسبوك");
      return;
    }
    if (data.mode === "graph_api" || data.mode === "webhook") {
      showToast("تم نشر الخبر تلقائياً على صفحة فيسبوك!");
    } else if (data.shareUrl) {
      if (data.message && navigator.clipboard) {
        navigator.clipboard.writeText(data.message).catch(() => {});
      }
      window.open(data.shareUrl, "_blank", "noopener,noreferrer");
      showToast("تم نسخ نص البوست وفتح نافذة النشر على فيسبوك");
    }
  };

  const handleChangePassword = async (targetUserId: string, targetName: string) => {
    const newPass = prompt(`أدخل كلمة المرور الجديدة لـ (${targetName}) — 6 أحرف على الأقل:`);
    if (!newPass) return;
    if (newPass.trim().length < 6) {
      showToast("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }
    const res = await fetch(`/api/users/${targetUserId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPass.trim() }),
    });
    if (res.ok) {
      showToast(`تم تغيير كلمة مرور (${targetName}) بنجاح`);
    } else {
      showToast("تعذر تغيير كلمة المرور");
    }
  };

  const insertHtmlSnippet = (snippet: string) => {
    setContent((prev) => `${prev}\n${snippet}`);
  };

  const publishedCount = articles.filter((a) => a.status === "PUBLISHED").length;
  const pendingCount = articles.filter((a) => a.status === "PENDING").length;
  const totalViews = articles.reduce((acc, a) => acc + a.views, 0);

  return (
    <div className="min-h-screen bg-[#f3f4f6]">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-5 z-50 rounded-lg bg-[#222] px-4 py-3 text-xs font-bold text-white shadow-xl ring-2 ring-[#c90000]">
          {toast}
        </div>
      )}

      {/* Top Admin Navbar */}
      <header className="bg-[#222222] text-white shadow">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="وكالة مصر 27"
              className="h-12 w-auto object-contain"
            />
            <div>
              <div className="text-sm font-black">
                غرفة تحرير وكالة <span className="text-[#c90000]">مصر 27</span>
              </div>
              <div className="text-[11px] text-gray-400">
                مرحباً، {user.name} ({user.title})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleChangePassword(user.id, user.name)}
              className="inline-flex items-center gap-1.5 rounded bg-[#383838] px-3 py-1.5 text-xs font-bold text-gray-100 hover:bg-[#4a4a4a]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>تغيير كلمة المرور</span>
            </button>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded bg-[#383838] px-3 py-1.5 text-xs font-bold text-gray-100 hover:bg-[#4a4a4a]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>معاينة الموقع</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded bg-[#c90000] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#a30000]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1360px] px-4 py-6">
        {/* Stats Row */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <div className="text-xs font-bold text-gray-500">الأخبار المنشورة</div>
            <div className="mt-1 text-2xl font-black text-gray-900">
              {publishedCount}
            </div>
          </div>
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <div className="text-xs font-bold text-gray-500">بانتظار المراجعة</div>
            <div className="mt-1 text-2xl font-black text-amber-600">
              {pendingCount}
            </div>
          </div>
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <div className="text-xs font-bold text-gray-500">إجمالي المشاهدات</div>
            <div className="mt-1 text-2xl font-black text-[#c90000]">
              {totalViews.toLocaleString("ar-EG")}
            </div>
          </div>
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-gray-500">
              <span>مساحة التخزين (Storage)</span>
              <span>{storageStats.usedPercent}%</span>
            </div>
            <div className="mt-1 text-sm font-black text-gray-900">
              {formatBytes(storageStats.usedBytes)} /{" "}
              {formatBytes(storageStats.maxBytes)}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded bg-gray-100">
              <div
                className="h-full bg-[#c90000]"
                style={{ width: `${Math.max(2, storageStats.usedPercent)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-5 flex flex-wrap gap-2 border-b border-gray-200 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("articles")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-extrabold transition ${
              activeTab === "articles"
                ? "bg-[#c90000] text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Newspaper className="h-4 w-4" />
            <span>إدارة الأخبار ({articles.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setActiveTab("compose");
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-extrabold transition ${
              activeTab === "compose"
                ? "bg-[#c90000] text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            <PenTool className="h-4 w-4" />
            <span>{editingId ? "تعديل الخبر" : "كتابة خبر جديد"}</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab("writers")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-extrabold transition ${
                activeTab === "writers"
                  ? "bg-[#c90000] text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Users className="h-4 w-4" />
              <span>الصحفيون والصلاحيات ({staff.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab("storage")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-extrabold transition ${
              activeTab === "storage"
                ? "bg-[#c90000] text-white"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            <HardDrive className="h-4 w-4" />
            <span>مكتبة الصور والـ Storage ({storageStats.fileCount})</span>
          </button>
        </div>

        {/* TAB 1: ARTICLES TABLE */}
        {activeTab === "articles" && (
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "ALL", label: "الكل" },
                  { key: "PUBLISHED", label: "منشور" },
                  { key: "PENDING", label: "قيد المراجعة" },
                  { key: "DRAFT", label: "مسودة" },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setStatusFilter(f.key)}
                    className={`rounded px-3 py-1.5 text-xs font-bold ${
                      statusFilter === f.key
                        ? "bg-[#2f2f2f] text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                {isEditorial && (
                  <button
                    type="button"
                    disabled={ingesting}
                    onClick={() => handleRunIngest(true)}
                    className="inline-flex items-center gap-1.5 rounded bg-[#2f2f2f] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#444] disabled:opacity-50"
                  >
                    <Bot className="h-4 w-4 text-red-400" />
                    <span>
                      {ingesting
                        ? "جاري سحب ونشر أخبار رويترز و(أ ش أ)..."
                        : "سحب ونشر أخبار رويترز و(أ ش أ) تلقائياً"}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setActiveTab("compose");
                  }}
                  className="inline-flex items-center gap-1.5 rounded bg-[#c90000] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#a30000]"
                >
                  <Plus className="h-4 w-4" />
                  <span>إضافة خبر</span>
                </button>
              </div>
            </div>

            {loadingArticles ? (
              <div className="py-10 text-center text-sm text-gray-500">
                جاري تحميل الأخبار...
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="border-b bg-gray-50 text-gray-600">
                    <tr>
                      <th className="p-3">الخبر</th>
                      <th className="p-3">القسم</th>
                      <th className="p-3">الكاتب</th>
                      <th className="p-3">الحالة</th>
                      <th className="p-3">المميزات</th>
                      <th className="p-3">المشاهدات</th>
                      <th className="p-3">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {articles.map((art) => (
                      <tr key={art.id} className="hover:bg-gray-50">
                        <td className="max-w-xs p-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={art.coverImage}
                              alt=""
                              className="h-10 w-14 shrink-0 rounded object-cover"
                            />
                            <Link
                              href={`/news/${art.slug}`}
                              target="_blank"
                              className="line-clamp-2 font-bold text-gray-900 hover:text-[#c90000]"
                            >
                              {art.title}
                            </Link>
                          </div>
                        </td>
                        <td className="p-3 font-semibold text-gray-700">
                          {art.category.name}
                        </td>
                        <td className="p-3 text-gray-600">{art.author.name}</td>
                        <td className="p-3">
                          {art.status === "PUBLISHED" ? (
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
                              <CheckCircle className="h-3 w-3" /> منشور
                            </span>
                          ) : art.status === "PENDING" ? (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 font-bold text-amber-700">
                              <Clock className="h-3 w-3" /> مراجعة
                            </span>
                          ) : (
                            <span className="rounded bg-gray-100 px-2 py-0.5 font-bold text-gray-600">
                              مسودة
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5">
                            {isEditorial && (
                              <>
                                <button
                                  type="button"
                                  title="تبديل عاجل"
                                  onClick={() =>
                                    handleQuickUpdate(
                                      art.id,
                                      { isBreaking: !art.isBreaking },
                                      "تم تحديث حالة العاجل"
                                    )
                                  }
                                  className={`rounded p-1 ${
                                    art.isBreaking
                                      ? "bg-[#c90000] text-white"
                                      : "bg-gray-100 text-gray-400"
                                  }`}
                                >
                                  <Flame className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  title="تثبيت في السلايدر الرئيسي"
                                  onClick={() =>
                                    handleQuickUpdate(
                                      art.id,
                                      { isFeatured: !art.isFeatured },
                                      "تم تحديث السلايدر الرئيسي"
                                    )
                                  }
                                  className={`rounded p-1 ${
                                    art.isFeatured
                                      ? "bg-amber-500 text-white"
                                      : "bg-gray-100 text-gray-400"
                                  }`}
                                >
                                  <Star className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="p-3 font-bold text-gray-700">
                          {art.views}
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5">
                            {isEditorial && art.status !== "PUBLISHED" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuickUpdate(
                                    art.id,
                                    { status: "PUBLISHED" },
                                    "تمت الموافقة ونشر الخبر"
                                  )
                                }
                                className="rounded bg-emerald-600 px-2 py-1 font-bold text-white hover:bg-emerald-700"
                              >
                                نشر
                              </button>
                            )}
                            {(isEditorial || art.authorId === user.id) && (
                              <>
                                {isEditorial && art.status === "PUBLISHED" && (
                                  <button
                                    type="button"
                                    onClick={() => handlePublishToFacebook(art)}
                                    className="inline-flex items-center gap-1 rounded bg-[#1877f2] px-2 py-1 font-bold text-white hover:bg-[#166fe5]"
                                    title="نشر على صفحة فيسبوك"
                                  >
                                    <Share2 className="h-3 w-3" />
                                    <span>فيسبوك</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => startEdit(art)}
                                  className="rounded bg-gray-100 p-1.5 text-gray-700 hover:bg-gray-200"
                                  title="تعديل"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteArticle(art.id)}
                                  className="rounded bg-red-50 p-1.5 text-[#c90000] hover:bg-red-100"
                                  title="حذف"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: COMPOSE / EDIT ARTICLE */}
        {activeTab === "compose" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-lg bg-white p-5 shadow-sm lg:col-span-8">
              <h2 className="border-b pb-3 text-base font-black text-gray-900">
                {editingId ? "تعديل الخبر" : "كتابة خبر جديد"}
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    عنوان تمهيدي (اختياري)
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="مثال: عاجل | متابعات اقتصادية"
                    className="w-full rounded border border-gray-300 px-3 py-2 text-xs focus:border-[#c90000] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    القسم *
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded border border-gray-300 px-3 py-2 text-xs font-bold focus:border-[#c90000] focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  العنوان الرئيسي للخبر *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="اكتب عنواناً صحفياً قوياً وواضحاً..."
                  className="w-full rounded border border-gray-300 px-3 py-2.5 text-sm font-bold focus:border-[#c90000] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  مقدمة / ملخص الخبر
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="ملخص سريع يظهر في قوائم الأقسام ومحركات البحث..."
                  className="w-full rounded border border-gray-300 px-3 py-2 text-xs focus:border-[#c90000] focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-gray-700">
                    نص الخبر (يدعم التنسيق والفقرات) *
                  </label>
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        insertHtmlSnippet("<h2>عنوان فرعي جديد</h2>")
                      }
                      className="rounded bg-gray-100 px-2 py-1 text-[11px] font-bold hover:bg-gray-200"
                    >
                      + عنوان فرعي
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        insertHtmlSnippet("<p>اكتب الفقرة هنا...</p>")
                      }
                      className="rounded bg-gray-100 px-2 py-1 text-[11px] font-bold hover:bg-gray-200"
                    >
                      + فقرة
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        insertHtmlSnippet(
                          "<ul>\n  <li>نقطة أولى</li>\n  <li>نقطة ثانية</li>\n</ul>"
                        )
                      }
                      className="rounded bg-gray-100 px-2 py-1 text-[11px] font-bold hover:bg-gray-200"
                    >
                      + قائمة نقطية
                    </button>
                  </div>
                </div>
                <textarea
                  rows={10}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full rounded border border-gray-300 p-3 font-mono text-xs leading-6 focus:border-[#c90000] focus:outline-none"
                />
              </div>
            </div>

            {/* Sidebar Options */}
            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-lg bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-sm font-extrabold text-gray-900">
                  الصورة الرئيسية (Storage)
                </h3>
                {coverImage && (
                  <img
                    src={coverImage}
                    alt="Cover preview"
                    className="mb-3 aspect-[16/10] w-full rounded object-cover"
                  />
                )}
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-3 text-xs font-bold text-gray-700 hover:border-[#c90000] hover:text-[#c90000]">
                  <Upload className="h-4 w-4" />
                  <span>رفع صورة من جهازك</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, true)}
                  />
                </label>

                <input
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="أو الصق رابط الصورة مباشرة..."
                  className="mt-2.5 w-full rounded border border-gray-300 px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  placeholder="وصف الصورة (Caption)"
                  className="mt-2 w-full rounded border border-gray-300 px-3 py-1.5 text-xs"
                />
              </div>

              <div className="rounded-lg bg-white p-4 shadow-sm">
                <h3 className="mb-3 text-sm font-extrabold text-gray-900">
                  إعدادات النشر والوسوم
                </h3>

                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="الكلمات المفتاحية مفصولة بفاصلة: اقتصاد,مصر,2027"
                  className="mb-3 w-full rounded border border-gray-300 px-3 py-2 text-xs"
                />

                <div className="space-y-2 text-xs font-bold text-gray-700">
                  {isEditorial && (
                    <>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isBreaking}
                          onChange={(e) => setIsBreaking(e.target.checked)}
                          className="accent-[#c90000]"
                        />
                        <span>إضافة في شريط الأخبار العاجلة (تيكرز)</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isFeatured}
                          onChange={(e) => setIsFeatured(e.target.checked)}
                          className="accent-[#c90000]"
                        />
                        <span>تثبيت في السلايدر الرئيسي (أهم 4 أخبار)</span>
                      </label>
                    </>
                  )}
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isOpinion}
                      onChange={(e) => setIsOpinion(e.target.checked)}
                      className="accent-[#c90000]"
                    />
                    <span>تصنيف كمقال رأي (كتاب وآراء)</span>
                  </label>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  {(isEditorial || user.canPublishDirectly) && (
                    <button
                      type="button"
                      disabled={savingArticle}
                      onClick={() => handleSaveArticle("PUBLISHED")}
                      className="w-full rounded-lg bg-[#c90000] py-2.5 text-xs font-extrabold text-white hover:bg-[#a30000] disabled:opacity-50"
                    >
                      {savingArticle ? "جاري الحفظ..." : "نشر الخبر الآن"}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={savingArticle}
                    onClick={() => handleSaveArticle("PENDING")}
                    className="w-full rounded-lg bg-amber-500 py-2 text-xs font-extrabold text-white hover:bg-amber-600 disabled:opacity-50"
                  >
                    إرسال للمراجعة والتحرير
                  </button>
                  <button
                    type="button"
                    disabled={savingArticle}
                    onClick={() => handleSaveArticle("DRAFT")}
                    className="w-full rounded-lg border border-gray-300 bg-white py-2 text-xs font-bold text-gray-700 hover:bg-gray-50"
                  >
                    حفظ كمسودة
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: WRITERS & STAFF MANAGEMENT (ADMIN ONLY) */}
        {activeTab === "writers" && isAdmin && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Add Writer Form */}
            <form
              onSubmit={handleCreateWriter}
              className="space-y-3 rounded-lg bg-white p-5 shadow-sm lg:col-span-4"
            >
              <h2 className="flex items-center gap-2 border-b pb-3 text-sm font-black text-gray-900">
                <UserPlus className="h-4 w-4 text-[#c90000]" />
                <span>إضافة صحفي / محرر جديد</span>
              </h2>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  الاسم الكامل *
                </label>
                <input
                  type="text"
                  required
                  value={newWriterName}
                  onChange={(e) => setNewWriterName(e.target.value)}
                  placeholder="مثال: محمد عبد الرحمن"
                  className="w-full rounded border border-gray-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  البريد الإلكتروني *
                </label>
                <input
                  type="email"
                  required
                  value={newWriterEmail}
                  onChange={(e) => setNewWriterEmail(e.target.value)}
                  placeholder="writer@madar24.com"
                  className="w-full rounded border border-gray-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  كلمة المرور *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newWriterPassword}
                  onChange={(e) => setNewWriterPassword(e.target.value)}
                  placeholder="6 أحرف على الأقل"
                  className="w-full rounded border border-gray-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  المسمى الوظيفي
                </label>
                <input
                  type="text"
                  value={newWriterTitle}
                  onChange={(e) => setNewWriterTitle(e.target.value)}
                  placeholder="محرر شؤون سياسية"
                  className="w-full rounded border border-gray-300 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  الصلاحية (Role)
                </label>
                <select
                  value={newWriterRole}
                  onChange={(e) => setNewWriterRole(e.target.value)}
                  className="w-full rounded border border-gray-300 px-3 py-2 text-xs font-bold"
                >
                  <option value="WRITER">صحفي / كاتب (Writer)</option>
                  <option value="EDITOR">مدير تحرير (Editor)</option>
                  <option value="ADMIN">مدير عام (Admin)</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-gray-700">
                <input
                  type="checkbox"
                  checked={newWriterDirectPublish}
                  onChange={(e) => setNewWriterDirectPublish(e.target.checked)}
                  className="accent-[#c90000]"
                />
                <span>السماح بالنشر المباشر بدون مراجعة</span>
              </label>

              <button
                type="submit"
                className="w-full rounded-lg bg-[#c90000] py-2.5 text-xs font-extrabold text-white hover:bg-[#a30000]"
              >
                إنشاء حساب الصحفي
              </button>
            </form>

            {/* Staff List */}
            <div className="rounded-lg bg-white p-5 shadow-sm lg:col-span-8">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-black text-gray-900">
                <Shield className="h-4 w-4 text-[#c90000]" />
                <span>فريق التحرير والصحفيون المسجلون</span>
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="border-b bg-gray-50 text-gray-600">
                    <tr>
                      <th className="p-3">الاسم والمسمى</th>
                      <th className="p-3">البريد</th>
                      <th className="p-3">الدور</th>
                      <th className="p-3">الأخبار</th>
                      <th className="p-3">نشر مباشر</th>
                      <th className="p-3">الحالة</th>
                      <th className="p-3">كلمة المرور</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {staff.map((member) => (
                      <tr key={member.id} className="hover:bg-gray-50">
                        <td className="p-3">
                          <div className="font-bold text-gray-900">
                            {member.name}
                          </div>
                          <div className="text-[11px] text-gray-500">
                            {member.title}
                          </div>
                        </td>
                        <td className="p-3 text-gray-600">{member.email}</td>
                        <td className="p-3">
                          <span className="rounded bg-gray-100 px-2 py-0.5 font-bold text-gray-800">
                            {member.role}
                          </span>
                        </td>
                        <td className="p-3 font-bold">
                          {member._count.articles}
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleUser(member.id, {
                                canPublishDirectly: !member.canPublishDirectly,
                              })
                            }
                            className={`rounded px-2 py-1 font-bold ${
                              member.canPublishDirectly
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {member.canPublishDirectly ? "مفعل" : "مراجعة"}
                          </button>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            disabled={member.id === user.id}
                            onClick={() =>
                              handleToggleUser(member.id, {
                                isActive: !member.isActive,
                              })
                            }
                            className={`rounded px-2 py-1 font-bold disabled:opacity-50 ${
                              member.isActive
                                ? "bg-blue-50 text-blue-700"
                                : "bg-red-50 text-[#c90000]"
                            }`}
                          >
                            {member.isActive ? "نشط" : "موقوف"}
                          </button>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => handleChangePassword(member.id, member.name)}
                            className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-1 font-bold text-gray-700 hover:bg-gray-200"
                          >
                            <KeyRound className="h-3 w-3" />
                            <span>تغيير</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: STORAGE & MEDIA LIBRARY */}
        {activeTab === "storage" && (
          <div className="space-y-5 rounded-lg bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
              <div>
                <h2 className="text-base font-black text-gray-900">
                  مكتبة الوسائط ومساحة التخزين (Storage)
                </h2>
                <p className="text-xs text-gray-500">
                  المساحة المستخدمة: {formatBytes(storageStats.usedBytes)} من أصل{" "}
                  {formatBytes(storageStats.maxBytes)} ({storageStats.fileCount}{" "}
                  ملف)
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#c90000] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#a30000]">
                <Upload className="h-4 w-4" />
                <span>رفع صورة أو فيديو جديد</span>
                <input
                  type="file"
                  accept="image/*,video/mp4"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, false)}
                />
              </label>
            </div>

            {media.length === 0 ? (
              <div className="py-12 text-center text-sm font-bold text-gray-400">
                لا توجد ملفات مرفوعة في مكتبة الوسائط بعد.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {media.map((m) => (
                  <div
                    key={m.id}
                    className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
                  >
                    <div className="aspect-[16/10] bg-gray-200">
                      <img
                        src={m.url}
                        alt={m.originalName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-2.5 text-[11px]">
                      <div className="truncate font-bold text-gray-800">
                        {m.originalName}
                      </div>
                      <div className="mt-0.5 text-gray-500">
                        {formatBytes(m.size)} • {m.uploadedBy.name}
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(m.url);
                            showToast("تم نسخ رابط الصورة");
                          }}
                          className="inline-flex items-center gap-1 rounded bg-white px-2 py-1 font-bold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100"
                        >
                          <Copy className="h-3 w-3" />
                          <span>نسخ</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMedia(m.id)}
                          className="rounded bg-red-50 p-1 text-[#c90000] hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
