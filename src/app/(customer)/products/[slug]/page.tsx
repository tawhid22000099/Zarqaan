"use client";

import { useState, useEffect, use } from "react";
import ImageGallery from "@/components/customer/ImageGallery";
import { formatBDT } from "@/lib/format";
import { ShoppingBag, Zap, ShieldCheck, Truck, RefreshCw, Star, CheckCircle, MessageSquare, AlertCircle } from "lucide-react";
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
  const [customer, setCustomer] = useState<{ id: string; fullName?: string } | null>(null);

  // Review submission state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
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
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-[#A1A1AA] space-y-4">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm">পোশাকের বিস্তারিত লোড হচ্ছে...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">পণ্যটি খুঁজে পাওয়া যায়নি</h2>
        <p className="text-xs text-[#A1A1AA]">পণ্যটি হয়তো ডিলিট বা নিষ্ক্রিয় করা হয়েছে।</p>
        <Link
          href="/products"
          className="inline-block px-5 py-2 rounded-full bg-white text-black text-xs font-semibold"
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Product Top Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
        {/* Left: Gallery */}
        <div>
          <ImageGallery images={galleryImages} productName={product.name} />
        </div>

        {/* Right: Info, Variant Selector, Pricing, Buy actions */}
        <div className="space-y-6">
          {/* Group and SKU Header */}
          <div className="flex items-center justify-between text-xs text-[#71717A]">
            {product.group ? (
              <Link
                href={`/groups/${product.group.slug}`}
                className="text-emerald-400 hover:underline uppercase tracking-wider font-semibold"
              >
                {product.group.name}
              </Link>
            ) : (
              <span className="uppercase tracking-wider">স্পেশাল কালেকশন</span>
            )}
            <span className="font-mono">SKU: {currentSku}</span>
          </div>

          {/* Product Title */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-white tracking-tight leading-snug">
            {product.name}
          </h1>

          {/* Rating Summary */}
          {product.reviewCount > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-4 h-4 fill-amber-400" />
                <span className="font-bold">{product.avgRating}</span>
              </div>
              <span className="text-[#71717A]">({product.reviewCount} টি কাস্টমার রিভিউ)</span>
            </div>
          )}

          {/* Price Block */}
          <div className="bg-[#111111] border border-[#292929] p-4 rounded-xl flex items-baseline gap-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-white">
              {formatBDT(effectivePrice)}
            </span>
            {hasOffer && (
              <span className="text-sm text-[#71717A] line-through font-medium">
                {formatBDT(currentRegularPrice)}
              </span>
            )}
            {hasOffer && (
              <span className="ml-auto text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2.5 py-1 rounded-full">
                {Math.round(((currentRegularPrice - effectivePrice!) / currentRegularPrice) * 100)}% ছাড়
              </span>
            )}
          </div>

          {/* Fabric & Specs */}
          {product.fabric && (
            <div className="text-xs text-[#A1A1AA] flex items-center gap-2">
              <span className="text-[#71717A]">ফেব্রিক / উপাদান:</span>
              <span className="text-white font-medium">{product.fabric}</span>
            </div>
          )}

          {/* Color Selector */}
          {uniqueColors.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#A1A1AA] font-medium">রং নির্বাচন করুন:</span>
                <span className="text-white font-semibold">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {uniqueColors.map((color) => {
                  const isSelected = color === selectedColor;
                  return (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition ${
                        isSelected
                          ? "bg-white text-black border-white shadow-md font-bold"
                          : "bg-[#111111] text-[#A1A1AA] border-[#292929] hover:border-[#3f3f46] hover:text-white"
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
                <span className="text-[#A1A1AA] font-medium">সাইজ নির্বাচন করুন:</span>
                <span className="text-white font-semibold">{selectedSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {uniqueSizes.map((size) => {
                  const isSelected = size === selectedSize;
                  // check if this size is in stock for currently selected color
                  const variantForSize = product.variants.find(
                    (v) => v.color === selectedColor && v.size === size
                  );
                  const isSizeInStock = variantForSize ? variantForSize.stockQuantity > 0 : true;

                  return (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-12 px-3 py-2 rounded-lg text-xs font-medium border transition ${
                        isSelected
                          ? "bg-emerald-500 text-black border-emerald-500 font-bold"
                          : isSizeInStock
                          ? "bg-[#111111] text-[#A1A1AA] border-[#292929] hover:border-[#3f3f46] hover:text-white"
                          : "bg-[#181818] text-[#52525B] border-[#202020] line-through cursor-not-allowed"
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
              <span className="text-xs text-[#A1A1AA] font-medium">পরিমাণ:</span>
              <div className="flex items-center bg-[#111111] border border-[#292929] rounded-lg">
                <button
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1}
                  className="px-3 py-1.5 text-white hover:bg-[#181818] rounded-l-lg transition disabled:opacity-40"
                >
                  -
                </button>
                <span className="w-10 text-center text-xs font-bold text-white font-mono">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((prev) => Math.min(currentStock, prev + 1))}
                  disabled={quantity >= currentStock}
                  className="px-3 py-1.5 text-white hover:bg-[#181818] rounded-r-lg transition disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            {/* Stock status indicator */}
            <div>
              {isAvailable ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  স্টকে আছে ({currentStock} টি অবশিষ্ট)
                </span>
              ) : (
                <span className="text-xs text-red-400 font-semibold bg-red-950/40 border border-red-800/40 px-2 py-0.5 rounded">
                  বর্তমানে স্টক আউট
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons: Add to Cart & Order Now */}
          <div className="space-y-3 pt-2">
            {cartSuccess && (
              <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>পণ্যটি সফলভাবে শপিং ব্যাগে যুক্ত হয়েছে!</span>
                <Link href="/cart" className="ml-auto underline font-bold">
                  ব্যাগ দেখুন
                </Link>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Order Now (Direct Checkout) */}
              <button
                onClick={handleOrderNow}
                disabled={!isAvailable}
                className="w-full py-3.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-lg disabled:bg-[#292929] disabled:text-[#71717A] disabled:cursor-not-allowed"
              >
                <Zap className="w-4 h-4 fill-black" />
                <span>অর্ডার করুন (Order Now)</span>
              </button>

              {/* Add to Cart */}
              <button
                onClick={handleAddToCart}
                disabled={!isAvailable || addingToCart}
                className="w-full py-3.5 px-4 bg-white hover:bg-[#E4E4E7] text-black font-semibold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2 disabled:bg-[#292929] disabled:text-[#71717A] disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{addingToCart ? "যুক্ত হচ্ছে..." : "ব্যাগে যোগ করুন"}</span>
              </button>
            </div>
          </div>

          {/* Delivery & Assurance Details */}
          <div className="border-t border-[#181818] pt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#A1A1AA]">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>সারা দেশে ক্যাশ অন ডেলিভারি</span>
            </div>
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>৭ দিনের সহজ রিটার্ন</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>১০০% অথেনটিক ফ্যাব্রিক</span>
            </div>
          </div>

          {/* Product Description */}
          <div className="border-t border-[#181818] pt-6 space-y-3">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
              পোশাকের বিবরণ ও বৈশিষ্ট্য
            </h3>
            <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed whitespace-pre-line font-sans">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section (Section 11.1) */}
      <section className="border-t border-[#292929] pt-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">
              গ্রাহক রিভিউ ({product.reviews.length})
            </h2>
            <p className="text-xs text-[#A1A1AA]">
              প্রকৃত ক্রেতাদের বাস্তব মূল্যায়ন ও পর্যালোচনা
            </p>
          </div>

          {!customer && (
            <Link
              href={`/login?redirect=/products/${slug}`}
              className="text-xs text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              রিভিউ দিতে অ্যাকাউন্টে লগইন করুন →
            </Link>
          )}
        </div>

        {/* Review Submission Form if logged in */}
        {customer && (
          <form
            onSubmit={handleReviewSubmit}
            className="bg-[#111111] border border-[#292929] p-5 sm:p-6 rounded-2xl space-y-4 max-w-2xl"
          >
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              আপনার রিভিউ লিখুন
            </h3>

            {reviewSuccess && (
              <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-300 rounded-lg text-xs">
                আপনার রিভিউটি সফলভাবে সংরক্ষিত হয়েছে। ধন্যবাদ!
              </div>
            )}

            {reviewError && (
              <div className="p-3 bg-red-950/60 border border-red-800 text-red-300 rounded-lg text-xs">
                {reviewError}
              </div>
            )}

            {/* Star selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#A1A1AA]">রেটিং দিন:</span>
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
                          : "text-[#3f3f46]"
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
              className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-emerald-500"
              required
            />

            <button
              type="submit"
              disabled={submittingReview}
              className="px-5 py-2.5 bg-white text-black font-semibold text-xs rounded-xl hover:bg-[#E4E4E7] transition disabled:opacity-50"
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
                className="bg-[#111111] border border-[#292929] p-4 rounded-xl space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating
                            ? "text-amber-400 fill-amber-400"
                            : "text-[#292929]"
                        }`}
                      />
                    ))}
                  </div>

                  {rev.isVerifiedPurchase && (
                    <span className="text-[10px] text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded-full flex items-center gap-1 font-medium">
                      <ShieldCheck className="w-3 h-3" /> ভেরিফায়েড ক্রেতা
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#E4E4E7] leading-relaxed">
                  &quot;{rev.comment}&quot;
                </p>

                <div className="text-[10px] text-[#71717A] pt-1">
                  <span>{rev.customerName}</span> •{" "}
                  <span>{new Date(rev.createdAt).toLocaleDateString("en-GB")}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="md:col-span-2 text-center py-10 bg-[#111111] rounded-xl border border-[#292929] text-xs text-[#71717A]">
              এই পোশাকে এখনো কোনো রিভিউ দেওয়া হয়নি। প্রথম রিভিউটি লিখুন আপনি!
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
