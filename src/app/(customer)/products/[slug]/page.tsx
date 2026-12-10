"use client";

import { useState, useEffect, use } from "react";
import ImageGallery from "@/components/customer/ImageGallery";
import { formatBDT, getEstimatedDeliveryInfo } from "@/lib/format";
import { copyToClipboard, getProductShareUrl } from "@/lib/clipboard";
import {
  ShoppingBag,
  Zap,
  ShieldCheck,
  Truck,
  RefreshCw,
  Star,
  CheckCircle,
  MessageSquare,
  AlertCircle,
  Share2,
  Copy,
  Check,
  MessageCircle,
  Headphones,
  Award,
  Package,
  Clock,
  PhoneCall,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface ProductVariant {
  id: string;
  sku: string;
  color: string;
  size: string;
  regularPrice: number;
  offerPrice?: number | null;
  stockQuantity: number;
  isAvailable: boolean;
  imageUrl?: string | null;
}

interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  fabric?: string | null;
  regularPrice: number;
  offerPrice?: number | null;
  availableStock: number;
  isAvailable: boolean;
  sku?: string | null;
  brand?: string | null;
  weight?: string | null;
  slideshowInterval?: number | null;
  group?: { id: string; name: string; slug: string } | null;
  images: Array<{ url: string; alt?: string | null; isPrimary: boolean; displayOrder: number }>;
  variants: ProductVariant[];
  avgRating: number;
  reviewCount: number;
  reviews: Array<{
    id: string;
    rating: number;
    comment: string;
    customerName: string;
    isVerifiedPurchase: boolean;
    createdAt: string;
  }>;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const router = useRouter();
  const { slug } = use(params);

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Variant selection
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  // Action states
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartSuccess, setCartSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [customer, setCustomer] = useState<{ id: string; fullName?: string } | null>(null);

  // Review submission state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Delivery & Trust Badges state
  const [trustBadges, setTrustBadges] = useState<Array<{
    id: string;
    icon: string;
    title: string;
    subtitle: string;
    enabled: boolean;
  }>>([
    { id: "1", icon: "Truck", title: "সারা দেশে ক্যাশ অন ডেলিভারি", subtitle: "পণ্য হাতে পেয়ে মূল্য পরিশোধ", enabled: true },
    { id: "2", icon: "RefreshCw", title: "৭ দিনের সহজ রিটার্ন", subtitle: "কোনো জটিলতা ছাড়াই সাইজ পরিবর্তন", enabled: true },
    { id: "3", icon: "ShieldCheck", title: "১০০% অথেনটিক ফ্যাব্রিক", subtitle: "প্রিমিয়াম প্রি-ওয়াশড কোয়ালিটি", enabled: true },
  ]);
  const [estimatedDelivery, setEstimatedDelivery] = useState<string>("");
  const [storePhone, setStorePhone] = useState<string>("01700000000");
  const [whatsappPhone, setWhatsappPhone] = useState<string>("8801700000000");

  const deliveryInfo = getEstimatedDeliveryInfo();

  useEffect(() => {
    // Load store delivery & trust configuration & contact info
    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.storeSettings?.contactPhone) {
          setStorePhone(data.storeSettings.contactPhone);
        }
        if (data?.helpSettings?.whatsappNumber) {
          setWhatsappPhone(data.helpSettings.whatsappNumber);
        } else if (data?.storeSettings?.contactPhone) {
          setWhatsappPhone(data.storeSettings.contactPhone);
        }
        if (data?.storeSettings?.deliveryConfig) {
          try {
            const cfg = JSON.parse(data.storeSettings.deliveryConfig);
            if (Array.isArray(cfg.badges) && cfg.badges.length > 0) {
              const active = cfg.badges.filter((b: { enabled: boolean }) => b.enabled);
              if (active.length > 0) setTrustBadges(active);
            }
            if (cfg.estimatedDelivery) {
              setEstimatedDelivery(cfg.estimatedDelivery);
            }
          } catch {
            // fallback to default
          }
        }
      })
      .catch(() => {});

    // Load customer session
    fetch("/api/auth/customer/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated) {
          setCustomer(data.customer);
        }
      })
      .catch(() => {});

    // Fetch product details
    fetch(`/api/products/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error("Product not found");
        return res.json();
      })
      .then((data) => {
        setProduct(data.product);
        if (data.product?.variants && data.product.variants.length > 0) {
          setSelectedColor(data.product.variants[0].color);
          setSelectedSize(data.product.variants[0].size);
        }
      })
      .catch((err) => {
        setError(err.message || "Failed to load product");
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500 space-y-4">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-medium">পোশাকের বিস্তারিত লোড হচ্ছে...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">পণ্যটি খুঁজে পাওয়া যায়নি</h2>
        <p className="text-xs text-slate-500">পণ্যটি হয়তো ডিলিট বা নিষ্ক্রিয় করা হয়েছে।</p>
        <Link
          href="/products"
          className="inline-block px-5 py-2.5 rounded-full bg-blue-600 text-white text-xs font-semibold shadow-md"
        >
          অন্যান্য পোশাক ব্রাউজ করুন
        </Link>
      </div>
    );
  }

  // Determine current active variant based on selection
  const activeVariant =
    product.variants.find((v) => v.color === selectedColor && v.size === selectedSize) ||
    product.variants[0] ||
    null;

  // Compute pricing & stock based on active variant
  const currentRegularPrice = activeVariant ? activeVariant.regularPrice : product.regularPrice;
  const currentOfferPrice = activeVariant ? activeVariant.offerPrice : product.offerPrice;
  const hasOffer = currentOfferPrice !== null && currentOfferPrice !== undefined && currentOfferPrice < currentRegularPrice;
  const effectivePrice = hasOffer ? currentOfferPrice : currentRegularPrice;
  const currentStock = activeVariant ? activeVariant.stockQuantity : product.availableStock;
  const isAvailable = product.isAvailable && (activeVariant ? activeVariant.isAvailable && currentStock > 0 : currentStock > 0);
  const currentSku = activeVariant ? activeVariant.sku : product.sku;

  // Extract unique colors and sizes
  const uniqueColors = Array.from(new Set(product.variants.map((v) => v.color).filter(Boolean)));
  const uniqueSizes = Array.from(new Set(product.variants.map((v) => v.size).filter(Boolean)));

  // Combine gallery images (include variant image if present)
  let galleryImages = [...product.images];
  if (activeVariant?.imageUrl) {
    galleryImages = [
      { url: activeVariant.imageUrl, alt: `${product.name} - ${activeVariant.color}`, isPrimary: true, displayOrder: -1 },
      ...product.images.filter((img) => img.url !== activeVariant.imageUrl),
    ];
  }

  // Handle Add to Cart
  const handleAddToCart = async () => {
    if (!isAvailable || addingToCart) return;

    setAddingToCart(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          variantId: activeVariant?.id || null,
          quantity,
        }),
      });

      if (res.ok) {
        setCartSuccess(true);
        window.dispatchEvent(new Event("cartUpdated"));
        setTimeout(() => setCartSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAddingToCart(false);
    }
  };

  // Handle "Order Now" (Direct Checkout)
  const handleOrderNow = () => {
    if (!isAvailable) return;

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("zarqaan-navigate", {
          detail: { label: "চেকআউট পেজে নিয়ে যাওয়া হচ্ছে..." },
        })
      );
    }

    const directItem = {
      productId: product.id,
      variantId: activeVariant?.id || null,
      quantity,
      productName: product.name,
      productImage: activeVariant?.imageUrl || product.images[0]?.url,
      color: activeVariant?.color || null,
      size: activeVariant?.size || null,
      sku: currentSku,
      price: effectivePrice,
      regularPrice: currentRegularPrice,
    };

    // Save temporary direct checkout selection in localStorage / sessionStorage
    if (typeof window !== "undefined") {
      sessionStorage.setItem("zarqaan_direct_checkout", JSON.stringify([directItem]));
    }

    if (!customer) {
      // Guest redirected to login with return url per Section 13
      router.push(`/login?redirect=${encodeURIComponent("/checkout?mode=direct")}`);
    } else {
      router.push("/checkout?mode=direct");
    }
  };

  // Product share URL & handlers
  const shareUrl = product ? getProductShareUrl(product.slug) : "";

  const handleShareProduct = async () => {
    if (!product) return;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: `${product.name} - ${formatBDT(effectivePrice)} | Zarqaan Luxury Collection`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleCopyLinkOnly = async () => {
    if (!product) return;
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  // Submit Review Handler
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    setSubmittingReview(true);
    setReviewError(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "রিভিউ জমা দেওয়া সম্ভব হয়নি");
      }

      setReviewSuccess(true);
      setReviewComment("");
      // Add review to list locally
      setProduct((prev) =>
        prev
          ? {
              ...prev,
              reviews: [
                {
                  id: data.review.id,
                  rating: reviewRating,
                  comment: data.review.comment,
                  customerName: customer?.fullName || "আপনি",
                  isVerifiedPurchase: data.review.isVerifiedPurchase,
                  createdAt: new Date().toISOString(),
                },
                ...prev.reviews,
              ],
            }
          : prev
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "রিভিউ জমা দেওয়া সম্ভব হয়নি";
      setReviewError(message);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-12 space-y-10 sm:space-y-16">
      {/* Product Top Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-10 lg:gap-14">
        {/* Left: Gallery with configurable auto photo slideshow */}
        <div>
          <ImageGallery
            images={galleryImages}
            productName={product.name}
            slideshowInterval={product.slideshowInterval}
          />
        </div>

        {/* Right: Info, Variant Selector, Pricing, Buy actions */}
        <div className="space-y-4 sm:space-y-6">
          {/* Group, SKU Header, and Quick Share */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            {product.group ? (
              <Link
                href={`/groups/${product.group.slug}`}
                className="text-blue-600 dark:text-blue-400 hover:underline uppercase tracking-wider font-semibold"
              >
                {product.group.name}
              </Link>
            ) : (
              <span className="uppercase tracking-wider">স্পেশাল কালেকশন</span>
            )}
            <div className="flex items-center gap-2 shrink-0 ml-auto">
              <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded-md text-slate-700">SKU: {currentSku}</span>
              <button
                type="button"
                onClick={handleShareProduct}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-panel text-slate-700 dark:text-slate-200 text-xs font-medium transition hover:border-blue-500/40 shrink-0"
                title="পণ্যটি শেয়ার করুন"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span className="text-blue-600 dark:text-blue-400 font-bold">কপি হয়েছে!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>শেয়ার</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Product Title */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-slate-900 dark:text-white tracking-tight leading-snug text-3d-title">
            {product.name}
          </h1>

          {/* Rating Summary */}
          {product.reviewCount > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-bold text-slate-900 dark:text-white">{product.avgRating}</span>
              </div>
              <span className="text-slate-500 dark:text-slate-400">({product.reviewCount} টি কাস্টমার রিভিউ)</span>
            </div>
          )}

          {/* Price Block (Matching Mockup Panel 8) */}
          <div className="glass-panel p-4 rounded-2xl flex items-baseline gap-3 border border-slate-200/90 dark:border-white/10 shadow-sm">
            <span className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400">
              {formatBDT(effectivePrice)}
            </span>
            {hasOffer && (
              <span className="text-sm text-slate-400 line-through font-medium">
                {formatBDT(currentRegularPrice)}
              </span>
            )}
            {hasOffer && (
              <span className="ml-auto text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 px-3 py-1 rounded-full">
                {Math.round(((currentRegularPrice - effectivePrice!) / currentRegularPrice) * 100)}% ছাড়
              </span>
            )}
          </div>

          {/* Fabric & Specs */}
          {product.fabric && (
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
              <span className="font-medium">ফেব্রিক / উপাদান:</span>
              <span className="text-slate-900 dark:text-white font-semibold">{product.fabric}</span>
            </div>
          )}

          {/* Color Selector */}
          {uniqueColors.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400 font-medium">রং নির্বাচন করুন:</span>
                <span className="text-slate-900 dark:text-white font-semibold">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {uniqueColors.map((color) => {
                  const isSelected = color === selectedColor;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`btn-3d px-4 py-2 rounded-xl text-xs font-medium border transition ${
                        isSelected
                          ? "bg-blue-600 text-white border-blue-600 shadow-md font-bold"
                          : "glass-panel text-slate-700 dark:text-slate-300 border-slate-200/90 dark:border-white/10 hover:border-blue-500/40"
                      }`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {uniqueSizes.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400 font-medium">সাইজ নির্বাচন করুন:</span>
                <span className="text-slate-900 dark:text-white font-semibold">{selectedSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {uniqueSizes.map((size) => {
                  const isSelected = size === selectedSize;
                  const variantForSize = product.variants.find(
                    (v) => v.color === selectedColor && v.size === size
                  );
                  const isSizeInStock = variantForSize ? variantForSize.stockQuantity > 0 : true;

                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`btn-3d min-w-12 px-4 py-2 rounded-xl text-xs font-medium border transition ${
                        isSelected
                          ? "bg-blue-600 text-white border-blue-600 font-bold shadow-md shadow-blue-600/30"
                          : isSizeInStock
                          ? "glass-panel text-slate-700 dark:text-slate-300 border-slate-200/90 dark:border-white/10 hover:border-blue-500/40"
                          : "bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-slate-600 border-slate-200/50 dark:border-white/5 line-through cursor-not-allowed opacity-50"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Selector & Stock Indicator */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">পরিমাণ:</span>
              <div className="flex items-center glass-panel border border-slate-200/90 dark:border-white/10 rounded-full px-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1}
                  className="w-8 h-8 flex items-center justify-center text-slate-700 dark:text-white hover:text-blue-600 transition disabled:opacity-30"
                >
                  -
                </button>
                <span className="w-8 text-center text-xs font-bold text-slate-900 dark:text-white font-mono">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.min(currentStock, prev + 1))}
                  disabled={quantity >= currentStock}
                  className="w-8 h-8 flex items-center justify-center text-slate-700 dark:text-white hover:text-blue-600 transition disabled:opacity-30"
                >
                  +
                </button>
              </div>
            </div>

            {/* Stock status indicator */}
            <div>
              {isAvailable ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  স্টকে আছে ({currentStock} টি অবশিষ্ট)
                </span>
              ) : (
                <span className="text-xs text-rose-600 dark:text-rose-400 font-semibold bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/40 px-2.5 py-0.5 rounded-full">
                  বর্তমানে স্টক আউট
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons: Add to Cart & Order Now (Matching Mockup Panel 8) */}
          <div className="space-y-3 pt-2">
            {cartSuccess && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-2xl text-xs flex items-center gap-2 shadow-sm">
                <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <span>পণ্যটি সফলভাবে শপিং ব্যাগে যুক্ত হয়েছে!</span>
                <Link href="/cart" className="ml-auto underline font-bold">
                  ব্যাগ দেখুন
                </Link>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Add to Cart */}
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isAvailable || addingToCart}
                className="btn-glass-primary btn-3d-shine w-full py-4 px-6 text-white font-bold text-xs sm:text-sm rounded-full transition flex items-center justify-center gap-2 shadow-xl shadow-blue-600/35 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{addingToCart ? "যুক্ত হচ্ছে..." : "Add to Cart"}</span>
              </button>

              {/* Order Now (Direct Checkout) */}
              <button
                type="button"
                onClick={handleOrderNow}
                disabled={!isAvailable}
                className="btn-glass-secondary w-full py-4 px-6 text-slate-800 dark:text-white font-bold text-xs sm:text-sm rounded-full transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Zap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Buy Now (অর্ডার করুন)</span>
              </button>
            </div>

            {/* Rokomari Style Estimated Delivery Box (তারিখ ও বার সহ ডেলিভারি সময়) */}
            <div className="p-3.5 rounded-2xl glass-panel border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20 flex items-start gap-3 shadow-sm">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Truck className="w-4 h-4" />
              </div>
              <div className="space-y-1 text-xs">
                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                  <span>আনুমানিক ডেলিভারি সময়:</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-extrabold bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded-md">
                    {deliveryInfo.dhakaDate}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  ঢাকার ভিতরে ২-৩ কার্যদিবস ({deliveryInfo.dhakaDate}) এবং ঢাকার বাইরে ৩-৫ কার্যদিবসের মধ্যে ({deliveryInfo.outsideDhakaDate}) নিশ্চিত হোম ডেলিভারি।
                </p>
              </div>
            </div>

            {/* Call for Order & WhatsApp Support (অটোমেটিক কল প্যাড ও সরাসরি হোয়াটসঅ্যাপ) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <a
                href={`tel:${storePhone}`}
                className="btn-3d flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white/10 dark:hover:bg-white/15 border border-slate-700/80 dark:border-white/15 text-xs font-bold transition shadow-md"
                title="সরাসরি ফোন করুন"
              >
                <PhoneCall className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span>কল দিয়ে অর্ডার দিন: {storePhone}</span>
              </a>

              <a
                href={`https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
                  `হ্যালো Zarqaan! আমি "${product.name}" অর্ডার করতে চাই। SKU: ${currentSku}, মূল্য: ${formatBDT(effectivePrice)}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white border border-[#25D366] text-xs font-bold transition shadow-md shadow-[#25D366]/20"
                title="হোয়াটসঅ্যাপে সরাসরি যোগাযোগ ও অর্ডার"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>WhatsApp সাপোর্ট ও অর্ডার</span>
              </a>
            </div>
          </div>

          {/* Product Share Section (Section: Easy Product Sharing) */}
          <div className="glass-panel border border-slate-200/90 dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 border border-blue-500/20 flex items-center justify-center">
                  <Share2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">পণ্যটি বন্ধুদের সাথে শেয়ার করুন</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">লিংকটি শেয়ার করলে সরাসরি এই প্রোডাক্টটি প্রদর্শিত হবে</p>
                </div>
              </div>
              {copiedLink && (
                <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 px-3 py-1 rounded-full animate-in fade-in duration-200">
                  <Check className="w-3 h-3" /> লিংক কপি হয়েছে!
                </span>
              )}
            </div>

            {/* Sharing Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              {/* WhatsApp Direct Share */}
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                  `*${product.name}*\nমূল্য: ${formatBDT(effectivePrice)}\nসরাসরি অর্ডার করতে নিচের লিংকে ক্লিক করুন:\n${shareUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d flex items-center justify-center gap-2 py-2.5 px-3 bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/30 text-[#128C7E] dark:text-[#25D366] rounded-xl text-xs font-semibold transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp এ পাঠান</span>
              </a>

              {/* Facebook Share */}
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d flex items-center justify-center gap-2 py-2.5 px-3 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/30 text-blue-600 dark:text-blue-400 rounded-xl text-xs font-semibold transition"
              >
                <Share2 className="w-4 h-4" />
                <span>Facebook এ শেয়ার</span>
              </a>

              {/* Copy Direct Link Button */}
              <button
                type="button"
                onClick={handleShareProduct}
                className="btn-3d flex items-center justify-center gap-2 py-2.5 px-3 glass-panel border border-slate-200/90 dark:border-white/10 hover:border-blue-500/40 text-slate-800 dark:text-white rounded-xl text-xs font-semibold transition"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-blue-600 dark:text-blue-400">কপি হয়েছে!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>লিংক কপি করুন</span>
                  </>
                )}
              </button>
            </div>

            {/* Direct URL Bar */}
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 rounded-xl px-3 py-1.5 mt-2">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono select-all flex-1">
                {shareUrl}
              </span>
              <button
                type="button"
                onClick={handleCopyLinkOnly}
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 px-3 py-1 rounded-lg transition flex-shrink-0"
              >
                {copiedLink ? "কপি সম্পন্ন ✓" : "কপি"}
              </button>
            </div>
          </div>

          {/* Delivery & Assurance Details (Dynamic from Store Settings) */}
          {trustBadges.length > 0 && (
            <div className="border-t border-slate-200/80 dark:border-white/10 pt-6 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs text-slate-600 dark:text-slate-400">
                {trustBadges.map((badge) => {
                  const renderIcon = () => {
                    switch (badge.icon) {
                      case "Truck": return <Truck className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />;
                      case "ShieldCheck": return <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />;
                      case "RefreshCw": return <RefreshCw className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />;
                      case "Headphones": return <Headphones className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />;
                      case "Zap": return <Zap className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />;
                      case "Award": return <Award className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />;
                      case "Package": return <Package className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />;
                      case "Clock": return <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />;
                      default: return <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />;
                    }
                  };

                  return (
                    <div
                      key={badge.id}
                      className="flex items-start gap-2.5 p-3 rounded-2xl glass-panel border border-slate-200/90 dark:border-white/10 shadow-sm"
                    >
                      <div className="mt-0.5">{renderIcon()}</div>
                      <div className="min-w-0">
                        <span className="font-bold text-slate-900 dark:text-white block text-xs">{badge.title}</span>
                        {badge.subtitle && (
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">{badge.subtitle}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {estimatedDelivery && (
                <div className="flex items-center gap-2 text-[11px] text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/40 px-3.5 py-2 rounded-xl">
                  <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>আনুমানিক ডেলিভারি সময়সীমা: <strong>{estimatedDelivery}</strong></span>
                </div>
              )}
            </div>
          )}

          {/* Product Description */}
          <div className="border-t border-slate-200/80 dark:border-white/10 pt-6 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              পোশাকের বিবরণ ও বৈশিষ্ট্য
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line font-sans">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section (Section 11.1) */}
      <section className="border-t border-slate-200/80 dark:border-white/10 pt-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white text-3d-title">
              গ্রাহক রিভিউ ({product.reviews.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              প্রকৃত ক্রেতাদের বাস্তব মূল্যায়ন ও পর্যালোচনা
            </p>
          </div>

          {!customer && (
            <Link
              href={`/login?redirect=/products/${slug}`}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              রিভিউ দিতে অ্যাকাউন্টে লগইন করুন →
            </Link>
          )}
        </div>

        {/* Review Submission Form if logged in */}
        {customer && (
          <form
            onSubmit={handleReviewSubmit}
            className="glass-panel border border-slate-200/90 dark:border-white/10 p-5 sm:p-6 rounded-2xl space-y-4 max-w-2xl shadow-sm"
          >
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              আপনার রিভিউ লিখুন
            </h3>

            {reviewSuccess && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs">
                আপনার রিভিউটি সফলভাবে সংরক্ষিত হয়েছে। ধন্যবাদ!
              </div>
            )}

            {reviewError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 rounded-xl text-xs">
                {reviewError}
              </div>
            )}

            {/* Star selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 dark:text-slate-400">রেটিং দিন:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setReviewRating(s)}
                    className="p-1 hover:scale-110 transition"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        s <= reviewRating
                          ? "text-amber-400 fill-amber-400"
                          : "text-slate-300 dark:text-white/20"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              placeholder="ফেব্রিকের মান, ফিটিং এবং ডেলিভারি অভিজ্ঞতা কেমন লেগেছে..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full glass-panel border border-slate-200/90 dark:border-white/10 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-inner"
              required
            />

            <button
              type="submit"
              disabled={submittingReview}
              className="btn-glass-primary btn-3d-shine px-6 py-2.5 text-white font-bold text-xs rounded-full shadow-lg shadow-blue-600/30 transition disabled:opacity-50"
            >
              {submittingReview ? "জমা হচ্ছে..." : "রিভিউ সাবমিট করুন"}
            </button>
          </form>
        )}

        {/* Existing Reviews List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {product.reviews.length > 0 ? (
            product.reviews.map((rev) => (
              <div
                key={rev.id}
                className="glass-card-3d p-4 rounded-2xl space-y-2.5 border border-slate-200/90 dark:border-white/10"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-300 dark:text-white/20"
                        }`}
                      />
                    ))}
                  </div>

                  {rev.isVerifiedPurchase && (
                    <span className="text-[10px] text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-semibold">
                      <ShieldCheck className="w-3 h-3 text-blue-600 dark:text-blue-400" /> ভেরিফায়েড ক্রেতা
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  &quot;{rev.comment}&quot;
                </p>

                <div className="text-[10px] text-slate-500 dark:text-slate-400 pt-1">
                  <span className="font-medium text-slate-700 dark:text-slate-300">{rev.customerName}</span> •{" "}
                  <span>{new Date(rev.createdAt).toLocaleDateString("en-GB")}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="md:col-span-2 text-center py-10 glass-panel rounded-2xl border border-slate-200/90 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400">
              এই পোশাকে এখনো কোনো রিভিউ দেওয়া হয়নি। প্রথম রিভিউটি লিখুন আপনি!
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
