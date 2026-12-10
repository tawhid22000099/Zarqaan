"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Search, ShoppingBag, User, Heart, Menu, X, PhoneCall } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import Logo3D from "@/components/Logo3D";

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customer, setCustomer] = useState<{ fullName?: string; phone?: string } | null>(null);
  const [storeSettings, setStoreSettings] = useState<{
    storeName?: string;
    logoUrl?: string | null;
    freeShippingThreshold?: number;
    defaultShippingCharge?: number;
    deliveryConfig?: string | null;
  } | null>(null);
  const [announcementEnabled, setAnnouncementEnabled] = useState(true);
  const [announcementText, setAnnouncementText] = useState("সরাসরি দেশব্যাপী ক্যাশ অন ডেলিভারি (COD) উপলব্ধ");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    // Load store settings
    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.storeSettings) {
          setStoreSettings(data.storeSettings);
          if (data.storeSettings.deliveryConfig) {
            try {
              const cfg = JSON.parse(data.storeSettings.deliveryConfig);
              if (cfg.announcementEnabled !== undefined) {
                setAnnouncementEnabled(cfg.announcementEnabled);
              }
              if (cfg.announcementText) {
                setAnnouncementText(cfg.announcementText);
              }
            } catch {
              // ignore
            }
          }
        }
      })
      .catch(() => {});

    // Load customer session
    fetch("/api/auth/customer/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated) {
          setCustomer(data.customer);
        }
      })
      .catch(() => {});

    // Load cart count
    const updateCartBadge = () => {
      fetch("/api/cart")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.items) {
            const count = data.items.reduce((acc: number, item: { quantity: number }) => acc + item.quantity, 0);
            setCartCount(count);
          }
        })
        .catch(() => {});
    };

    updateCartBadge();
    window.addEventListener("cartUpdated", updateCartBadge);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("cartUpdated", updateCartBadge);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("zarqaan-navigate", {
            detail: { label: `"${searchQuery.trim()}" সার্চ করা হচ্ছে...` },
          })
        );
      }
      router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 border-b backdrop-blur-2xl ${
        isScrolled
          ? "bg-white/95 border-slate-200/90 shadow-[0_10px_35px_rgba(0,112,243,0.06)]"
          : "bg-white/90 border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.02)]"
      }`}
    >
      {/* Top Banner Notice */}
      {announcementEnabled && (
        <div className="bg-slate-50/95 border-b border-slate-200/70 px-3 sm:px-4 py-1 sm:py-1.5 text-[11px] sm:text-xs text-center text-slate-700 flex items-center justify-between max-w-7xl mx-auto backdrop-blur-md">
          <span className="hidden sm:inline font-medium text-slate-600">{announcementText}</span>
          <span className="mx-auto sm:mx-0 font-semibold text-blue-600 truncate">
            {storeSettings?.storeName || "ZARQAAN"} — ৳{storeSettings?.freeShippingThreshold || 3000}+ অর্ডারে ফ্রি ডেলিভারি!
          </span>
          <Link
            href="/help"
            className="hidden sm:flex items-center gap-1.5 text-slate-600 hover:text-blue-600 transition font-medium"
          >
            <PhoneCall className="w-3.5 h-3.5 text-blue-600" />
            <span>হেল্প সেন্টার / WhatsApp</span>
          </Link>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-20 gap-2 sm:gap-4">
          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-slate-700 dark:text-[#A1A1AA] hover:text-black dark:hover:text-white p-1.5 -ml-1.5"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* 3D Brand Logo */}
          <Logo3D
            logoUrl={storeSettings?.logoUrl}
            storeName={storeSettings?.storeName || "Zarqaan"}
            tagline=""
            size="md"
            enable3D={true}
            interactiveTilt={true}
          />

          {/* Desktop Navigation Links matching Mockup Panel 1 */}
          <nav className="hidden lg:flex items-center gap-2 text-xs sm:text-sm font-medium">
            <Link
              href="/"
              className={`px-3.5 py-1.5 rounded-full transition-all duration-200 ${
                pathname === "/"
                  ? "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold border border-blue-200/80 dark:border-blue-500/30 shadow-sm"
                  : "text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/80 dark:hover:bg-white/5"
              }`}
            >
              Home
            </Link>
            <Link
              href="/products"
              className={`px-3.5 py-1.5 rounded-full transition-all duration-200 ${
                pathname === "/products"
                  ? "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold border border-blue-200/80 dark:border-blue-500/30 shadow-sm"
                  : "text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/80 dark:hover:bg-white/5"
              }`}
            >
              Shop
            </Link>
            <Link
              href="/groups"
              className={`px-3.5 py-1.5 rounded-full transition-all duration-200 ${
                pathname?.startsWith("/groups")
                  ? "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold border border-blue-200/80 dark:border-blue-500/30 shadow-sm"
                  : "text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/80 dark:hover:bg-white/5"
              }`}
            >
              Categories
            </Link>
            <Link
              href="/help"
              className={`px-3.5 py-1.5 rounded-full transition-all duration-200 ${
                pathname === "/help"
                  ? "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold border border-blue-200/80 dark:border-blue-500/30 shadow-sm"
                  : "text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/80 dark:hover:bg-white/5"
              }`}
            >
              About &amp; Contact
            </Link>
          </nav>

          {/* Desktop Search Bar (Centered Pill per Mockup Panel 1) */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-sm mx-4 relative items-center"
          >
            <input
              type="text"
              placeholder="Search for products, brands and more..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100/90 dark:bg-[#0c121f]/90 border border-slate-200/90 dark:border-white/10 focus:border-blue-500 focus:bg-white dark:focus:bg-[#0c121f] rounded-full py-2.5 pl-4 pr-10 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition shadow-inner backdrop-blur-md"
            />
            <button
              type="submit"
              className="absolute right-1.5 p-1.5 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-full transition"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Right Action Icons with 3D tactile press */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* User Account / Profile Icon */}
            <Link
              href="/account"
              className="p-2.5 text-slate-800 hover:text-blue-600 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-full transition duration-150 shadow-sm"
              title={customer ? `লগইন আছেন: ${customer.fullName || customer.phone} (আমার প্রোফাইল ও অর্ডার)` : "আমার অ্যাকাউন্ট / লগইন ও রেজিস্ট্রেশন"}
            >
              <User className="w-4 h-4" />
            </Link>

            {/* Wishlist Heart Icon (পছন্দের পণ্য) - Fixed: Does NOT hijack Account */}
            <Link
              href="/products"
              className="p-2.5 text-slate-800 hover:text-rose-500 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-full transition duration-150 shadow-sm hidden sm:inline-flex"
              title="পছন্দের পোশাক ও কালেকশন (Wishlist)"
            >
              <Heart className="w-4 h-4" />
            </Link>

            {/* Cart Link with 3D Live Badge Counter */}
            <Link
              href="/cart"
              className="relative p-2.5 text-slate-800 hover:text-blue-600 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-full transition duration-150 shadow-sm"
              title="শপিং ব্যাগ / কার্ট"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gradient-to-tr from-blue-600 to-blue-500 text-white text-[10px] font-mono font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-md shadow-blue-500/50 animate-bounce">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-2.5">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <input
              type="text"
              placeholder="পণ্য বা ব্র্যান্ড খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 dark:bg-[#111111] border border-slate-200 dark:border-[#292929] rounded-full py-1.5 pl-4 pr-10 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#71717A] focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 dark:text-[#A1A1AA] hover:text-blue-600 dark:hover:text-blue-400"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden modal-3d bg-white dark:bg-[#0A0A0A] border-b border-slate-200 dark:border-[#292929] px-4 py-4 space-y-3 shadow-2xl">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 py-1"
          >
            Home
          </Link>
          <Link
            href="/products"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 py-1"
          >
            Shop (সকল পণ্য)
          </Link>
          <Link
            href="/groups"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 py-1"
          >
            Categories (ক্যাটাগরি)
          </Link>
          <Link
            href="/help"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 py-1"
          >
            About & Contact
          </Link>
          <div className="pt-2 border-t border-slate-200 dark:border-[#181818] flex items-center justify-between">
            <Link
              href={customer ? "/account" : "/login"}
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs text-blue-600 dark:text-blue-400 font-semibold"
            >
              {customer ? "মাই প্রোফাইল" : "লগইন / রেজিস্টার"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
