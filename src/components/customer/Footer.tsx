"use client";

import Link from "next/link";
import { MessageSquare, ShieldCheck, Truck, Headphones } from "lucide-react";
import { useState, useEffect } from "react";
import Logo3D from "@/components/Logo3D";

export default function Footer() {
  const [storeSettings, setStoreSettings] = useState<{
    storeName?: string;
    brandDescription?: string;
    logoUrl?: string | null;
  } | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.storeSettings) {
          setStoreSettings(data.storeSettings);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="glass-panel border-t border-slate-200/90 dark:border-white/10 pt-10 sm:pt-14 pb-28 md:pb-16 text-slate-600 dark:text-slate-400 text-xs transition-colors duration-300 mt-12 sm:mt-20">
      {/* 4 Feature Trust Badges per Mockup with 3D Float */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-6 border-b border-slate-200/80 dark:border-white/10 pb-8 sm:pb-10">
          <div className="glass-panel flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-sm min-w-0">
            <div className="p-2 sm:p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-500/20 text-blue-600 dark:text-blue-400 shadow-sm shrink-0">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-slate-900 dark:text-white font-bold text-[11px] sm:text-sm truncate">Fast Delivery</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">Quick dispatch</p>
            </div>
          </div>
          <div className="glass-panel flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-sm min-w-0">
            <div className="p-2 sm:p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-500/20 text-blue-600 dark:text-blue-400 shadow-sm shrink-0">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-slate-900 dark:text-white font-bold text-[11px] sm:text-sm truncate">Secure Payment</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">100% safe &amp; COD</p>
            </div>
          </div>
          <div className="glass-panel flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-sm min-w-0">
            <div className="p-2 sm:p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-500/20 text-blue-600 dark:text-blue-400 shadow-sm shrink-0">
              <Headphones className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-slate-900 dark:text-white font-bold text-[11px] sm:text-sm truncate">24/7 Support</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">We&apos;re always here</p>
            </div>
          </div>
          <div className="glass-panel flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 shadow-sm min-w-0">
            <div className="p-2 sm:p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-500/20 text-blue-600 dark:text-blue-400 shadow-sm shrink-0">
              <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-slate-900 dark:text-white font-bold text-[11px] sm:text-sm truncate">WhatsApp Help</p>
              <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">Direct concierge</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 5-Column Grid Layout matching Mockup */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-5 gap-6 sm:gap-8 mb-10 sm:mb-12">
        {/* Column 1: Brand Info */}
        <div className="col-span-2 md:col-span-1 space-y-3">
          <Logo3D
            logoUrl={storeSettings?.logoUrl}
            storeName={storeSettings?.storeName || "Zarqaan"}
            tagline="Smart Shopping, Better Life"
            size="md"
          />
          <p className="text-[11px] text-slate-500 dark:text-[#71717A] leading-relaxed pt-2">
            {storeSettings?.brandDescription ||
              "Discover premium quality lifestyle and luxury apparel. Designed for supreme comfort and modern sophistication."}
          </p>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
            Quick Links
          </h4>
          <ul className="space-y-2 text-slate-600 dark:text-[#A1A1AA]">
            <li><Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition">Home</Link></li>
            <li><Link href="/products" className="hover:text-blue-600 dark:hover:text-blue-400 transition">Shop</Link></li>
            <li><Link href="/groups" className="hover:text-blue-600 dark:hover:text-blue-400 transition">Categories</Link></li>
            <li><Link href="/help" className="hover:text-blue-600 dark:hover:text-blue-400 transition">About</Link></li>
            <li><Link href="/help" className="hover:text-blue-600 dark:hover:text-blue-400 transition">Contact</Link></li>
          </ul>
        </div>

        {/* Column 3: Customer Service */}
        <div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
            Customer Service
          </h4>
          <ul className="space-y-2 text-slate-600 dark:text-[#A1A1AA]">
            <li><Link href="/help" className="hover:text-blue-600 dark:hover:text-blue-400 transition">Help Center</Link></li>
            <li><Link href="/account/orders" className="hover:text-blue-600 dark:hover:text-blue-400 transition">Track Order</Link></li>
            <li><Link href="/shipping-policy" className="hover:text-blue-600 dark:hover:text-blue-400 transition">Shipping Policy</Link></li>
            <li><Link href="/return-policy" className="hover:text-blue-600 dark:hover:text-blue-400 transition">Refund &amp; Return Policy</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-blue-600 dark:hover:text-blue-400 transition">Privacy Policy</Link></li>
          </ul>
        </div>

        {/* Column 4: My Account */}
        <div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
            My Account
          </h4>
          <ul className="space-y-2 text-slate-600 dark:text-[#A1A1AA]">
            <li><Link href="/login" className="hover:text-blue-600 dark:hover:text-blue-400 transition">Login</Link></li>
            <li><Link href="/register" className="hover:text-blue-600 dark:hover:text-blue-400 transition">Register</Link></li>
            <li><Link href="/account/orders" className="hover:text-blue-600 dark:hover:text-blue-400 transition">My Orders</Link></li>
            <li><Link href="/account" className="hover:text-blue-600 dark:hover:text-blue-400 transition">My Profile</Link></li>
            <li><Link href="/account" className="hover:text-blue-600 dark:hover:text-blue-400 transition">Wishlist</Link></li>
          </ul>
        </div>

        {/* Column 5: Secure Payment Methods */}
        <div className="col-span-2 md:col-span-1">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
            Secure Payment Methods
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-[#71717A] mb-3">
            We accept all major secure payment methods and cash on delivery.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge-3d px-2.5 py-1 rounded-lg bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#252525] text-slate-900 dark:text-white font-bold text-[10px] tracking-wider shadow-sm cursor-default">
              VISA
            </span>
            <span className="badge-3d px-2.5 py-1 rounded-lg bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#252525] text-amber-500 font-bold text-[10px] tracking-wider shadow-sm cursor-default">
              Mastercard
            </span>
            <span className="badge-3d px-2.5 py-1 rounded-lg bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#252525] text-pink-600 font-bold text-[10px] shadow-sm cursor-default">
              bKash
            </span>
            <span className="badge-3d px-2.5 py-1 rounded-lg bg-white dark:bg-[#111111] border border-slate-200 dark:border-[#252525] text-orange-600 font-bold text-[10px] shadow-sm cursor-default">
              Nagad
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Copyright & Legal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-[#181818] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 dark:text-[#71717A] text-[11px]">
        <p>© 2026 Zarqaan. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <Link href="/terms" className="hover:text-slate-900 dark:hover:text-white transition">Terms &amp; Conditions</Link>
          <span>•</span>
          <Link href="/privacy-policy" className="hover:text-slate-900 dark:hover:text-white transition">Privacy Policy</Link>
          <span>•</span>
          <Link href="/help" className="hover:text-slate-900 dark:hover:text-white transition">Cookies</Link>
        </div>
      </div>
    </footer>
  );
}
