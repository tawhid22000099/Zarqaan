"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Search, ShoppingBag, User, Menu, X, PhoneCall } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Header() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customer, setCustomer] = useState<{ fullName?: string; phone?: string } | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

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
      router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 border-b ${
        isScrolled
          ? "bg-[#000000]/95 backdrop-blur-md border-[#292929]"
          : "bg-[#000000] border-[#181818]"
      }`}
    >
      {/* Top Banner Notice */}
      <div className="bg-[#0A0A0A] border-b border-[#292929] px-4 py-1.5 text-xs text-center text-[#A1A1AA] flex items-center justify-between max-w-7xl mx-auto">
        <span className="hidden sm:inline">সরাসরি দেশব্যাপী ক্যাশ অন ডেলিভারি (COD) উপলব্ধ</span>
        <span className="mx-auto sm:mx-0 font-medium text-emerald-400">
          ZARQAAN — আধুনিক ও মার্জিত ফ্যাশন কালেকশন
        </span>
        <Link
          href="/help"
          className="hidden sm:flex items-center gap-1.5 text-[#A1A1AA] hover:text-white transition"
        >
          <PhoneCall className="w-3.5 h-3.5 text-emerald-500" />
          <span>হেল্প সেন্টার / WhatsApp</span>
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-[#A1A1AA] hover:text-white p-2"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Brand Logo */}
          <Link href="/" className="flex flex-col items-start select-none">
            <span className="font-serif tracking-[0.25em] text-2xl sm:text-3xl font-extrabold text-white">
              ZARQAAN
            </span>
            <span className="text-[9px] tracking-[0.35em] text-[#A1A1AA] -mt-1 font-sans uppercase">
              Luxury Apparel
            </span>
          </Link>

          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-md mx-6 relative items-center"
          >
            <input
              type="text"
              placeholder="পোশাক, শার্ট, পাঞ্জাবি বা কালার দিয়ে খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#111111] border border-[#292929] focus:border-emerald-500/70 rounded-full py-2 pl-4 pr-11 text-sm text-white placeholder-[#71717A] focus:outline-none transition shadow-inner"
            />
            <button
              type="submit"
              className="absolute right-1 p-1.5 text-[#A1A1AA] hover:text-white rounded-full transition"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#A1A1AA]">
            <Link href="/" className="hover:text-white transition">
              হোম
            </Link>
            <Link href="/groups" className="hover:text-white transition">
              ক্যাটেগরি / গ্রুপ
            </Link>
            <Link href="/products" className="hover:text-white transition">
              সকল পণ্য
            </Link>
            <Link href="/help" className="hover:text-white transition">
              সাপোর্ট
            </Link>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Account Link */}
            <Link
              href={customer ? "/account" : "/login"}
              className="flex items-center gap-2 text-sm text-[#A1A1AA] hover:text-white p-2 rounded-lg transition"
              title={customer ? `লগইন আছেন: ${customer.fullName || customer.phone}` : "অ্যাকাউন্ট"}
            >
              <User className="w-5 h-5 text-emerald-400" />
              <span className="hidden sm:inline text-xs font-medium">
                {customer ? (customer.fullName ? customer.fullName.split(" ")[0] : "অ্যাকাউন্ট") : "লগইন"}
              </span>
            </Link>

            {/* Cart Link with Live Badge */}
            <Link
              href="/cart"
              className="relative p-2 text-[#A1A1AA] hover:text-white transition rounded-lg"
              title="শপিং ব্যাগ / কার্ট"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-black">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <input
              type="text"
              placeholder="পোশাক, শার্ট, পাঞ্জাবি খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#111111] border border-[#292929] rounded-full py-2 pl-4 pr-10 text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-emerald-500"
            />
            <button type="submit" className="absolute right-3 text-[#A1A1AA]">
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0A0A0A] border-b border-[#292929] px-4 py-4 space-y-3">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-white hover:text-emerald-400 py-1"
          >
            হোম পেজ
          </Link>
          <Link
            href="/groups"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-white hover:text-emerald-400 py-1"
          >
            সকল গ্রুপ ও কালেকশন
          </Link>
          <Link
            href="/products"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-white hover:text-emerald-400 py-1"
          >
            সকল পোশাক
          </Link>
          <Link
            href="/cart"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-white hover:text-emerald-400 py-1"
          >
            শপিং ব্যাগ ({cartCount})
          </Link>
          <Link
            href={customer ? "/account" : "/login"}
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-emerald-400 py-1"
          >
            {customer ? "আমার অ্যাকাউন্ট ও অর্ডার" : "কাস্টমার লগইন / সাইন আপ"}
          </Link>
          <Link
            href="/help"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-[#A1A1AA] hover:text-white py-1"
          >
            হেল্প সেন্টার (WhatsApp)
          </Link>
        </div>
      )}
    </header>
  );
}
