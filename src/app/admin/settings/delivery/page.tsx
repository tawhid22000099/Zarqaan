"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Truck,
  ShieldCheck,
  RefreshCw,
  Headphones,
  Zap,
  Award,
  Package,
  Clock,
  Save,
  CheckCircle,
  Plus,
  Trash2,
  AlertCircle,
  Eye,
  Megaphone,
} from "lucide-react";

interface TrustBadge {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  enabled: boolean;
}

interface DeliveryConfig {
  insideDhakaFee: number;
  outsideDhakaFee: number;
  freeShippingThreshold: number;
  codEnabled: boolean;
  estimatedDelivery: string;
  announcementEnabled: boolean;
  announcementText: string;
  badges: TrustBadge[];
}

const DEFAULT_BADGES: TrustBadge[] = [
  {
    id: "badge-1",
    icon: "Truck",
    title: "সারা দেশে ক্যাশ অন ডেলিভারি",
    subtitle: "পণ্য হাতে পেয়ে মূল্য পরিশোধ",
    enabled: true,
  },
  {
    id: "badge-2",
    icon: "RefreshCw",
    title: "৭ দিনের সহজ রিটার্ন",
    subtitle: "কোনো জটিলতা ছাড়াই সাইজ পরিবর্তন",
    enabled: true,
  },
  {
    id: "badge-3",
    icon: "ShieldCheck",
    title: "১০০% অথেনটিক ফ্যাব্রিক",
    subtitle: "প্রিমিয়াম প্রি-ওয়াশড কোয়ালিটি",
    enabled: true,
  },
  {
    id: "badge-4",
    icon: "Headphones",
    title: "২৪/৭ কাস্টমার সাপোর্ট",
    subtitle: "WhatsApp এ সার্বক্ষণিক সহায়তা",
    enabled: true,
  },
];

const AVAILABLE_ICONS = [
  { name: "Truck", label: "ট্রাক (ডেলিভারি)", icon: Truck },
  { name: "ShieldCheck", label: "শিল্ড (নিরাপত্তা)", icon: ShieldCheck },
  { name: "RefreshCw", label: "রিটার্ন (পরিবর্তন)", icon: RefreshCw },
  { name: "Headphones", label: "হেডফোন (সাপোর্ট)", icon: Headphones },
  { name: "Zap", label: "বিদ্যুৎ (দ্রুত)", icon: Zap },
  { name: "Award", label: "অ্যাওয়ার্ড (মানসম্মত)", icon: Award },
  { name: "Package", label: "প্যাকেজ (পার্সেল)", icon: Package },
  { name: "Clock", label: "ঘড়ি (সময়নিষ্ঠ)", icon: Clock },
];

