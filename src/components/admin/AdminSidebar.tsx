"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, Layers, Package, Users, Settings, LogOut, Menu, X, ExternalLink, MessageSquare, Trophy } from "lucide-react";
import { useState } from "react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  // If on login page, don't show sidebar
  if (pathname === "/admin/login") {
    return null;
  }

  const menuItems = [
    { label: "Activities", href: "/admin/activities", icon: BarChart3, match: "/admin/activities" },
    { label: "Group & Product", href: "/admin/products", icon: Layers, match: "/admin/products", subHref: "/admin/groups" },
    { label: "My Orders", href: "/admin/orders", icon: Package, match: "/admin/orders" },
    { label: "Reviews & Ratings", href: "/admin/reviews", icon: MessageSquare, match: "/admin/reviews" },
    { label: "Best Selling & Reviews", href: "/admin/best-selling-reviews", icon: Trophy, match: "/admin/best-selling-reviews" },
    { label: "My Users", href: "/admin/users", icon: Users, match: "/admin/users" },
    { label: "Settings", href: "/admin/settings", icon: Settings, match: "/admin/settings" },
  ];

  const handleLogout = async () => {
    await fetch("/api/auth/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  return (
    <>
      {/* Mobile Top Header for Admin */}
      <div className="md:hidden sticky top-0 z-40 bg-white/85 dark:bg-[#0a0e17]/85 backdrop-blur-2xl border-b border-slate-200/90 dark:border-white/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-1.5 rounded-xl glass-panel border border-slate-200/90 dark:border-white/10 text-slate-800 dark:text-white"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="bg-slate-900 dark:bg-black border border-slate-200 dark:border-white/10 rounded-lg p-1 flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo.jpg" alt="ZARQAAN" className="h-6 w-auto object-contain rounded" />
          </div>
          <span className="font-serif tracking-[0.15em] font-extrabold text-slate-900 dark:text-white text-sm">
            ADMIN
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="text-xs text-slate-700 hover:text-blue-600 flex items-center gap-1 glass-panel px-3 py-1.5 rounded-xl border border-slate-200/90 font-medium"
          >
            <span>স্টোর</span>
            <ExternalLink className="w-3 h-3 text-blue-600" />
          </Link>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white/85 dark:bg-[#0a0e17]/85 backdrop-blur-2xl border-r border-slate-200/90 dark:border-white/10 flex flex-col justify-between transition-transform duration-300 md:translate-x-0 shadow-lg ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div>
          {/* Logo & Brand Header */}
          <div className="p-5 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="bg-slate-900 dark:bg-black border border-slate-200 dark:border-white/10 rounded-xl p-1.5 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/logo.jpg" alt="ZARQAAN" className="h-8 w-auto object-contain rounded" />
              </div>
              <Link href="/admin/activities" className="block select-none">
                <span className="font-serif tracking-[0.2em] text-base font-extrabold text-slate-900 dark:text-white block">
                  ZARQAAN
                </span>
                <span className="text-[9px] tracking-[0.25em] text-blue-600 dark:text-blue-400 font-sans uppercase font-bold">
                  Admin Panel
                </span>
              </Link>
            </div>
            <button
              onClick={() => setMobileOpen(false)}
              className="md:hidden text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav Items */}
          <nav className="p-4 space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.match && pathname.startsWith(item.match)) ||
                (item.subHref && pathname.startsWith(item.subHref));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`btn-3d flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? "btn-glass-primary btn-3d-shine text-white font-bold shadow-md shadow-blue-600/30"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile & Actions */}
        <div className="p-4 border-t border-slate-200/80 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="btn-3d w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-800 hover:text-blue-600 glass-panel border border-slate-200/90 transition shadow-sm"
          >
            <span>ওয়েবসাইটে যান</span>
            <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
          </Link>

          <button
            onClick={handleLogout}
            className="btn-3d w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>লগআউট করুন</span>
          </button>
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
        />
      )}
    </>
  );
}
