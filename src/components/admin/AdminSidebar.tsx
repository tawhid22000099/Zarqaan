"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, Layers, Package, Users, Settings, LogOut, Menu, X, ExternalLink } from "lucide-react";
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
    { label: "My Users", href: "/admin/users", icon: Users, match: "/admin/users" },
    { label: "Settings", href: "/admin/settings", icon: Settings, match: "/admin/settings" },
  ];

  const handleLogout = async () => {
    await fetch("/api/auth/admin/logout", { method: "POST" });
    router.push("/admin/login");
  };

  return (
    <>
      {/* Mobile Top Header for Admin */}
      <div className="md:hidden sticky top-0 z-40 bg-[#0A0A0A] border-b border-[#292929] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-1.5 rounded-lg bg-[#181818] border border-[#292929] text-white"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="font-serif tracking-[0.2em] font-extrabold text-white text-base">
            ZARQAAN ADMIN
          </span>
        </div>
        <Link
          href="/"
          target="_blank"
          className="text-xs text-[#A1A1AA] hover:text-white flex items-center gap-1 bg-[#181818] px-2.5 py-1 rounded-lg border border-[#292929]"
        >
          <span>স্টোর ভিজিট</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      {/* Desktop Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0A0A0A] border-r border-[#292929] flex flex-col justify-between transition-transform duration-300 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div>
          {/* Logo & Brand Header */}
          <div className="p-6 border-b border-[#181818] flex items-center justify-between">
            <div>
              <Link href="/admin/activities" className="block select-none">
                <span className="font-serif tracking-[0.25em] text-xl font-extrabold text-white block">
                  ZARQAAN
                </span>
                <span className="text-[9px] tracking-[0.3em] text-emerald-400 font-sans uppercase font-bold">
                  Admin Panel
                </span>
              </Link>
            </div>
            <button
              onClick={() => setMobileOpen(false)}
              className="md:hidden text-[#A1A1AA] hover:text-white"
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
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? "bg-white text-black shadow-md font-bold"
                      : "text-[#A1A1AA] hover:text-white hover:bg-[#181818]"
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
        <div className="p-4 border-t border-[#181818] space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-[#A1A1AA] hover:text-white bg-[#111111] border border-[#292929] hover:border-[#3f3f46] transition"
          >
            <span>ওয়েবসাইটে যান</span>
            <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 transition"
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