export default function AdminDeliverySettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Delivery & Trust Configuration State
  const [insideDhakaFee, setInsideDhakaFee] = useState<string>("80");
  const [outsideDhakaFee, setOutsideDhakaFee] = useState<string>("120");
  const [freeShippingThreshold, setFreeShippingThreshold] = useState<string>("3000");
  const [codEnabled, setCodEnabled] = useState<boolean>(true);
  const [estimatedDelivery, setEstimatedDelivery] = useState<string>(
    "ঢাকা সিটির ভেতরে ১-২ দিন, ঢাকার বাইরে ২-৩ কার্যদিবস"
  );
  const [announcementEnabled, setAnnouncementEnabled] = useState<boolean>(true);
  const [announcementText, setAnnouncementText] = useState<string>(
    "সরাসরি দেশব্যাপী ক্যাশ অন ডেলিভারি (COD) উপলব্ধ"
  );
  const [badges, setBadges] = useState<TrustBadge[]>(DEFAULT_BADGES);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.storeSettings) {
          const s = data.storeSettings;
          if (s.defaultShippingCharge !== undefined && s.defaultShippingCharge !== null) {
            setInsideDhakaFee(String(s.defaultShippingCharge));
          }
          if (s.freeShippingThreshold !== undefined && s.freeShippingThreshold !== null) {
            setFreeShippingThreshold(String(s.freeShippingThreshold));
          }

          if (s.deliveryConfig) {
            try {
              const cfg: Partial<DeliveryConfig> = JSON.parse(s.deliveryConfig);
              if (cfg.insideDhakaFee !== undefined) setInsideDhakaFee(String(cfg.insideDhakaFee));
              if (cfg.outsideDhakaFee !== undefined) setOutsideDhakaFee(String(cfg.outsideDhakaFee));
              if (cfg.freeShippingThreshold !== undefined)
                setFreeShippingThreshold(String(cfg.freeShippingThreshold));
              if (cfg.codEnabled !== undefined) setCodEnabled(cfg.codEnabled);
              if (cfg.estimatedDelivery) setEstimatedDelivery(cfg.estimatedDelivery);
              if (cfg.announcementEnabled !== undefined)
                setAnnouncementEnabled(cfg.announcementEnabled);
              if (cfg.announcementText) setAnnouncementText(cfg.announcementText);
              if (Array.isArray(cfg.badges) && cfg.badges.length > 0) {
                setBadges(cfg.badges);
              }
            } catch {
              // use defaults
            }
          }
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleBadgeChange = (id: string, field: keyof TrustBadge, value: any) => {
    setBadges((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [field]: value } : b))
    );
  };

  const handleAddBadge = () => {
    if (badges.length >= 6) {
      alert("সর্বোচ্চ ৬টি ব্যাজ যুক্ত করা সম্ভব।");
      return;
    }
    const newBadge: TrustBadge = {
      id: `badge-${Date.now()}`,
      icon: "ShieldCheck",
      title: "নতুন ট্রাস্ট ব্যাজ",
      subtitle: "সহজ ও নির্ভরযোগ্য সেবা",
      enabled: true,
    };
    setBadges((prev) => [...prev, newBadge]);
  };

  const handleDeleteBadge = (id: string) => {
    setBadges((prev) => prev.filter((b) => b.id !== id));
  };

  const handleResetDefaults = () => {
    if (confirm("আপনি কি ডিফল্ট ডেলিভারি ও ট্রাস্ট ব্যাজ সেটিংসে ফিরে যেতে চান?")) {
      setInsideDhakaFee("80");
      setOutsideDhakaFee("120");
      setFreeShippingThreshold("3000");
      setCodEnabled(true);
      setEstimatedDelivery("ঢাকা সিটির ভেতরে ১-২ দিন, ঢাকার বাইরে ২-৩ কার্যদিবস");
      setAnnouncementEnabled(true);
      setAnnouncementText("সরাসরি দেশব্যাপী ক্যাশ অন ডেলিভারি (COD) উপলব্ধ");
      setBadges(DEFAULT_BADGES);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setToastMessage(null);

    const deliveryConfig: DeliveryConfig = {
      insideDhakaFee: parseFloat(insideDhakaFee) || 80,
      outsideDhakaFee: parseFloat(outsideDhakaFee) || 120,
      freeShippingThreshold: parseFloat(freeShippingThreshold) || 3000,
      codEnabled,
      estimatedDelivery: estimatedDelivery.trim(),
      announcementEnabled,
      announcementText: announcementText.trim(),
      badges,
    };

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          defaultShippingCharge: parseFloat(insideDhakaFee) || 80,
          freeShippingThreshold: parseFloat(freeShippingThreshold) || 3000,
          deliveryConfig,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "সেটিংস সংরক্ষণ ব্যর্থ হয়েছে");
      }

      setToastMessage("ডেলিভারি ও ট্রাস্ট সিস্টেম সফলভাবে সংরক্ষিত হয়েছে!");
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error saving delivery settings";
      alert(msg);
    } finally {
      setSaving(false);
    }
  };

  const renderIcon = (name: string) => {
    const found = AVAILABLE_ICONS.find((item) => item.name === name);
    if (!found) return <ShieldCheck className="w-5 h-5 text-emerald-400" />;
    const Comp = found.icon;
    return <Comp className="w-5 h-5 text-emerald-400" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[350px]">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#181818] pb-6">
        <div>
          <Link
            href="/admin/settings"
            className="text-xs text-[#A1A1AA] hover:text-white flex items-center gap-1.5 transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>সেটিংস হাব এ ফিরে যান</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-emerald-400" />
            ডেলিভারি ও ট্রাস্ট সিস্টেম (Delivery & Trust Badges)
          </h1>
          <p className="text-xs text-[#71717A] mt-1">
            পণ্য পেজের ৩-৪টি ট্রাস্ট ব্যাজ, ডেলিভারি চার্জ, ক্যাশ অন ডেলিভারি ও টপ নোটিস বার পরিচালনা করুন
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#A1A1AA] hover:text-white bg-[#181818] hover:bg-[#222222] border border-[#292929] transition"
          >
            ডিফল্টে রিসেট
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-lg disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}</span>
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 rounded-xl text-xs flex items-center gap-2 shadow-xl animate-in fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* ============================================================== */}
        {/* SECTION 1: PRODUCT PAGE TRUST & ASSURANCE BADGES               */}
        {/* ============================================================== */}
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-7 space-y-6 shadow-xl">
          <div className="border-b border-[#202020] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                পণ্য পেজের ট্রাস্ট ও নিশ্চয়তা ব্যাজ (Product Trust Badges)
              </h2>
              <p className="text-xs text-[#71717A]">
                প্রোডাক্ট পেজে প্রদর্শিত ৩-৪টি ট্রাস্ট ব্যাজ নিজের ইচ্ছামতো নাম, বিবরণ ও আইকন দিয়ে সাজান
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddBadge}
              className="px-3 py-1.5 bg-[#181818] hover:bg-[#222] border border-[#2e2e2e] hover:border-emerald-500 text-emerald-400 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>নতুন ব্যাজ যোগ করুন</span>
            </button>
          </div>

          {/* Badges List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {badges.map((badge, idx) => (
              <div
                key={badge.id}
                className={`p-4 rounded-xl border transition space-y-3 ${
                  badge.enabled
                    ? "bg-[#161616] border-[#292929] hover:border-emerald-500/40"
                    : "bg-[#121212] border-[#202020] opacity-60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#202020] text-emerald-400 font-mono text-xs flex items-center justify-center font-bold">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-white">
                      ব্যাজ #{idx + 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={badge.enabled}
                        onChange={(e) => handleBadgeChange(badge.id, "enabled", e.target.checked)}
                        className="w-4 h-4 text-emerald-500 rounded bg-[#111] border-[#333]"
                      />
                      <span className={badge.enabled ? "text-emerald-400 font-medium" : "text-[#71717A]"}>
                        {badge.enabled ? "সক্রিয়" : "বন্ধ"}
                      </span>
                    </label>

                    {badges.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteBadge(badge.id)}
                        className="text-[#71717A] hover:text-red-400 transition p-1"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Form fields for this badge */}
                <div className="space-y-2.5">
                  <div>
                    <label className="text-[11px] font-medium text-[#A1A1AA] block mb-1">
                      ব্যাজের শিরোনাম (Badge Title)
                    </label>
                    <input
                      type="text"
                      value={badge.title}
                      onChange={(e) => handleBadgeChange(badge.id, "title", e.target.value)}
                      placeholder="যেমন: সারা দেশে ক্যাশ অন ডেলিভারি"
                      className="w-full bg-[#181818] border border-[#292929] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-[#A1A1AA] block mb-1">
                      সাবটাইটেল / সংক্ষিপ্ত বিবরণ (Subtitle)
                    </label>
                    <input
                      type="text"
                      value={badge.subtitle}
                      onChange={(e) => handleBadgeChange(badge.id, "subtitle", e.target.value)}
                      placeholder="যেমন: পণ্য হাতে পেয়ে মূল্য পরিশোধ"
                      className="w-full bg-[#181818] border border-[#292929] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-[#A1A1AA] block mb-1">
                      আইকন নির্বাচন করুন (Select Icon)
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {AVAILABLE_ICONS.map((ico) => {
                        const IconComponent = ico.icon;
                        const isSelected = badge.icon === ico.name;
                        return (
                          <button
                            key={ico.name}
                            type="button"
                            onClick={() => handleBadgeChange(badge.id, "icon", ico.name)}
                            className={`p-2 rounded-lg border text-center flex flex-col items-center justify-center gap-1 transition ${
                              isSelected
                                ? "bg-emerald-950/60 border-emerald-500 text-emerald-300"
                                : "bg-[#181818] border-[#252525] text-[#A1A1AA] hover:text-white hover:border-[#383838]"
                            }`}
                          >
                            <IconComponent className="w-4 h-4" />
                            <span className="text-[9px] truncate max-w-full">{ico.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Live Badge Preview */}
                <div className="pt-2 border-t border-[#222] flex items-center gap-2.5 text-xs text-white">
                  <div className="w-8 h-8 rounded-lg bg-[#202020] border border-[#2d2d2d] flex items-center justify-center flex-shrink-0">
                    {renderIcon(badge.icon)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-xs truncate">{badge.title || "শিরোনাম দিন"}</p>
                    <p className="text-[10px] text-[#A1A1AA] truncate">{badge.subtitle || "সাবটাইটেল দিন"}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ============================================================== */}
        {/* SECTION 2: SHIPPING CHARGES & DELIVERY RULES                   */}
        {/* ============================================================== */}
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-7 space-y-6 shadow-xl">
          <div className="border-b border-[#202020] pb-3">
            <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <Truck className="w-5 h-5 text-emerald-400" />
              ডেলিভারি চার্জ ও ডেলিভারি নীতিমালা (Shipping Rules)
            </h2>
            <p className="text-xs text-[#71717A]">
              ঢাকা সিটি এবং ঢাকার বাইরের ডেলিভারি ফি এবং ফ্রি ডেলিভারি কোটা নির্ধারণ
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">
                ঢাকা সিটি ডেলিভারি ফি (৳ BDT)
              </label>
              <input
                type="number"
                value={insideDhakaFee}
                onChange={(e) => setInsideDhakaFee(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-bold"
              />
              <span className="text-[10px] text-[#71717A]">ডিফল্ট শিপিং চার্জ হিসেবে প্রযোজ্য</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">
                ঢাকার বাইরে ডেলিভারি ফি (৳ BDT)
              </label>
              <input
                type="number"
                value={outsideDhakaFee}
                onChange={(e) => setOutsideDhakaFee(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-bold"
              />
              <span className="text-[10px] text-[#71717A]">জেলা ও উপজেলা পর্যায়ের ডেলিভারি ফি</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">
                ফ্রি ডেলিভারি নূন্যতম অর্ডার (৳ BDT)
              </label>
              <input
                type="number"
                value={freeShippingThreshold}
                onChange={(e) => setFreeShippingThreshold(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-bold"
              />
              <span className="text-[10px] text-[#71717A]">এই পরিমাণের অর্ডারে গ্রাহক ০ টাকা ডেলিভারি পাবেন</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">
              ডেলিভারি সময়সীমার বিবরণ (Estimated Timeline)
            </label>
            <input
              type="text"
              value={estimatedDelivery}
              onChange={(e) => setEstimatedDelivery(e.target.value)}
              placeholder="যেমন: ঢাকা সিটির ভেতরে ১-২ দিন, ঢাকার বাইরে ২-৩ কার্যদিবস"
              className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <label className="flex items-center gap-3 p-3.5 bg-[#181818] border border-[#242424] rounded-xl cursor-pointer hover:border-emerald-500/40 transition">
            <input
              type="checkbox"
              checked={codEnabled}
              onChange={(e) => setCodEnabled(e.target.checked)}
              className="w-4 h-4 text-emerald-500 rounded bg-[#111] border-[#333]"
            />
            <div>
              <span className="text-xs font-bold text-white block">ক্যাশ অন ডেলিভারি (COD) সক্রিয় রাখুন</span>
              <span className="text-[10px] text-[#71717A]">গ্রাহক পণ্য গ্রহণের পর পেমেন্ট করার সুযোগ পাবেন</span>
            </div>
          </label>
        </div>

        {/* ============================================================== */}
        {/* SECTION 3: TOP HEADER ANNOUNCEMENT BAR                         */}
        {/* ============================================================== */}
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-7 space-y-5 shadow-xl">
          <div className="border-b border-[#202020] pb-3">
            <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-emerald-400" />
              টপ নোটিস ও অ্যানাউন্সমেন্ট বার (Header Notice Bar)
            </h2>
            <p className="text-xs text-[#71717A]">
              ওয়েবসাইটের একদম উপরে নোটিস বারে প্রদর্শিত বার্তা নিয়ন্ত্রণ করুন
            </p>
          </div>

          <label className="flex items-center gap-3 p-3.5 bg-[#181818] border border-[#242424] rounded-xl cursor-pointer hover:border-emerald-500/40 transition">
            <input
              type="checkbox"
              checked={announcementEnabled}
              onChange={(e) => setAnnouncementEnabled(e.target.checked)}
              className="w-4 h-4 text-emerald-500 rounded bg-[#111] border-[#333]"
            />
            <div>
              <span className="text-xs font-bold text-white block">টপ অ্যানাউন্সমেন্ট বার প্রদর্শন করুন</span>
              <span className="text-[10px] text-[#71717A]">হেডারের উপরে হাইলাইট নোটিস প্রদর্শিত হবে</span>
            </div>
          </label>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">
              অ্যানাউন্সমেন্ট টেক্সট (Notice Bar Message)
            </label>
            <input
              type="text"
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              placeholder="যেমন: সরাসরি দেশব্যাপী ক্যাশ অন ডেলিভারি (COD) উপলব্ধ"
              className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          {/* Live Notice Bar Preview */}
          <div className="p-3 bg-[#181818] border border-[#242424] rounded-xl space-y-1.5">
            <span className="text-[10px] text-[#71717A] uppercase tracking-wider block font-semibold">
              লাইভ প্রিভিউ (নোটিস বার):
            </span>
            <div className="bg-slate-100 dark:bg-[#0A0A0A] border border-slate-300 dark:border-[#202020] px-4 py-2 text-xs text-slate-800 dark:text-[#A1A1AA] flex items-center justify-between rounded-lg">
              <span>{announcementText || "সরাসরি দেশব্যাপী ক্যাশ অন ডেলিভারি (COD) উপলব্ধ"}</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                ৳{freeShippingThreshold}+ অর্ডারে ফ্রি ডেলিভারি!
              </span>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "সংরক্ষণ হচ্ছে..." : "সকল পরিবর্তন সংরক্ষণ করুন"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
