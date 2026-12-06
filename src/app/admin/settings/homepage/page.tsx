"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  RotateCcw,
  Sparkles,
  Layers,
  Image as ImageIcon,
  CheckCircle,
  Eye,
  Box,
  Flame,
  Upload,
} from "lucide-react";
import Logo3D from "@/components/Logo3D";

export default function AdminHomepageCustomizationPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Hero Section State
  const [heroBadge, setHeroBadge] = useState("Smart Shopping, Better Life");
  const [heroHeadline, setHeroHeadline] = useState("Premium Quality Products");
  const [heroSubtitle, setHeroSubtitle] = useState(
    "Discover the best products at the best prices. Shop with confidence and enjoy a seamless experience."
  );
  const [heroCtaText, setHeroCtaText] = useState("Shop Now");
  const [heroCtaLink, setHeroCtaLink] = useState("/products");
  const [trendingTitle, setTrendingTitle] = useState("Zarqaan Hoodie");
  const [trendingPrice, setTrendingPrice] = useState("1999");
  const [trendingRegularPrice, setTrendingRegularPrice] = useState("2500");
  const [trendingLink, setTrendingLink] = useState("/products");

  // Section Visibilities
  const [visHero, setVisHero] = useState(true);
  const [visCategories, setVisCategories] = useState(true);
  const [visPopular, setVisPopular] = useState(true);
  const [visBestsellers, setVisBestsellers] = useState(true);
  const [visBanners, setVisBanners] = useState(true);
  const [visReviews, setVisReviews] = useState(true);
  const [visNewsletter, setVisNewsletter] = useState(true);

  // Promotional Banners State
  const [banner1Badge, setBanner1Badge] = useState("New Collection");
  const [banner1Title, setBanner1Title] = useState("Men's Fashion");
  const [banner1Subtitle, setBanner1Subtitle] = useState("Upgrade Your Style with exclusive fabrics.");
  const [banner1CtaText, setBanner1CtaText] = useState("Shop Now");
  const [banner1CtaLink, setBanner1CtaLink] = useState("/products");
  const [banner1ImageUrl, setBanner1ImageUrl] = useState(
    "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=800&auto=format&fit=crop"
  );

  const [banner2Badge, setBanner2Badge] = useState("Special Offer");
  const [banner2Title, setBanner2Title] = useState("Up to 50% Off");
  const [banner2Subtitle, setBanner2Subtitle] = useState("On Selected Luxury Items");
  const [banner2CtaText, setBanner2CtaText] = useState("Shop Now");
  const [banner2CtaLink, setBanner2CtaLink] = useState("/products?offer=true");
  const [banner2Features, setBanner2Features] = useState(
    "Premium Quality, Trendy Designs, Best Prices, Long Lasting"
  );
  const [banner2ImageUrl, setBanner2ImageUrl] = useState(
    "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=800&auto=format&fit=crop"
  );

  // 3D Logo Presentation State
  const [logoUrl, setLogoUrl] = useState<string>("");
  const [logoEnable3D, setLogoEnable3D] = useState(true);
  const [logoTilt, setLogoTilt] = useState(true);
  const [storeName, setStoreName] = useState("Zarqaan");
  const [uploadingLogo, setUploadingLogo] = useState(false);

  // 3D Hero Product Showcase Picture State
  const [heroImageUrl, setHeroImageUrl] = useState<string>("");
  const [uploadingHeroImage, setUploadingHeroImage] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    const formData = new FormData();
    formData.append("files", file);
    try {
      const res = await fetch("/api/uploads", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.urls?.[0]) {
        const previousLogo = logoUrl;
        setLogoUrl(data.urls[0]);
        if (previousLogo && previousLogo !== data.urls[0]) {
          fetch("/api/uploads", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: previousLogo }),
          }).catch(() => {});
        }
        setToastMessage("লোগো সফলভাবে আপলোড হয়েছে!");
        setTimeout(() => setToastMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHeroImage(true);
    const formData = new FormData();
    formData.append("files", file);
    try {
      const res = await fetch("/api/uploads", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.urls?.[0]) {
        const previousHero = heroImageUrl;
        setHeroImageUrl(data.urls[0]);
        if (previousHero && previousHero !== data.urls[0]) {
          fetch("/api/uploads", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: previousHero }),
          }).catch(() => {});
        }
        setToastMessage("৩ডি হিরো প্রোডাক্ট পিকচার সফলভাবে আপলোড হয়েছে!");
        setTimeout(() => setToastMessage(null), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingHeroImage(false);
      e.target.value = "";
    }
  };

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.storeSettings) {
          const s = data.storeSettings;
          setStoreName(s.storeName || "Zarqaan");
          if (s.logoUrl) setLogoUrl(s.logoUrl);

          if (s.homepageConfig) {
            try {
              const cfg = JSON.parse(s.homepageConfig);
              if (cfg.hero) {
                if (cfg.hero.badge) setHeroBadge(cfg.hero.badge);
                if (cfg.hero.headline) setHeroHeadline(cfg.hero.headline);
                if (cfg.hero.subtitle) setHeroSubtitle(cfg.hero.subtitle);
                if (cfg.hero.ctaText) setHeroCtaText(cfg.hero.ctaText);
                if (cfg.hero.ctaLink) setHeroCtaLink(cfg.hero.ctaLink);
                if (cfg.hero.trendingTitle) setTrendingTitle(cfg.hero.trendingTitle);
                if (cfg.hero.trendingPrice) setTrendingPrice(String(cfg.hero.trendingPrice));
                if (cfg.hero.trendingRegularPrice) setTrendingRegularPrice(String(cfg.hero.trendingRegularPrice));
                if (cfg.hero.trendingLink) setTrendingLink(cfg.hero.trendingLink);
                if (cfg.hero.heroImageUrl) setHeroImageUrl(cfg.hero.heroImageUrl);
              }

              if (cfg.sectionsVisibility) {
                const sv = cfg.sectionsVisibility;
                setVisHero(sv.hero !== false);
                setVisCategories(sv.categories !== false);
                setVisPopular(sv.popularProducts !== false);
                setVisBestsellers(sv.bestsellers !== false);
                setVisBanners(sv.promotionalBanners !== false);
                setVisReviews(sv.reviews !== false);
                setVisNewsletter(sv.newsletter !== false);
              }

              if (cfg.promotionalBanners) {
                const b = cfg.promotionalBanners;
                if (b.banner1) {
                  if (b.banner1.badge) setBanner1Badge(b.banner1.badge);
                  if (b.banner1.title) setBanner1Title(b.banner1.title);
                  if (b.banner1.subtitle) setBanner1Subtitle(b.banner1.subtitle);
                  if (b.banner1.ctaText) setBanner1CtaText(b.banner1.ctaText);
                  if (b.banner1.ctaLink) setBanner1CtaLink(b.banner1.ctaLink);
                  if (b.banner1.imageUrl) setBanner1ImageUrl(b.banner1.imageUrl);
                }
                if (b.banner2) {
                  if (b.banner2.badge) setBanner2Badge(b.banner2.badge);
                  if (b.banner2.title) setBanner2Title(b.banner2.title);
                  if (b.banner2.subtitle) setBanner2Subtitle(b.banner2.subtitle);
                  if (b.banner2.ctaText) setBanner2CtaText(b.banner2.ctaText);
                  if (b.banner2.ctaLink) setBanner2CtaLink(b.banner2.ctaLink);
                  if (b.banner2.imageUrl) setBanner2ImageUrl(b.banner2.imageUrl);
                  if (b.banner2.features && Array.isArray(b.banner2.features)) {
                    setBanner2Features(b.banner2.features.join(", "));
                  }
                }
              }
            } catch {
              // fallback
            }
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const homepageConfig = {
      hero: {
        badge: heroBadge.trim(),
        headline: heroHeadline.trim(),
        subtitle: heroSubtitle.trim(),
        ctaText: heroCtaText.trim(),
        ctaLink: heroCtaLink.trim(),
        trendingTitle: trendingTitle.trim(),
        trendingPrice: parseFloat(trendingPrice) || 1999,
        trendingRegularPrice: parseFloat(trendingRegularPrice) || 2500,
        trendingLink: trendingLink.trim(),
        heroImageUrl: heroImageUrl.trim() || null,
      },
      sectionsVisibility: {
        hero: visHero,
        categories: visCategories,
        popularProducts: visPopular,
        bestsellers: visBestsellers,
        promotionalBanners: visBanners,
        reviews: visReviews,
        newsletter: visNewsletter,
      },
      promotionalBanners: {
        banner1: {
          badge: banner1Badge.trim(),
          title: banner1Title.trim(),
          subtitle: banner1Subtitle.trim(),
          ctaText: banner1CtaText.trim(),
          ctaLink: banner1CtaLink.trim(),
          imageUrl: banner1ImageUrl.trim(),
        },
        banner2: {
          badge: banner2Badge.trim(),
          title: banner2Title.trim(),
          subtitle: banner2Subtitle.trim(),
          ctaText: banner2CtaText.trim(),
          ctaLink: banner2CtaLink.trim(),
          features: banner2Features
            .split(",")
            .map((f) => f.trim())
            .filter(Boolean),
          imageUrl: banner2ImageUrl.trim(),
        },
      },
      logo3DSettings: {
        enabled: logoEnable3D,
        tiltEffect: logoTilt,
      },
    };

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName: storeName.trim() || "ZARQAAN",
          logoUrl: logoUrl.trim() || null,
          homepageConfig,
        }),
      });

      if (res.ok) {
        setToastMessage("হোমপেজ ও 3D লোগো কনফিগারেশন সফলভাবে সংরক্ষিত হয়েছে!");
        setTimeout(() => setToastMessage(null), 3500);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    if (!confirm("আপনি কি হোমপেজের সমস্ত কনফিগারেশন ডিফল্ট ডিজাইনে ফিরিয়ে নিতে চান?")) {
      return;
    }
    setHeroBadge("Smart Shopping, Better Life");
    setHeroHeadline("Premium Quality Products");
    setHeroSubtitle(
      "Discover the best products at the best prices. Shop with confidence and enjoy a seamless experience."
    );
    setHeroCtaText("Shop Now");
    setHeroCtaLink("/products");
    setTrendingTitle("Zarqaan Hoodie");
    setTrendingPrice("1999");
    setTrendingRegularPrice("2500");
    setTrendingLink("/products");
    setVisHero(true);
    setVisCategories(true);
    setVisPopular(true);
    setVisBestsellers(true);
    setVisBanners(true);
    setVisReviews(true);
    setVisNewsletter(true);
    setBanner1Badge("New Collection");
    setBanner1Title("Men's Fashion");
    setBanner1Subtitle("Upgrade Your Style with exclusive fabrics.");
    setBanner1CtaText("Shop Now");
    setBanner1CtaLink("/products");
    setBanner1ImageUrl("https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=800&auto=format&fit=crop");
    setBanner2Badge("Special Offer");
    setBanner2Title("Up to 50% Off");
    setBanner2Subtitle("On Selected Luxury Items");
    setBanner2CtaText("Shop Now");
    setBanner2CtaLink("/products?offer=true");
    setBanner2Features("Premium Quality, Trendy Designs, Best Prices, Long Lasting");
    setBanner2ImageUrl("https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=800&auto=format&fit=crop");
    setToastMessage("ডিফল্ট মান লোড করা হয়েছে। পরিবর্তন সক্রিয় করতে 'সংরক্ষণ করুন' চাপুন।");
    setTimeout(() => setToastMessage(null), 3500);
  };

  if (loading) {
    return <div className="py-20 text-center text-[#A1A1AA]">কনফিগারেশন লোড হচ্ছে...</div>;
  }

  return (
    <div className="space-y-8 pb-16 max-w-5xl">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-blue-600 text-white px-4 py-2.5 rounded-xl shadow-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <CheckCircle className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#181818] pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-white">
            <Link href="/admin/settings" className="flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> সেটিংস হাব
            </Link>
          </div>
          <h1 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-blue-400" />
            হোমপেজ ও 3D লোগো কাস্টমাইজেশন
          </h1>
          <p className="text-xs text-[#71717A]">
            হোমপেজের ব্যানার, টাইটেল, সেকশন ভিজিবিলিটি এবং 3D লোগো ইফেক্ট নিয়ন্ত্রণ করুন
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#A1A1AA] hover:text-white bg-[#181818] hover:bg-[#222222] border border-[#292929] transition flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ডিফল্ট রিস্টোর</span>
          </button>

          <Link
            href="/"
            target="_blank"
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-[#181818] hover:bg-[#222222] border border-[#292929] transition flex items-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5 text-blue-400" />
            <span>লাইভ প্রিভিউ</span>
          </Link>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* ============================================================== */}
        {/* SECTION 1: 3D LOGO PRESENTATION ENGINE                         */}
        {/* ============================================================== */}
        <div className="bg-[#111111] border border-[#242424] rounded-2xl p-6 sm:p-7 space-y-6 shadow-xl">
          <div className="border-b border-[#202020] pb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
                <Box className="w-5 h-5 text-blue-400" />
                3D লোগো ও ব্র্যান্ডিং ইফেক্ট (3D Logo Presentation)
              </h2>
              <p className="text-xs text-[#71717A]">
                ওয়েবসাইটে লোগোকে প্রিমিয়াম 3D ডেপথ, আলো ও মাউস টিল্ট মোশনে উপস্থাপন
              </p>
            </div>
            {/* Live 3D Preview Box */}
            <div className="hidden sm:block p-3 bg-black/60 border border-[#252525] rounded-xl shadow-inner">
              <Logo3D
                logoUrl={logoUrl || null}
                storeName={storeName}
                enable3D={logoEnable3D}
                interactiveTilt={logoTilt}
                size="md"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Store Name Input */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-[#A1A1AA]">
                দোকান বা ব্র্যান্ডের নাম (Store Name)
              </label>
              <input
                type="text"
                placeholder="যেমন: ZARQAAN"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 font-bold"
              />
            </div>

            {/* Direct Logo Photo Upload (No URL Required!) */}
            <div className="space-y-2 sm:col-span-2 p-4 bg-[#181818] border border-[#292929] rounded-xl">
              <label className="text-xs font-semibold text-white block">
                ব্র্যান্ড লোগো আপলোড (Upload Store Logo)
              </label>
              <p className="text-[11px] text-[#71717A]">
                আপনার কম্পিউটার বা মোবাইল থেকে লোগোর ছবি আপলোড করুন (PNG/JPG/WEBP)। কোনো ইউআরএল টাইপ করতে হবে না।
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                {logoUrl ? (
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-black/60 border border-blue-500/40 p-1 flex items-center justify-center overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={logoUrl} alt="Store Logo" className="w-full h-full object-contain" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-emerald-400 font-medium block">✓ কাস্টম লোগো সক্রিয়</span>
                      <button
                        type="button"
                        onClick={() => setLogoUrl("")}
                        className="text-xs text-red-400 hover:text-red-300 font-medium flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>ডিফল্ট 3D Z লোগোতে ফিরে যান</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-[#A1A1AA] italic">
                    বর্তমানে ডিফল্ট সিগনেচার ৩ডি &apos;Z&apos; মনোগ্রাম সক্রিয় আছে।
                  </span>
                )}

                <label className="cursor-pointer ml-auto px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-blue-600/30">
                  <Upload className="w-4 h-4" />
                  <span>{uploadingLogo ? "আপলোড হচ্ছে..." : "ছবি আপলোড করুন"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={uploadingLogo}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <label className="flex items-center gap-3 p-3.5 bg-[#181818] border border-[#242424] rounded-xl cursor-pointer hover:border-blue-500/40 transition">
              <input
                type="checkbox"
                checked={logoEnable3D}
                onChange={(e) => setLogoEnable3D(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded bg-[#111] border-[#333]"
              />
              <div>
                <span className="text-xs font-bold text-white block">3D গ্লো ও স্পেকুলার ডেপথ</span>
                <span className="text-[10px] text-[#71717A]">লোগোতে 3D শ্যাডো ও ব্লু গ্লো ইফেক্ট সক্রিয় থাকবে</span>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3.5 bg-[#181818] border border-[#242424] rounded-xl cursor-pointer hover:border-blue-500/40 transition">
              <input
                type="checkbox"
                checked={logoTilt}
                onChange={(e) => setLogoTilt(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded bg-[#111] border-[#333]"
              />
              <div>
                <span className="text-xs font-bold text-white block">ইন্টারেক্টিভ মাউস টিল্ট (Physics)</span>
                <span className="text-[10px] text-[#71717A]">মাউস নাড়ালে লোগো 3D ডাইমেনশনে সামান্য ঘুরবে</span>
              </div>
            </label>
          </div>
        </div>

        {/* ============================================================== */}
        {/* SECTION 2: SECTIONS VISIBILITY TOGGLES                         */}
        {/* ============================================================== */}
        <div className="bg-[#111111] border border-[#242424] rounded-2xl p-6 sm:p-7 space-y-4 shadow-xl">
          <div className="border-b border-[#202020] pb-3">
            <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-400" />
              হোমপেজ সেকশন ভিজিবিলিটি (Sections Control)
            </h2>
            <p className="text-xs text-[#71717A]">
              যেকোনো সেকশন সাময়িকভাবে লুকিয়ে রাখতে বা প্রদর্শন করতে টগল করুন
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            {[
              { label: "Hero Showcase", checked: visHero, set: setVisHero },
              { label: "Shop by Category", checked: visCategories, set: setVisCategories },
              { label: "Popular Products", checked: visPopular, set: setVisPopular },
              { label: "Bestsellers (সর্বাধিক বিক্রিত)", checked: visBestsellers, set: setVisBestsellers },
              { label: "Promotional Banners", checked: visBanners, set: setVisBanners },
              { label: "Customer Reviews", checked: visReviews, set: setVisReviews },
              { label: "Newsletter", checked: visNewsletter, set: setVisNewsletter },
            ].map((item) => (
              <label
                key={item.label}
                className="flex items-center gap-2.5 p-3 bg-[#181818] border border-[#242424] rounded-xl cursor-pointer hover:border-blue-500/40 transition"
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.set(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded bg-[#111] border-[#333]"
                />
                <span className="text-xs font-semibold text-white">{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* ============================================================== */}
        {/* SECTION 3: HERO SECTION TEXT & SHOWCASE                        */}
        {/* ============================================================== */}
        <div className="bg-[#111111] border border-[#242424] rounded-2xl p-6 sm:p-7 space-y-5 shadow-xl">
          <div className="border-b border-[#202020] pb-3">
            <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-400" />
              হিরো সেকশন টেক্সট ও শোকেস (Hero Customization)
            </h2>
            <p className="text-xs text-[#71717A]">
              হোমপেজের মূল ব্যানার হেডলাইন, সাবটাইটেল এবং ট্রেন্ডিং কার্ড তথ্য
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">টপ পিল ব্যাজ (Badge Text)</label>
              <input
                type="text"
                value={heroBadge}
                onChange={(e) => setHeroBadge(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">মূল হেডলাইন (Headline)</label>
              <input
                type="text"
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 font-bold"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-[#A1A1AA]">সাবটাইটেল / বিবরণ (Subtitle)</label>
              <textarea
                rows={2}
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">বাটন টেক্সট (CTA Button)</label>
              <input
                type="text"
                value={heroCtaText}
                onChange={(e) => setHeroCtaText(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">বাটন লিংক (CTA Link)</label>
              <input
                type="text"
                value={heroCtaLink}
                onChange={(e) => setHeroCtaLink(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">
                ফ্লোটিং ট্রেন্ডিং পণ্যের নাম
              </label>
              <input
                type="text"
                value={trendingTitle}
                onChange={(e) => setTrendingTitle(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">অফার মূল্য (৳)</label>
                <input
                  type="number"
                  value={trendingPrice}
                  onChange={(e) => setTrendingPrice(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">নিয়মিত মূল্য (৳)</label>
                <input
                  type="number"
                  value={trendingRegularPrice}
                  onChange={(e) => setTrendingRegularPrice(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* 3D Hero Product Picture Customization */}
            <div className="space-y-2 sm:col-span-2 p-4 bg-[#181818] border border-blue-500/30 rounded-xl">
              <div>
                <label className="text-xs font-semibold text-white block">
                  ৩ডি মেইন প্রোডাক্ট শোকেস ইমেজ (Hero 3D Product Picture)
                </label>
                <p className="text-[11px] text-[#71717A]">
                  হোমপেজের ৩ডি স্টেজে প্রদর্শিত মেইন পণ্যের ছবি পরিবর্তন করতে কম্পিউটার থেকে নতুন ছবি আপলোড করুন
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                {heroImageUrl ? (
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl bg-black/60 border border-blue-500/40 p-1 flex items-center justify-center overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={heroImageUrl} alt="3D Product" className="w-full h-full object-contain" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-blue-400 font-medium block">✓ কাস্টম ৩ডি ইমেজ সক্রিয়</span>
                      <button
                        type="button"
                        onClick={() => setHeroImageUrl("")}
                        className="text-xs text-red-400 hover:text-red-300 font-medium flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>ডিফল্ট ৩ডি স্টেজে ফিরে যান</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-[#A1A1AA] italic">
                    বর্তমানে ডিফল্ট প্রিমিয়াম ৩ডি স্টেজ (হুডি, জুতা ও ব্যাকপ্যাক কম্পোজিশন) সক্রিয় আছে।
                  </span>
                )}

                <label className="cursor-pointer ml-auto px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-blue-600/30">
                  <Upload className="w-4 h-4" />
                  <span>{uploadingHeroImage ? "আপলোড হচ্ছে..." : "৩ডি ছবি আপলোড করুন"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleHeroImageUpload}
                    disabled={uploadingHeroImage}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* SECTION 4: PROMOTIONAL BANNERS                                 */}
        {/* ============================================================== */}
        <div className="bg-[#111111] border border-[#242424] rounded-2xl p-6 sm:p-7 space-y-6 shadow-xl">
          <div className="border-b border-[#202020] pb-3">
            <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-blue-400" />
              প্রমোশনাল ব্যানারসমূহ (Dual Promo Banners)
            </h2>
            <p className="text-xs text-[#71717A]">
              হোমপেজের দুটি প্রমোশনাল ক্যাম্পেইন ব্যানার কনফিগারেশন
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Banner 1 */}
            <div className="p-4 bg-[#181818] border border-[#292929] rounded-xl space-y-3">
              <span className="text-xs font-bold text-blue-400 block border-b border-[#242424] pb-2">
                ব্যানার ১ (বাম দিকের ব্যানার)
              </span>
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="ব্যাজ (যেমন: New Collection)"
                  value={banner1Badge}
                  onChange={(e) => setBanner1Badge(e.target.value)}
                  className="w-full bg-[#111] border border-[#292929] rounded-lg p-2 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="টাইটেল (যেমন: Men's Fashion)"
                  value={banner1Title}
                  onChange={(e) => setBanner1Title(e.target.value)}
                  className="w-full bg-[#111] border border-[#292929] rounded-lg p-2 text-xs text-white font-bold"
                />
                <input
                  type="text"
                  placeholder="সাবটাইটেল"
                  value={banner1Subtitle}
                  onChange={(e) => setBanner1Subtitle(e.target.value)}
                  className="w-full bg-[#111] border border-[#292929] rounded-lg p-2 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="ইমেজ ইউআরএল"
                  value={banner1ImageUrl}
                  onChange={(e) => setBanner1ImageUrl(e.target.value)}
                  className="w-full bg-[#111] border border-[#292929] rounded-lg p-2 text-xs text-white"
                />
              </div>
            </div>

            {/* Banner 2 */}
            <div className="p-4 bg-[#181818] border border-[#292929] rounded-xl space-y-3">
              <span className="text-xs font-bold text-blue-400 block border-b border-[#242424] pb-2">
                ব্যানার ২ (ডান দিকের ব্যানার)
              </span>
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="ব্যাজ (যেমন: Special Offer)"
                  value={banner2Badge}
                  onChange={(e) => setBanner2Badge(e.target.value)}
                  className="w-full bg-[#111] border border-[#292929] rounded-lg p-2 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="টাইটেল (যেমন: Up to 50% Off)"
                  value={banner2Title}
                  onChange={(e) => setBanner2Title(e.target.value)}
                  className="w-full bg-[#111] border border-[#292929] rounded-lg p-2 text-xs text-white font-bold"
                />
                <input
                  type="text"
                  placeholder="সাবটাইটেল"
                  value={banner2Subtitle}
                  onChange={(e) => setBanner2Subtitle(e.target.value)}
                  className="w-full bg-[#111] border border-[#292929] rounded-lg p-2 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="৪টি বুলেট পয়েন্ট (কমা দিয়ে আলাদা করুন)"
                  value={banner2Features}
                  onChange={(e) => setBanner2Features(e.target.value)}
                  className="w-full bg-[#111] border border-[#292929] rounded-lg p-2 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="ইমেজ ইউআরএল"
                  value={banner2ImageUrl}
                  onChange={(e) => setBanner2ImageUrl(e.target.value)}
                  className="w-full bg-[#111] border border-[#292929] rounded-lg p-2 text-xs text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#181818]">
          <Link
            href="/admin/settings"
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-[#A1A1AA] hover:text-white bg-[#181818] border border-[#292929] transition"
          >
            বাতিল
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 transition shadow-lg shadow-blue-600/30 flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "সংরক্ষণ হচ্ছে..." : "কনফিগারেশন সংরক্ষণ করুন"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
