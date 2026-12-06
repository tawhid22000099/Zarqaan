"use client";

import { useState } from "react";
import ProductCard, { ProductCardProps } from "@/components/customer/ProductCard";

interface PopularProductsProps {
  products: ProductCardProps[];
  categories?: string[];
}

export default function PopularProductsSection({
  products,
  categories = ["All", "T-Shirts", "Hoodies", "Caps", "Accessories"],
}: PopularProductsProps) {
  const [activeTab, setActiveTab] = useState("All");

  const filteredProducts = products.filter((p) => {
    if (activeTab === "All") return true;
    const groupName = p.group?.name?.toLowerCase() || "";
    const productName = p.name.toLowerCase();
    const target = activeTab.toLowerCase();

    // Direct match with product group
    if (groupName === target || groupName.includes(target) || target.includes(groupName)) {
      return true;
    }

    // Keyword match
    if (target.includes("t-shirt") || target.includes("tshirt") || target.includes("টি-শার্ট") || target.includes("টিশার্ট")) {
      return groupName.includes("shirt") || productName.includes("t-shirt") || productName.includes("tshirt") || productName.includes("shirt");
    }
    if (target.includes("hoodie") || target.includes("হুডি")) {
      return groupName.includes("hoodie") || productName.includes("hoodie") || productName.includes("jacket");
    }
    if (target.includes("cap") || target.includes("ক্যাপ")) {
      return groupName.includes("cap") || productName.includes("cap") || productName.includes("hat");
    }
    if (target.includes("accessories") || target.includes("backpack") || target.includes("ব্যাগ")) {
      return groupName.includes("access") || groupName.includes("pack") || productName.includes("backpack") || productName.includes("bag");
    }
    return productName.includes(target);
  });

  return (
    <div className="space-y-6">
      {/* Header & Filter Tabs Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight text-3d-title">
            Featured Products
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Top rated and most loved by our customers.
          </p>
        </div>

        {/* Filter Pill Tabs matching Mockup with 3D Glass Surface */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 glass-panel rounded-full self-start md:self-auto border border-slate-200/80 shadow-sm">
          {categories.map((cat) => {
            const isActive = activeTab === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveTab(cat)}
                className={`btn-3d px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/35 font-bold btn-3d-shine"
                    : "text-slate-700 hover:text-blue-600 hover:bg-white/90"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Cards Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {filteredProducts.slice(0, 12).map((p) => (
            <ProductCard key={p.id} {...p} />
          ))}
        </div>
      ) : (
        <div className="py-12 text-center text-slate-500 text-xs bg-slate-50 rounded-2xl border border-slate-200">
          এই ক্যাটাগরিতে বর্তমানে কোনো পণ্য নেই।
        </div>
      )}
    </div>
  );
}
