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
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-lg border-t border-[#292929] px-4 py-2">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-3 relative transition ${
                item.active ? "text-emerald-400 font-semibold" : "text-[#A1A1AA] hover:text-white"
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-emerald-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-black">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
