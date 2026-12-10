import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import ProductCard from "@/components/customer/ProductCard";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getSiteUrl } from "@/lib/seo";

export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const siteUrl = getSiteUrl();

  try {
    const group = await prisma.productGroup.findUnique({
      where: { slug },
      select: { name: true, description: true, coverImage: true },
    });

    if (!group) {
      return { title: "Collection Not Found" };
    }

    const desc =
      group.description?.trim() ||
      `ZARQAAN-এর প্রিমিয়াম ${group.name} কালেকশন দেখুন এবং অনলাইনে অর্ডার করুন।`;
    const cover = group.coverImage || "/images/logo.jpg";
    const imageUrl = cover.startsWith("http")
      ? cover
      : `${siteUrl}${cover.startsWith("/") ? "" : "/"}${cover}`;

    return {
      title: `${group.name} Collection`,
      description: desc,
      alternates: {
        canonical: `${siteUrl}/groups/${slug}`,
      },
      openGraph: {
        title: `${group.name} | ZARQAAN`,
        description: desc,
        url: `${siteUrl}/groups/${slug}`,
        images: [{ url: imageUrl, alt: group.name }],
      },
      twitter: {
        card: "summary_large_image",
        title: `${group.name} | ZARQAAN`,
        description: desc,
        images: [imageUrl],
      },
    };
  } catch {
    return { title: "Collection | ZARQAAN" };
  }
}

export default async function SingleGroupPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const group = await prisma.productGroup.findUnique({
    where: { slug },
  });

  if (!group) {
    notFound();
  }

  const products = await prisma.product.findMany({
    where: { groupId: group.id, isAvailable: true },
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }] },
      variants: { where: { isAvailable: true } },
      reviews: { where: { isApproved: true, isHidden: false }, select: { rating: true } },
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-blue-600 transition">হোম</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/groups" className="hover:text-blue-600 transition">গ্রুপ</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-900 font-semibold">{group.name}</span>
      </nav>

      {/* Group Header Banner */}
      <div className="dark-banner-preserve relative rounded-2xl overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-white/10 p-5 sm:p-10 shadow-xl">
        <div className="max-w-2xl space-y-2.5 sm:space-y-3">
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">
            {products.length} টি আইটেম পাওয়া গেছে
          </span>
          <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white">
            {group.name}
          </h1>
          {group.description && (
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {group.description}
            </p>
          )}
        </div>
      </div>

      {/* Products Grid */}
      {products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {products.map((p) => {
            const totalRatings = p.reviews.reduce((acc, r) => acc + r.rating, 0);
            const avgRating = p.reviews.length > 0 ? Number((totalRatings / p.reviews.length).toFixed(1)) : 0;
            const sizes = Array.from(new Set(p.variants.map((v) => v.size).filter(Boolean)));
            const colors = Array.from(new Set(p.variants.map((v) => v.color).filter(Boolean)));

            return (
              <ProductCard
                key={p.id}
                id={p.id}
                name={p.name}
                slug={p.slug}
                description={p.description}
                regularPrice={p.regularPrice}
                offerPrice={p.offerPrice}
                availableStock={p.availableStock}
                isAvailable={p.isAvailable}
                images={p.images}
                sizes={sizes}
                colors={colors}
                avgRating={avgRating}
                reviewCount={p.reviews.length}
                slideshowInterval={p.slideshowInterval}
                variants={p.variants.map((v) => ({
                  id: v.id,
                  size: v.size,
                  color: v.color,
                  stockQuantity: v.stockQuantity,
                  isAvailable: v.isAvailable,
                }))}
              />
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-[#111111] rounded-2xl border border-[#292929] space-y-3">
          <p className="text-white font-medium text-sm">এই গ্রুপে বর্তমানে কোনো পণ্য সক্রিয় নেই।</p>
          <Link
            href="/products"
            className="inline-block text-xs text-emerald-400 hover:underline"
          >
            অন্যান্য সকল পোশাক দেখুন →
          </Link>
        </div>
      )}
    </div>
  );
}
