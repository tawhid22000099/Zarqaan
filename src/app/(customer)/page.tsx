import prisma from "@/lib/prisma";
import ProductCard from "@/components/customer/ProductCard";
import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Star } from "lucide-react";

export const revalidate = 0; // Always serve fresh data

export default async function HomePage() {
  // 1. Fetch active groups
  const groups = await prisma.productGroup.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
    include: {
      _count: { select: { products: { where: { isAvailable: true } } } },
    },
  });

  // 2. Fetch featured products
  const featuredProducts = await prisma.product.findMany({
    where: { isAvailable: true, isFeatured: true },
    take: 8,
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }] },
      variants: { where: { isAvailable: true } },
      reviews: { where: { isApproved: true, isHidden: false }, select: { rating: true } },
    },
  });

  // 3. Fetch all active products
  const allProducts = await prisma.product.findMany({
    where: { isAvailable: true },
    take: 12,
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }] },
      variants: { where: { isAvailable: true } },
      reviews: { where: { isApproved: true, isHidden: false }, select: { rating: true } },
    },
  });

  // 4. Fetch standalone products (groupId === null) per Section 10.1
  const standaloneProducts = await prisma.product.findMany({
    where: { isAvailable: true, groupId: null },
    take: 6,
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }] },
      variants: { where: { isAvailable: true } },
      reviews: { where: { isApproved: true, isHidden: false }, select: { rating: true } },
    },
  });

  // 5. Fetch verified real customer reviews per Section 10.1 & 11.1
  const customerReviews = await prisma.customerReview.findMany({
    where: { isApproved: true, isHidden: false },
    take: 6,
    orderBy: { createdAt: "desc" },
    include: {
      customer: { select: { fullName: true, phone: true } },
      product: { select: { name: true, slug: true } },
    },
  });

  // Helper to transform product data for card
  const mapProduct = (p: typeof allProducts[0]) => {
    const totalRatings = p.reviews.reduce((acc, r) => acc + r.rating, 0);
    const avgRating = p.reviews.length > 0 ? Number((totalRatings / p.reviews.length).toFixed(1)) : 0;
    const sizes = Array.from(new Set(p.variants.map((v) => v.size).filter(Boolean)));
    const colors = Array.from(new Set(p.variants.map((v) => v.color).filter(Boolean)));

    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      regularPrice: p.regularPrice,
      offerPrice: p.offerPrice,
      availableStock: p.availableStock,
      isAvailable: p.isAvailable,
      images: p.images,
      sizes,
      colors,
      avgRating,
      reviewCount: p.reviews.length,
      variants: p.variants.map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        stockQuantity: v.stockQuantity,
        isAvailable: v.isAvailable,
      })),
    };
  };

  return (
    <div className="space-y-14 sm:space-y-20 pb-16">
      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0A0A0A] via-[#000000] to-[#000000] border-b border-[#181818]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111111] border border-[#292929] text-xs text-[#A1A1AA]">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>২০২৬ সালের নতুন পাঞ্জাবি ও শার্ট কালেকশন</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-extrabold tracking-tight text-white leading-[1.15]">
                অভিজাত পরিধানের নিখুঁত নান্দনিকতা
              </h1>

              <p className="text-sm sm:text-base text-[#A1A1AA] max-w-xl mx-auto lg:mx-0 leading-relaxed font-sans">
                ZARQAAN নিয়ে এসেছে শতভাগ খাঁটি ফেব্রিক, দৃষ্টিনন্দন হ্যান্ড এমব্রয়ডারি এবং আধুনিক ফিটিংসের এক্সক্লুসিভ ফ্যাশন সম্ভার। দেশজুড়ে নির্ভরযোগ্য ক্যাশ অন ডেলিভারি।
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  href="/products"
                  className="px-6 py-3 rounded-full bg-white text-black font-semibold text-xs sm:text-sm hover:bg-[#E4E4E7] transition shadow-lg flex items-center gap-2"
                >
                  <span>সকল কালেকশন দেখুন</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/groups"
                  className="px-6 py-3 rounded-full bg-[#111111] text-white border border-[#292929] hover:border-[#3f3f46] font-medium text-xs sm:text-sm transition"
                >
                  গ্রুপ অনুযায়ী ব্রাউজ করুন
                </Link>
              </div>
            </div>

            {/* Hero Visual Collage */}
            <div className="relative">
              <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-[#292929] shadow-2xl bg-[#111111]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=800&auto=format&fit=crop"
                    alt="Zarqaan Luxury Panjabi"
                    className="w-full h-full object-cover object-top hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-[#292929] shadow-2xl bg-[#111111] mt-8">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800&auto=format&fit=crop"
                    alt="Zarqaan Executive Shirt"
                    className="w-full h-full object-cover object-top hover:scale-105 transition duration-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Product Groups Grid Navigation */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              কালেকশন গ্রুপ
            </span>
            <h2 className="text-xl sm:text-3xl font-serif font-bold text-white mt-1">
              পছন্দের ক্যাটেগরি বেছে নিন
            </h2>
          </div>
          <Link
            href="/groups"
            className="text-xs sm:text-sm font-medium text-[#A1A1AA] hover:text-white flex items-center gap-1 transition"
          >
            <span>সকল গ্রুপ</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((g) => (
            <Link
              key={g.id}
              href={`/groups/${g.slug}`}
              className="group relative aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden border border-[#292929] hover:border-[#3f3f46] transition duration-300 bg-[#111111]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={g.coverImage || "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=800&auto=format&fit=crop"}
                alt={g.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-60 group-hover:opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-5 sm:p-6 flex flex-col justify-end">
                <span className="text-[11px] text-emerald-400 font-medium">
                  {g._count.products} টি পোশাক উপলব্ধ
                </span>
                <h3 className="text-lg sm:text-xl font-serif font-bold text-white group-hover:text-emerald-300 transition mt-1">
                  {g.name}
                </h3>
                <p className="text-xs text-[#A1A1AA] line-clamp-1 mt-1 font-sans">
                  {g.description || "এক্সক্লুসিভ ডিজাইন ও প্রিমিয়াম ফেব্রিক"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Products Section */}
      {featuredProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                নির্বাচিত পোশাক
              </span>
              <h2 className="text-xl sm:text-3xl font-serif font-bold text-white mt-1">
                ফিচার্ড কালেকশন
              </h2>
            </div>
            <Link
              href="/products?featured=true"
              className="text-xs sm:text-sm font-medium text-[#A1A1AA] hover:text-white flex items-center gap-1 transition"
            >
              <span>আরও দেখুন</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} {...mapProduct(p)} />
            ))}
          </div>
        </section>
      )}

      {/* 4. All Products Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              সকল কালেকশন
            </span>
            <h2 className="text-xl sm:text-3xl font-serif font-bold text-white mt-1">
              প্রিমিয়াম পোশাক সম্ভার
            </h2>
          </div>
          <Link
            href="/products"
            className="text-xs sm:text-sm font-medium text-[#A1A1AA] hover:text-white flex items-center gap-1 transition"
          >
            <span>সবগুলো দেখুন</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {allProducts.map((p) => (
            <ProductCard key={p.id} {...mapProduct(p)} />
          ))}
        </div>
      </section>

      {/* 5. Standalone Products Section (Section 6.2 & 10.1: Standalone Products) */}
      {standaloneProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border-t border-[#181818] pt-12">
            <div className="flex items-end justify-between mb-8">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                  গ্রুপ বহির্ভূত স্পেশাল
                </span>
                <h2 className="text-xl sm:text-3xl font-serif font-bold text-white mt-1">
                  স্ট্যান্ডঅ্যালোন অ্যাক্সেসরিজ ও পণ্য
                </h2>
              </div>
              <Link
                href="/products?group=standalone"
                className="text-xs sm:text-sm font-medium text-[#A1A1AA] hover:text-white flex items-center gap-1 transition"
              >
                <span>আরও দেখুন</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {standaloneProducts.map((p) => (
                <ProductCard key={p.id} {...mapProduct(p)} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Real Customer Reviews Section (Section 10.1: প্রকৃত Customer Review) */}
      {customerReviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border-t border-[#181818] pt-12">
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                প্রকৃত গ্রাহকের অভিজ্ঞতা
              </span>
              <h2 className="text-xl sm:text-3xl font-serif font-bold text-white mt-1">
                গ্রাহক সন্তুষ্টি ও রিভিউ
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {customerReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-[#111111] border border-[#292929] p-6 rounded-2xl space-y-4 shadow-lg flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < rev.rating
                                ? "text-amber-400 fill-amber-400"
                                : "text-[#292929]"
                            }`}
                          />
                        ))}
                      </div>
                      {rev.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-full font-medium">
                          <ShieldCheck className="w-3 h-3" /> ভেরিফায়েড ক্রেতা
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#E4E4E7] leading-relaxed italic">
                      &quot;{rev.comment}&quot;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#181818] flex items-center justify-between text-xs">
                    <span className="text-white font-medium">
                      {rev.customer?.fullName || `কাস্টমার ***${rev.customer?.phone?.slice(-4)}`}
                    </span>
                    <span className="text-[11px] text-[#71717A] truncate max-w-[120px]">
                      {rev.product?.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
