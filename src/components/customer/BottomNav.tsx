"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Grid, ShoppingBag, User } from "lucide-react";
import { useState, useEffect } from "react";

export default function BottomNav() {
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;

    const updateCartCount = () => {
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

    updateCartCount();
    window.addEventListener("cartUpdated", updateCartCount);
    return () => window.removeEventListener("cartUpdated", updateCartCount);
  }, [pathname]);

  // Hide on admin routes
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const navItems = [
    { label: "হোম", href: "/", icon: Home, active: pathname === "/" },
    { label: "গ্রুপ", href: "/groups", icon: Grid, active: pathname?.startsWith("/groups") },
    { label: "ব্যাগ", href: "/cart", icon: ShoppingBag, active: pathname === "/cart", badge: cartCount },
    { label: "প্রোফাইল", href: "/account", icon: User, active: pathname?.startsWith("/account") || pathname === "/login" },
  ];

  return (
    <nav className="md:hidden fixed bottom-3 left-4 right-4 z-40 glass-panel border border-slate-200/90 rounded-full px-3 py-2 shadow-[0_16px_40px_rgba(0,0,0,0.08)] bg-white/95 backdrop-blur-xl transition-all duration-300">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-3 relative transition-colors duration-150 ${
                item.active
                  ? "text-blue-600 font-extrabold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-transform duration-200 ${
                    item.active ? "scale-110 drop-shadow-[0_0_8px_rgba(0,102,255,0.4)]" : ""
                  }`}
                />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 bg-blue-600 text-white text-[9px] font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white shadow-md">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight font-medium">{item.label}</span>
              {item.active && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-0.5 shadow-sm" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
