import prisma from "@/lib/prisma";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import Tilt3D from "@/components/effects/Tilt3D";

export const revalidate = 0;

export default async function GroupsPage() {
  const groups = await prisma.productGroup.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
    include: {
      _count: { select: { products: { where: { isAvailable: true } } } },
    },
  });

  const totalProducts = await prisma.product.count({ where: { isAvailable: true } });
  const standaloneCount = await prisma.product.count({ where: { isAvailable: true, groupId: null } });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>কালেকশন ক্যাটেগরি</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight">
          ZARQAAN এর সকল গ্রুপ ও কালেকশন
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-xl">
          আপনার পছন্দ অনুযায়ী নির্দিষ্ট ক্যাটেগরি অথবা সকল পোশাক একনজরে দেখুন।
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {/* All Products Tile */}
        <Tilt3D maxTilt={8} scale={1.02} glare={true} className="h-full">
          <Link
            href="/products"
            className="dark-banner-preserve group relative block aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden border-2 border-emerald-500/40 hover:border-emerald-500 transition duration-300 bg-slate-900 shadow-lg"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent p-6 flex flex-col justify-end">
              <span className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">
                {totalProducts} টি আইটেম
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-white group-hover:text-emerald-300 transition mt-1">
                সকল পোশাক ও পণ্য (All)
              </h3>
              <p className="text-xs text-[#A1A1AA] mt-1">
                পাঞ্জাবি, শার্ট এবং সকল প্রিমিয়াম আইটেমের পূর্ণাঙ্গ তালিকা
              </p>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-white font-medium">
                <span>ব্রাউজ করুন</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>
        </Tilt3D>

        {/* Dynamic Groups */}
        {groups.map((g) => (
          <Tilt3D key={g.id} maxTilt={8} scale={1.02} glare={true} className="h-full">
            <Link
              href={`/groups/${g.slug}`}
              className="dark-banner-preserve group relative block aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden border border-slate-700 hover:border-blue-500 transition duration-300 bg-slate-900 shadow-lg"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={g.coverImage || "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=800&auto=format&fit=crop"}
                alt={g.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-60 group-hover:opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent p-6 flex flex-col justify-end">
                <span className="text-xs text-emerald-400 font-medium">
                  {g._count.products} টি পণ্য
                </span>
                <h3 className="text-xl font-serif font-bold text-white group-hover:text-emerald-300 transition mt-1">
                  {g.name}
                </h3>
                <p className="text-xs text-[#A1A1AA] line-clamp-2 mt-1">
                  {g.description || "এক্সক্লুসিভ কোয়ালিটি ও মার্জিত আউটলুক"}
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-white font-medium">
                  <span>কালেকশন দেখুন</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          </Tilt3D>
        ))}

        {/* Standalone Products Tile if any */}
        {standaloneCount > 0 && (
          <Tilt3D maxTilt={8} scale={1.02} glare={true} className="h-full">
            <Link
              href="/products?group=standalone"
              className="dark-banner-preserve group relative block aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden border border-slate-700 hover:border-blue-500 transition duration-300 bg-slate-900 shadow-lg"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent p-6 flex flex-col justify-end">
                <span className="text-xs text-emerald-400 font-medium">
                  {standaloneCount} টি পণ্য
                </span>
                <h3 className="text-xl font-serif font-bold text-white group-hover:text-emerald-300 transition mt-1">
                  স্ট্যান্ডঅ্যালোন অ্যাক্সেসরিজ
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  লেদার বেল্ট এবং গ্রুপ বহির্ভূত বিশেষ অনুষঙ্গ
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-white font-medium">
                  <span>দেখুন</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          </Tilt3D>
        )}
      </div>
    </div>
  );
}
