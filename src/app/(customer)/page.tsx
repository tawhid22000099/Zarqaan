import prisma from "@/lib/prisma";
import ProductCard, { ProductCardProps } from "@/components/customer/ProductCard";
import CompactProductCard from "@/components/customer/CompactProductCard";
import HeroProduct3D from "@/components/customer/HeroProduct3D";
import GroupTrainMarquee from "@/components/customer/GroupTrainMarquee";
import GroupShowcaseBanner from "@/components/customer/GroupShowcaseBanner";
import CategoryTrainTicker from "@/components/customer/CategoryTrainTicker";
import Tilt3D from "@/components/effects/Tilt3D";
import ScrollReveal3D from "@/components/effects/ScrollReveal3D";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Star,
  Truck,
  Headphones,
  Check,
  Sparkles,
  ChevronRight,
  Flame,
  Mail,
} from "lucide-react";

export const revalidate = 0; // Always serve fresh data

export default async function HomePage() {
  // 1. Fetch store settings
  const storeSettings = await prisma.storeSettings.findUnique({
    where: { id: "default" },
  });

  // Parse custom homepage configuration if available
  let homepageConfig: {
    hero?: {
      badge?: string;
      headline?: string;
      subtitle?: string;
      ctaText?: string;
      ctaLink?: string;
      trendingTitle?: string;
      trendingPrice?: number;
      trendingRegularPrice?: number;
      trendingLink?: string;
      heroImageUrl?: string;
    };
    sectionsVisibility?: {
      hero?: boolean;
      categories?: boolean;
      popularProducts?: boolean;
      bestsellers?: boolean;
      promotionalBanners?: boolean;
      reviews?: boolean;
      newsletter?: boolean;
    };
    promotionalBanners?: {
      banner1?: {
        badge?: string;
        title?: string;
        subtitle?: string;
        ctaText?: string;
        ctaLink?: string;
        imageUrl?: string;
      };
      banner2?: {
        badge?: string;
        title?: string;
        subtitle?: string;
        ctaText?: string;
        ctaLink?: string;
        features?: string[];
        imageUrl?: string;
      };
    };
  } = {};

  if (storeSettings?.homepageConfig) {
    try {
      homepageConfig = JSON.parse(storeSettings.homepageConfig);
    } catch {
      homepageConfig = {};
    }
  }

  const sectionsVis = homepageConfig.sectionsVisibility || {
    hero: true,
    categories: true,
    popularProducts: true,
    bestsellers: true,
    promotionalBanners: true,
    reviews: true,
    newsletter: true,
  };

  // 2. Fetch active groups with available products for dedicated banners and train carousels
  const groupsWithProducts = await prisma.productGroup.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
    include: {
      products: {
        where: { isAvailable: true },
        orderBy: { createdAt: "desc" },
        include: {
          group: { select: { name: true, slug: true } },
          images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }] },
          variants: { where: { isAvailable: true } },
          reviews: { where: { isApproved: true, isHidden: false }, select: { rating: true } },
        },
      },
      _count: { select: { products: { where: { isAvailable: true } } } },
    },
  });

  const groups = groupsWithProducts;

  // Mockup category defaults to merge if DB has fewer or standard categories
  const defaultMockCategories = [
    {
      name: "T-Shirts",
      subtitle: "Wear Your Style",
      slug: "t-shirts",
      image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Hoodies",
      subtitle: "Stay Warm & Stylish",
      slug: "hoodies",
      image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Caps",
      subtitle: "Top Off Your Look",
      slug: "caps",
      image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Backpacks",
      subtitle: "Carry Your World",
      slug: "backpacks",
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Accessories",
      subtitle: "Complete Your Style",
      slug: "accessories",
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Men's Fashion",
      subtitle: "Modern & Classic",
      slug: "mens-fashion",
      image: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Women's Fashion",
      subtitle: "Elegant & Trendy",
      slug: "womens-fashion",
      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop",
    },
  ];

  // 3. Fetch all active products
  const allProducts = await prisma.product.findMany({
    where: { isAvailable: true },
    take: 24,
    orderBy: { createdAt: "desc" },
    include: {
      group: { select: { name: true, slug: true } },
      images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }] },
      variants: { where: { isAvailable: true } },
      reviews: { where: { isApproved: true, isHidden: false }, select: { rating: true } },
    },
  });

  // 4. Parse Best Selling & Top Reviews Configuration
  const bsConfig = (homepageConfig as any)?.bestSellingAndReviews || {
    bestSellingMode: "auto",
    manualBestSellingIds: [],
    topRatedMode: "auto",
    manualTopRatedIds: [],
  };

  // 4a. Compute Top 5 Best Selling Products (Automatic by sales or manual)
  let displayTop5BestSelling: typeof allProducts = [];
  if (
    bsConfig.bestSellingMode === "manual" &&
    Array.isArray(bsConfig.manualBestSellingIds) &&
    bsConfig.manualBestSellingIds.length > 0
  ) {
    const manualIds = bsConfig.manualBestSellingIds.slice(0, 5);
    const fetched = await prisma.product.findMany({
      where: { id: { in: manualIds }, isAvailable: true },
      include: {
        group: { select: { name: true, slug: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }] },
        variants: { where: { isAvailable: true } },
        reviews: { where: { isApproved: true, isHidden: false }, select: { rating: true } },
      },
    });
    displayTop5BestSelling = (manualIds
      .map((id: string) => fetched.find((item: any) => item.id === id))
      .filter(Boolean) as any) as typeof allProducts;
  } else {
    // Automatic by sales volume from OrderItems
    const salesGrouped = await prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
      where: {
        productId: { not: null },
        order: { status: { notIn: ["REJECTED", "CANCELED"] } },
      },
      orderBy: { _sum: { quantity: "desc" } },
      take: 10,
    });
    const salesMap = new Map<string, number>();
    salesGrouped.forEach((s) => {
      if (s.productId && s._sum.quantity) salesMap.set(s.productId, s._sum.quantity);
    });

    const ranked = [...allProducts]
      .map((p) => {
        const totalRatings = p.reviews.reduce((acc, r) => acc + r.rating, 0);
        const computedAvg = p.reviews.length > 0 ? Number((totalRatings / p.reviews.length).toFixed(1)) : 0;
        return {
          ...p,
          avgRating: computedAvg,
          salesCount: salesMap.get(p.id) || (p.isBestseller ? 18 : 0),
        };
      })
      .sort((a, b) => {
        if (b.salesCount !== a.salesCount) return b.salesCount - a.salesCount;
        if (a.isBestseller && !b.isBestseller) return -1;
        if (!a.isBestseller && b.isBestseller) return 1;
        return 0;
      });
    displayTop5BestSelling = ranked.slice(0, 5);
  }

  // 4b. Compute Top 5 Highest Rated Products (Automatic by rating score or manual)
  let displayTop5Rated: typeof allProducts = [];
  if (
    bsConfig.topRatedMode === "manual" &&
    Array.isArray(bsConfig.manualTopRatedIds) &&
    bsConfig.manualTopRatedIds.length > 0
  ) {
    const manualIds = bsConfig.manualTopRatedIds.slice(0, 5);
    const fetched = await prisma.product.findMany({
      where: { id: { in: manualIds }, isAvailable: true },
      include: {
        group: { select: { name: true, slug: true } },
        images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }] },
        variants: { where: { isAvailable: true } },
        reviews: { where: { isApproved: true, isHidden: false }, select: { rating: true } },
      },
    });
    displayTop5Rated = (manualIds
      .map((id: string) => fetched.find((item: any) => item.id === id))
      .filter(Boolean) as any) as typeof allProducts;
  } else {
    // Automatic by rating score descending, then review count descending
    const rankedRating = [...allProducts]
      .map((p) => {
        const totalRatings = p.reviews.reduce((acc, r) => acc + r.rating, 0);
        const avg = p.reviews.length > 0 ? totalRatings / p.reviews.length : (p.isBestseller ? 4.9 : 4.8);
        return {
          ...p,
          avgRating: Number(avg.toFixed(1)),
          reviewCount: p.reviews.length,
        };
      })
      .sort((a, b) => {
        if (b.avgRating !== a.avgRating) return b.avgRating - a.avgRating;
        if (b.reviewCount !== a.reviewCount) return b.reviewCount - a.reviewCount;
        return 0;
      });
    displayTop5Rated = rankedRating.slice(0, 5);
  }

  const heroBestseller = displayTop5BestSelling.length > 0 ? displayTop5BestSelling[0] : (allProducts.length > 0 ? allProducts[0] : null);

  // 5. Fetch verified real customer reviews
  const customerReviews = await prisma.customerReview.findMany({
    where: { isApproved: true, isHidden: false },
    take: 3,
    orderBy: { createdAt: "desc" },
    include: {
      customer: { select: { fullName: true, phone: true } },
      product: { select: { name: true, slug: true } },
    },
  });

  // Helper to map products for card
  const mapProduct = (p: (typeof allProducts)[0]): ProductCardProps => {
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
      group: p.group,
      slideshowInterval: p.slideshowInterval,
      variants: p.variants.map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        stockQuantity: v.stockQuantity,
        isAvailable: v.isAvailable,
      })),
    };
  };

  const heroConfig = homepageConfig.hero || {};
  const bannersConfig = homepageConfig.promotionalBanners || {};

  return (
    <div className="space-y-10 sm:space-y-20 pb-12 sm:pb-20">
      {/* ============================================================== */}
      {/* 1. HERO SECTION WITH 3D SHOWCASE PEDESTAL (MATCHING MOCKUP)    */}
      {/* ============================================================== */}
      {sectionsVis.hero !== false && (
        <section className="hero-section-surface relative overflow-hidden transition-colors duration-300">
          {/* Subtle Ambient Radial Lighting */}
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-8 items-center">
              {/* Left Column: Headlines & CTA matching Mockup Panel 1 */}
              <div className="lg:col-span-6 space-y-4 sm:space-y-6 text-center lg:text-left animate-cinematic-stage">
                {/* Pill Badge */}
                <div className="inline-flex items-center gap-2 px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full bg-blue-50/90 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-500/30 text-[11px] sm:text-xs font-bold text-blue-700 dark:text-blue-400 shadow-sm backdrop-blur-md">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>{heroConfig.badge || "Premium Men's Fashion"}</span>
                </div>

                {/* Main Hero Headline with 3D Depth Shading */}
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.12] text-3d-title">
                  {heroConfig.headline ? (
                    <span className="text-slate-900 dark:text-white">{heroConfig.headline}</span>
                  ) : (
                    <>
                      <span className="text-slate-900 dark:text-white block">Modern Style</span>
                      <span className="text-blue-600 dark:text-blue-400 block">For Every You</span>
                    </>
                  )}
                </h1>

                {/* Hero Subtitle */}
                <p className="text-xs sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-sans">
                  {heroConfig.subtitle ||
                    "Discover the perfect blend of comfort, style and confidence with our exclusive luxury collection."}
                </p>

                {/* Dual CTA Buttons (Matching Mockup Panel 1) */}
                <div className="pt-1 sm:pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3.5">
                  <Link
                    href={heroConfig.ctaLink || "/products"}
                    className="btn-glass-primary btn-3d-shine inline-flex items-center gap-2 px-6 py-2.5 sm:px-8 sm:py-3.5 text-white font-bold text-xs sm:text-sm shadow-xl shadow-blue-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <span>{heroConfig.ctaText || "Shop Now"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/products"
                    className="btn-glass-secondary inline-flex items-center gap-2 px-5 py-2.5 sm:px-7 sm:py-3.5 text-slate-800 dark:text-white font-semibold text-xs sm:text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <span>Explore Collection</span>
                  </Link>
                </div>

                {/* 3 Trust Feature Pills Underneath */}
                <div className="pt-4 sm:pt-6 border-t border-slate-200/80 dark:border-white/10 grid grid-cols-3 gap-2 sm:gap-4 text-center lg:text-left">
                  <div className="glass-panel flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2.5 p-2 sm:p-3 rounded-xl sm:rounded-2xl">
                    <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                      <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div>
                      <p className="text-slate-900 dark:text-white text-[11px] sm:text-xs font-bold leading-tight">Fast Delivery</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:block">Get order quickly</p>
                    </div>
                  </div>

                  <div className="glass-panel flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2.5 p-2 sm:p-3 rounded-xl sm:rounded-2xl">
                    <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                      <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div>
                      <p className="text-slate-900 dark:text-white text-[11px] sm:text-xs font-bold leading-tight">Secure Pay</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:block">100% safe &amp; secure</p>
                    </div>
                  </div>

                  <div className="glass-panel flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2.5 p-2 sm:p-3 rounded-xl sm:rounded-2xl">
                    <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                      <Headphones className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div>
                      <p className="text-slate-900 dark:text-white text-[11px] sm:text-xs font-bold leading-tight">24/7 Help</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 hidden sm:block">We&apos;re always here</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: 3D HERO PRODUCT STAGE (INTERACTIVE & BEAUTIFUL) */}
              <div className="lg:col-span-6 flex items-center justify-center">
                <HeroProduct3D
                  bestseller={
                    heroBestseller
                      ? {
                          name: heroBestseller.name,
                          slug: heroBestseller.slug,
                          regularPrice: heroBestseller.regularPrice,
                          offerPrice: heroBestseller.offerPrice,
                        }
                      : null
                  }
                  trendingTitle={heroConfig.trendingTitle}
                  trendingPrice={heroConfig.trendingPrice}
                  trendingRegularPrice={heroConfig.trendingRegularPrice}
                  trendingLink={heroConfig.trendingLink}
                  heroImageUrl={heroConfig.heroImageUrl}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============================================================== */}
      {/* 1.5 CONTINUOUS CATEGORY TRAIN TICKER (SEAMLESS MARQUEE)        */}
      {/* ============================================================== */}
      {groups.length > 0 && (
        <CategoryTrainTicker
          categories={groups.map((g) => ({
            id: g.id,
            name: g.name,
            slug: g.slug,
            coverImage: g.coverImage,
            productCount: g._count.products,
          }))}
        />
      )}

      {/* ============================================================== */}
      {/* 2. SHOP BY CATEGORY SECTION (REAL DATABASE GROUPS)             */}
      {/* ============================================================== */}
      {sectionsVis.categories !== false && groups.length > 0 && (
        <ScrollReveal3D direction="up" distance={24} duration={550}>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6 sm:mb-8">
              <div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Shop by Category
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Find what you need, all in one place.
                </p>
              </div>
              <Link
                href="/groups"
                className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-500 flex items-center gap-1 transition group"
              >
                <span>View All Categories</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Grid of Real Active Groups (Horizontal swipe on mobile to avoid orphan rows, responsive grid on tablet/desktop) */}
            <div className="flex overflow-x-auto gap-3 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:overflow-visible sm:grid sm:grid-cols-4 lg:grid-cols-6 sm:gap-4 no-scrollbar">
              {groups.map((group) => {
                const displayImage = group.coverImage || "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop";

                return (
                  <Tilt3D key={group.id} maxTilt={10} scale={1.03} glare={true} className="w-[136px] shrink-0 sm:w-auto h-full">
                    <Link
                      href={`/groups/${group.slug}`}
                      className="group relative glass-card-3d border border-slate-200/90 dark:border-white/10 hover:border-blue-500/50 rounded-3xl p-3 flex flex-col justify-between h-full transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-blue-500/10"
                    >
                      {/* Category Image */}
                      <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-white/5 mb-3 flex items-center justify-center relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={displayImage}
                          alt={group.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>

                      {/* Title & Product Count */}
                      <div>
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition line-clamp-1">
                          {group.name}
                        </h3>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                          {group._count.products} টি পণ্য
                        </p>
                      </div>

                      {/* Circular Arrow Button */}
                      <div className="mt-2.5 flex justify-end">
                        <span className="w-6 h-6 rounded-full glass-panel border border-slate-200/90 dark:border-white/10 text-slate-600 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 flex items-center justify-center transition-all">
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </Link>
                  </Tilt3D>
                );
              })}
            </div>
          </section>
        </ScrollReveal3D>
      )}

      {/* ============================================================== */}
      {/* 2.5 DEDICATED GROUP SHOWCASE BANNERS & ALTERNATING TRAIN TRACKS */}
      {/* ============================================================== */}
      {groupsWithProducts.map((group, gIndex) => {
        if (!group.products || group.products.length === 0) return null;
        const direction = gIndex % 2 === 0 ? "rtl" : "ltr";

        return (
          <ScrollReveal3D key={group.id} direction="up" distance={24} duration={550}>
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              {/* Dedicated High-Converting Group Showcase Banner */}
              <GroupShowcaseBanner
                name={group.name}
                slug={group.slug}
                description={group.description}
                coverImage={group.coverImage}
                productCount={group._count.products}
                index={gIndex}
              />

              {/* Horizontal Looping Train Marquee with Hover Pause for this Group */}
              <GroupTrainMarquee
                products={group.products.map(mapProduct)}
                direction={direction}
                groupName={group.name}
              />
            </section>
          </ScrollReveal3D>
        );
      })}

      {/* ============================================================== */}
      {/* 3. TOP 5 BEST SELLING PRODUCTS (AUTOMATIC & ADMIN MANAGED)     */}
      {/* ============================================================== */}
      {displayTop5BestSelling.length > 0 && (
        <ScrollReveal3D direction="up" distance={24} duration={550}>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="border-t border-slate-200/90 dark:border-white/10 pt-8 sm:pt-12 space-y-5 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 flex items-center gap-1.5 mb-1.5">
                    <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
                    শীর্ষ বিক্রিত কালেকশন • Best Sellers
                  </span>
                  <h2 className="text-base sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    সর্বাধিক বিক্রিত পণ্য (Top 5 Best Selling)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    গ্রাহকদের সর্বাধিক পছন্দের ও বেশি অর্ডার হওয়া সেরা ৫টি পণ্য (ক্রম ১ থেকে ৫)।
                  </p>
                </div>
                <Link
                  href="/products?bestseller=true"
                  className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-500 flex items-center gap-1 transition self-start sm:self-auto"
                >
                  <span>সবগুলো পণ্য দেখুন</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Mobile: smooth swipeable row (2+ peeking) avoiding orphan #5 card; Desktop: 5-column 1-row grid */}
              <div className="flex overflow-x-auto gap-3 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:overflow-visible sm:grid sm:grid-cols-3 lg:grid-cols-5 sm:gap-4 no-scrollbar">
                {displayTop5BestSelling.map((p: any, idx: number) => (
                  <div key={p.id} className="w-[158px] shrink-0 sm:w-auto">
                    <CompactProductCard
                      id={p.id}
                      name={p.name}
                      slug={p.slug}
                      regularPrice={p.regularPrice}
                      offerPrice={p.offerPrice}
                      images={p.images}
                      isAvailable={p.isAvailable}
                      availableStock={p.availableStock}
                      avgRating={p.avgRating}
                      reviewCount={p.reviews?.length || p.reviewCount || 0}
                      groupName={p.group?.name}
                      rank={idx + 1}
                      salesCount={p.salesCount}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        </ScrollReveal3D>
      )}

      {/* ============================================================== */}
      {/* 4. TOP 5 HIGHEST RATED PRODUCTS (AUTOMATIC & ADMIN MANAGED)    */}
      {/* ============================================================== */}
      {displayTop5Rated.length > 0 && (
        <ScrollReveal3D direction="up" distance={24} duration={550}>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="border-t border-slate-200/90 dark:border-white/10 pt-8 sm:pt-12 space-y-5 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5 mb-1.5">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    গ্রাহক সন্তুষ্টি ও রিভিউ • Top Customer Rating
                  </span>
                  <h2 className="text-base sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    সর্বোচ্চ রেটিংপ্রাপ্ত পণ্য (Top 5 Highest Rated)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    গ্রাহকদের সেরা মূল্যায়ন ও ফাইভ-স্টার রিভিউ পাওয়া শীর্ষ ৫টি পণ্য (সিরিয়াল অনুযায়ী)।
                  </p>
                </div>
                <Link
                  href="/products"
                  className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-500 flex items-center gap-1 transition self-start sm:self-auto"
                >
                  <span>সবগুলো কালেকশন</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Mobile: smooth swipeable row (2+ peeking); Desktop: 5-Column Compact Grid */}
              <div className="flex overflow-x-auto gap-3 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:overflow-visible sm:grid sm:grid-cols-3 lg:grid-cols-5 sm:gap-4 no-scrollbar">
                {displayTop5Rated.map((p: any, idx: number) => (
                  <div key={p.id} className="w-[158px] shrink-0 sm:w-auto">
                    <CompactProductCard
                      id={p.id}
                      name={p.name}
                      slug={p.slug}
                      regularPrice={p.regularPrice}
                      offerPrice={p.offerPrice}
                      images={p.images}
                      isAvailable={p.isAvailable}
                      availableStock={p.availableStock}
                      avgRating={p.avgRating || 5.0}
                      reviewCount={p.reviews?.length || p.reviewCount || 0}
                      groupName={p.group?.name}
                      rank={idx + 1}
                      badgeText={idx === 0 ? "★ টপ রেটেড" : undefined}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        </ScrollReveal3D>
      )}

      {/* ============================================================== */}
      {/* 5. PROMOTIONAL BANNERS DUAL ROW (MATCHING MOCKUP)               */}
      {/* ============================================================== */}
      {sectionsVis.promotionalBanners !== false && (
        <ScrollReveal3D direction="up" distance={24} duration={550}>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Banner 1: Men's Fashion New Collection */}
              <Tilt3D maxTilt={6} scale={1.015} glare={true} className="h-full">
                <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-r from-sky-50 via-blue-50/60 to-white border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between h-full sm:min-h-[260px] group shadow-md text-slate-900">
                  {/* Text block */}
                  <div className="relative z-10 p-5 sm:p-8 space-y-2.5 sm:space-y-3 sm:max-w-xs order-2 sm:order-1">
                    <span className="inline-block px-3 py-1 rounded-full bg-blue-100 border border-blue-200 text-[11px] font-bold text-blue-700">
                      {bannersConfig.banner1?.badge || "New Collection"}
                    </span>
                    <h3 className="text-xl sm:text-3xl font-black text-black leading-tight">
                      {bannersConfig.banner1?.title || "Men's Fashion"}
                    </h3>
                    <p className="text-xs text-slate-600 font-medium">
                      {bannersConfig.banner1?.subtitle || "Upgrade Your Style with exclusive fabrics."}
                    </p>
                    <div className="pt-1 sm:pt-2">
                      <Link
                        href={bannersConfig.banner1?.ctaLink || "/products"}
                        className="btn-glass-primary btn-3d-shine inline-flex items-center gap-2 px-5 py-2 sm:px-6 sm:py-2.5 rounded-full text-white font-bold text-xs transition shadow-lg shadow-blue-600/30"
                      >
                        <span>{bannersConfig.banner1?.ctaText || "Shop Now"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Image block: clean stacked top banner on mobile, right side on sm+ (zero text overlap!) */}
                  <div className="relative h-44 sm:h-auto sm:absolute sm:inset-y-0 sm:right-0 w-full sm:w-2/5 overflow-hidden order-1 sm:order-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        bannersConfig.banner1?.imageUrl ||
                        "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=800&auto=format&fit=crop"
                      }
                      alt="Men's Fashion"
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500 opacity-95"
                    />
                    <div className="hidden sm:block absolute inset-0 bg-gradient-to-r from-white via-white/40 to-transparent" />
                  </div>
                </div>
              </Tilt3D>

              {/* Banner 2: Up to 50% Off Special Offer */}
              <Tilt3D maxTilt={6} scale={1.015} glare={true} className="h-full">
                <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-r from-blue-50 via-indigo-50/50 to-white border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between h-full sm:min-h-[260px] group shadow-md text-slate-900">
                  <div className="relative z-10 p-5 sm:p-8 space-y-2.5 sm:space-y-3 sm:max-w-xs order-2 sm:order-1">
                    <span className="inline-block px-3 py-1 rounded-full bg-blue-100 border border-blue-200 text-[11px] font-bold text-blue-700">
                      {bannersConfig.banner2?.badge || "Special Offer"}
                    </span>
                    <h3 className="text-xl sm:text-3xl font-black text-black leading-tight">
                      {bannersConfig.banner2?.title || "Up to 50% Off"}
                    </h3>
                    <p className="text-xs text-slate-600 font-medium">
                      {bannersConfig.banner2?.subtitle || "On Selected Luxury Items"}
                    </p>

                    {/* 4 Feature Bullet Checkmarks matching Mockup */}
                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-700 font-semibold pt-1">
                      {(bannersConfig.banner2?.features || [
                        "Premium Quality",
                        "Trendy Designs",
                        "Best Prices",
                        "Long Lasting",
                      ]).map((feat) => (
                        <div key={feat} className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-1 sm:pt-2">
                      <Link
                        href={bannersConfig.banner2?.ctaLink || "/products?offer=true"}
                        className="btn-glass-primary btn-3d-shine inline-flex items-center gap-2 px-5 py-2 sm:px-6 sm:py-2.5 rounded-full text-white font-bold text-xs transition shadow-lg shadow-blue-600/30"
                      >
                        <span>{bannersConfig.banner2?.ctaText || "Shop Now"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Product Visual: clean top showcase on mobile, right side on sm+ (zero overlap!) */}
                  <div className="relative h-40 sm:h-auto sm:absolute sm:inset-y-0 sm:right-0 w-full sm:w-2/5 overflow-hidden flex items-center justify-center p-4 bg-white/50 sm:bg-transparent order-1 sm:order-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        bannersConfig.banner2?.imageUrl ||
                        "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=800&auto=format&fit=crop"
                      }
                      alt="Special Offer"
                      className="w-3/4 h-full sm:w-4/5 sm:h-4/5 object-contain group-hover:scale-110 transition-transform duration-500 filter drop-shadow-[0_10px_20px_rgba(0,102,255,0.2)]"
                    />
                  </div>
                </div>
              </Tilt3D>
            </div>
          </section>
        </ScrollReveal3D>
      )}

      {/* ============================================================== */}
      {/* 6. REAL CUSTOMER REVIEWS (REAL REVIEWS, REAL PEOPLE)           */}
      {/* ============================================================== */}
      {sectionsVis.reviews !== false && customerReviews.length > 0 && (
        <ScrollReveal3D direction="up" distance={24} duration={550}>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="border-t border-slate-200/80 pt-12">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 block mb-1">
                    What Our Customers Say
                  </span>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight text-3d-title">
                    Real Reviews, Real People
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Trusted by thousands of happy customers nationwide.
                  </p>
                </div>

                <Link
                  href="/products"
                  className="text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-500 flex items-center gap-1 transition"
                >
                  <span>View All Reviews</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Testimonials Grid (Real DB Reviews only) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                {customerReviews.map((rev) => (
                  <Tilt3D key={rev.id} maxTilt={8} scale={1.02} glare={true} className="h-full">
                    <div
                      className="glass-card-3d border border-slate-200/90 p-5 rounded-3xl flex flex-col justify-between h-full space-y-4 shadow-sm"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating
                                    ? "text-amber-400 fill-amber-400"
                                    : "text-slate-200"
                                }`}
                              />
                            ))}
                          </div>
                          {rev.isVerifiedPurchase && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full font-medium">
                              <Check className="w-3 h-3 text-blue-600" /> Verified Purchase
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-700 leading-relaxed italic">
                          &quot;{rev.comment}&quot;
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-200/60 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-700 to-blue-500 flex items-center justify-center text-white font-bold text-xs uppercase shadow">
                          {rev.customer?.fullName?.charAt(0) || "U"}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">
                            {rev.customer?.fullName || "Verified Buyer"}
                          </h4>
                          <p className="text-[10px] text-slate-500">
                            {new Date(rev.createdAt).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Tilt3D>
                ))}
              </div>
            </div>
          </section>
        </ScrollReveal3D>
      )}

      {/* ============================================================== */}
      {/* 7. NEWSLETTER SUBSCRIPTION (MATCHING MOCKUP)                   */}
      {/* ============================================================== */}
      {sectionsVis.newsletter !== false && (
        <ScrollReveal3D direction="up" distance={24} duration={550}>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-slate-200/90 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
              <div className="space-y-1.5 text-center md:text-left max-w-md">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600">
                  <Mail className="w-4 h-4" />
                  <span>Subscribe to Our Newsletter</span>
                </div>
                <h3 className="text-lg sm:text-2xl font-black text-slate-900">
                  Get Exclusive Discounts &amp; New Drops
                </h3>
                <p className="text-xs text-slate-600">
                  Get the latest updates on new arrivals, offers and secret sales directly to your inbox.
                </p>
              </div>

              <form
                action="#"
                className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto"
              >
                <input
                  type="email"
                  placeholder="Enter your email address..."
                  className="w-full sm:w-72 px-5 py-3 rounded-full glass-panel border border-slate-300 text-slate-900 text-xs sm:text-sm placeholder-slate-400 focus:outline-none focus:border-blue-500 transition-all duration-200 shadow-inner"
                />
                <button
                  type="submit"
                  className="btn-glass-primary btn-3d-shine w-full sm:w-auto px-8 py-3 rounded-full text-white font-bold text-xs sm:text-sm transition shadow-lg shadow-blue-600/30 whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </section>
        </ScrollReveal3D>
      )}
    </div>
  );
}
