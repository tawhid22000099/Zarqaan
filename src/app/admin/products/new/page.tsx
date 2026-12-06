"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatBDT } from "@/lib/format";
import {
  ArrowLeft,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  Star,
  Layers,
  AlertCircle,
  Package,
  TrendingUp,
} from "lucide-react";

interface VariantItem {
  id?: string;
  sku: string;
  color: string;
  size: string;
  regularPrice: number;
  offerPrice?: number | null;
  actualPurchaseCost: number;
  stockQuantity: number;
  isAvailable: boolean;
  imageUrl?: string;
}

interface ImageItem {
  url: string;
  alt: string;
  isPrimary: boolean;
  displayOrder: number;
}

export default function NewProductPage() {
  const router = useRouter();

  const [groups, setGroups] = useState<Array<{ id: string; name: string }>>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [groupId, setGroupId] = useState("none"); // "none" = standalone product per Section 6.2
  const [description, setDescription] = useState("");
  const [fabric, setFabric] = useState("");
  const [regularPrice, setRegularPrice] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [actualPurchaseCost, setActualPurchaseCost] = useState("");
  const [sku, setSku] = useState("");
  const [brand, setBrand] = useState("ZARQAAN");
  const [tags, setTags] = useState("");
  const [weight, setWeight] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [slideshowInterval, setSlideshowInterval] = useState(3000);

  // Images state (Multiple image uploads per Section 6.2)
  const [images, setImages] = useState<ImageItem[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [manualImageUrl, setManualImageUrl] = useState("");

  // Variants state (Section 6.1 & 6.2: একই পণ্যের একাধিক ভ্যারিয়েন্ট)
  const [variants, setVariants] = useState<VariantItem[]>([
    {
      sku: "",
      color: "Standard",
      size: "M (40)",
      regularPrice: 0,
      offerPrice: null,
      actualPurchaseCost: 0,
      stockQuantity: 1,
      isAvailable: true,
    },
  ]);

  // Load groups
  useEffect(() => {
    fetch("/api/groups?all=true")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.groups) setGroups(data.groups);
      })
      .catch(() => {});
  }, []);

  // Handle image upload from computer (Section 6.2)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    setErrorMessage(null);

    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append("files", files[i]);
    }

    try {
      const res = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Image upload failed");
      }

      if (data.urls && Array.isArray(data.urls)) {
        const newImages: ImageItem[] = data.urls.map((url: string, idx: number) => ({
          url,
          alt: `${name || "ZARQAAN Product"} ${images.length + idx + 1}`,
          isPrimary: images.length === 0 && idx === 0,
          displayOrder: images.length + idx,
        }));

        setImages((prev) => [...prev, ...newImages]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload error";
      setErrorMessage(msg);
    } finally {
      setUploadingImage(false);
    }
  };

  // Add manual URL image
  const handleAddManualUrl = () => {
    if (!manualImageUrl.trim()) return;
    setImages((prev) => [
      ...prev,
      {
        url: manualImageUrl.trim(),
        alt: `${name || "Product"} image`,
        isPrimary: prev.length === 0,
        displayOrder: prev.length,
      },
    ]);
    setManualImageUrl("");
  };

  // Set Primary Image
  const handleSetPrimary = (index: number) => {
    setImages((prev) =>
      prev.map((img, idx) => ({
        ...img,
        isPrimary: idx === index,
      }))
    );
  };

  // Remove Image (and clean up unsaved upload from Cloudinary/local)
  const handleRemoveImage = (index: number) => {
    const removedUrl = images[index]?.url;
    setImages((prev) => {
      const filtered = prev.filter((_, idx) => idx !== index);
      if (filtered.length > 0 && !filtered.some((img) => img.isPrimary)) {
        filtered[0].isPrimary = true;
      }
      return filtered;
    });
    if (removedUrl) {
      fetch("/api/uploads", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: removedUrl }),
      }).catch(() => {});
    }
  };

  // Variant management
  const handleAddVariant = () => {
    const reg = parseFloat(regularPrice) || 0;
    const off = offerPrice ? parseFloat(offerPrice) : null;
    const cost = parseFloat(actualPurchaseCost) || 0;

    setVariants((prev) => [
      ...prev,
      {
        sku: "",
        color: "Standard",
        size: "L (42)",
        regularPrice: reg,
        offerPrice: off,
        actualPurchaseCost: cost,
        stockQuantity: 1,
        isAvailable: true,
      },
    ]);
  };

  const handleUpdateVariant = (index: number, field: keyof VariantItem, value: unknown) => {
    setVariants((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleRemoveVariant = (index: number) => {
    setVariants((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Submit Product Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation per Section 6.2
    if (!name.trim()) {
      setErrorMessage("Product Name is required");
      return;
    }
    if (!description.trim()) {
      setErrorMessage("Product Description is required");
      return;
    }
    const reg = parseFloat(regularPrice);
    if (isNaN(reg) || reg <= 0) {
      setErrorMessage("A valid Regular Selling Price is required");
      return;
    }
    const off = offerPrice.trim() ? parseFloat(offerPrice) : null;
    if (off !== null && off > reg) {
      setErrorMessage("Offer Price cannot exceed Regular Selling Price");
      return;
    }
    if (images.length === 0) {
      setErrorMessage("At least one product image is required (কমপক্ষে একটি ছবি আবশ্যক)");
      return;
    }

    setSubmitting(true);
    try {
      const cost = parseFloat(actualPurchaseCost) || 0;

      // Sync variants with parent pricing/cost if not specifically overridden
      const finalVariants = variants.map((v, idx) => ({
        sku: v.sku.trim() || `${sku || "ZQ"}-${v.color.slice(0, 3).toUpperCase()}-${v.size.replace(/\s+/g, "")}-${idx + 1}`,
        color: v.color.trim() || "Standard",
        size: v.size.trim() || "Free Size",
        regularPrice: v.regularPrice > 0 ? v.regularPrice : reg,
        offerPrice: v.offerPrice !== null && v.offerPrice !== undefined ? v.offerPrice : off,
        actualPurchaseCost: v.actualPurchaseCost > 0 ? v.actualPurchaseCost : cost,
        stockQuantity: Math.max(0, parseInt(String(v.stockQuantity), 10) || 0),
        isAvailable: v.isAvailable,
      }));

      const payload = {
        name: name.trim(),
        groupId: groupId === "none" ? null : groupId,
        description: description.trim(),
        fabric: fabric.trim() || null,
        regularPrice: reg,
        offerPrice: off,
        actualPurchaseCost: cost,
        sku: sku.trim() || null,
        brand: brand.trim() || "ZARQAAN",
        tags: tags.trim() || null,
        weight: weight.trim() || null,
        isAvailable,
        isFeatured,
        isBestseller,
        slideshowInterval,
        images,
        variants: finalVariants,
      };

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create product");
      }

      router.push("/admin/products");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error creating product";
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex items-center gap-3 border-b border-[#181818] pb-6">
        <Link
          href="/admin/products"
          className="p-2 rounded-xl bg-[#111111] border border-[#292929] text-[#A1A1AA] hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight flex items-center gap-2">
            <Plus className="w-6 h-6 text-emerald-400" />
            নতুন পণ্য যোগ করুন (Add Product)
          </h1>
          <p className="text-xs text-[#71717A] mt-0.5">
            একাধিক ছবি আপলোড, ভ্যারিয়েন্ট, ক্রয়মূল্য ও বিক্রয়মূল্য নির্ধারণ করুন
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="bg-red-950/40 border border-red-800 text-red-300 p-4 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 1. Basic Information */}
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-[#292929] pb-3">
            মৌলিক তথ্য (Basic Information)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Product Name */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-[#A1A1AA]">
                Product Name * <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="যেমনঃ Royal Obsidian Embroidered Panjabi"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            {/* Group Selection (Optional - Standalone if none) */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">
                Group Selection (ঐচ্ছিক - গ্রুপ নির্বাচন)
              </label>
              <select
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="none">কোনো গ্রুপ ছাড়া (Standalone Product)</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Fabric / Material */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">
                Fabric বা Material
              </label>
              <input
                type="text"
                placeholder="যেমনঃ 100% Superfine Combed Cotton, Raw Silk"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-[#A1A1AA]">
                Product Description * <span className="text-red-400">*</span>
              </label>
              <textarea
                rows={4}
                placeholder="পোশাকের সম্পূর্ণ বিবরণ, কাজের ধরন, বোতামের বিস্তারিত ও কলারের স্টাইল..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
                required
              />
            </div>
          </div>
        </div>

        {/* 2. Multiple Product Image Upload (Section 6.2) */}
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#292929] pb-3">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
                একাধিক ছবি আপলোড (Multiple Image Upload) *
              </h2>
              <p className="text-xs text-[#71717A]">
                কমপক্ষে একটি ছবি আবশ্যক। ছবি নির্বাচন করে Primary Image সেট করতে পারেন।
              </p>
            </div>
            <span className="text-xs text-emerald-400 font-bold font-mono">
              {images.length} টি ছবি সংযুক্ত
            </span>
          </div>

          {/* Upload Input & URL input */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border-2 border-dashed border-[#292929] hover:border-emerald-500/60 rounded-xl p-5 text-center transition">
              <Upload className="w-7 h-7 text-[#71717A] mx-auto mb-2" />
              <p className="text-xs text-white font-medium">কম্পিউটার থেকে ছবি আপলোড করুন</p>
              <p className="text-[11px] text-[#71717A] mb-3">JPG, PNG, WEBP (একসঙ্গে একাধিক নির্বাচনযোগ্য)</p>
              <label className="inline-block px-4 py-2 bg-white text-black font-semibold text-xs rounded-xl cursor-pointer hover:bg-[#E4E4E7]">
                <span>{uploadingImage ? "আপলোড হচ্ছে..." : "ছবি নির্বাচন করুন"}</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploadingImage}
                />
              </label>
            </div>

            {/* Manual Image URL Add */}
            <div className="bg-[#181818] border border-[#292929] rounded-xl p-5 flex flex-col justify-between space-y-3">
              <div>
                <p className="text-xs text-white font-medium">অথবা অনলাইন ইমেজ লিংক (URL) দিন</p>
                <p className="text-[11px] text-[#71717A]">Unsplash বা হোস্ট করা ছবির ওয়েব লিংক</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={manualImageUrl}
                  onChange={(e) => setManualImageUrl(e.target.value)}
                  className="flex-1 bg-[#111111] border border-[#292929] rounded-xl p-2 text-xs text-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddManualUrl}
                  className="px-3 py-2 bg-emerald-500 text-black font-bold text-xs rounded-xl"
                >
                  যোগ করুন
                </button>
              </div>
            </div>
          </div>

          {/* Image Previews with Primary and Remove */}
          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 pt-3">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className={`relative aspect-[3/4] rounded-xl overflow-hidden border-2 bg-[#181818] group ${
                    img.isPrimary ? "border-emerald-500 shadow-md" : "border-[#292929]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.alt} className="w-full h-full object-cover object-top" />

                  {/* Primary Badge */}
                  {img.isPrimary && (
                    <span className="absolute top-1.5 left-1.5 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                      Primary
                    </span>
                  )}

                  {/* Action overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col justify-between p-2">
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="self-end p-1 text-red-400 bg-black/80 rounded hover:bg-red-950"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    {!img.isPrimary && (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(idx)}
                        className="py-1 px-2 bg-white text-black font-semibold text-[10px] rounded text-center"
                      >
                        Set Primary
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Pricing & Purchase Cost (Section 6.2 & 16) */}
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-[#292929] pb-3">
            মূল্য ও আসল ক্রয়মূল্য (Pricing & Purchase Cost)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Regular Selling Price */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">
                Regular Selling Price (৳ BDT) * <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                placeholder="যেমনঃ 3850"
                value={regularPrice}
                onChange={(e) => setRegularPrice(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
                required
              />
            </div>

            {/* Offer Price */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">
                Offer Price (৳ BDT - ঐচ্ছিক)
              </label>
              <input
                type="number"
                placeholder="যেমনঃ 3450 (Regular এর সমান বা কম)"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            {/* Actual Purchase Cost (Strictly Admin only per Section 6.2 & 16) */}
            <div className="space-y-1.5 bg-emerald-950/20 border border-emerald-900/40 p-3 rounded-xl">
              <label className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <span>Actual Purchase Cost (আসল ক্রয়মূল্য) *</span>
                <span className="text-[10px] text-[#A1A1AA] font-normal">(শুধু অ্যাডমিন দেখবেন)</span>
              </label>
              <input
                type="number"
                placeholder="যেমনঃ 1950"
                value={actualPurchaseCost}
                onChange={(e) => setActualPurchaseCost(e.target.value)}
                className="w-full bg-[#111111] border border-[#292929] rounded-lg p-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
                required
              />
            </div>

            {/* Live Profit Analysis Box */}
            <div className="sm:col-span-3 bg-[#181818] border border-emerald-500/30 rounded-xl p-4 space-y-2.5 mt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span>লাইভ লাভ ও স্টক হিসাব ক্যালকুলেটর (Live Profit Breakdown)</span>
                </span>
                <span className="text-[11px] text-emerald-400 font-mono font-bold bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-800/40">
                  মার্জিন:{" "}
                  {(
                    ((offerPrice ? parseFloat(offerPrice) : parseFloat(regularPrice) || 0) > 0
                      ? (((offerPrice ? parseFloat(offerPrice) : parseFloat(regularPrice) || 0) -
                          (parseFloat(actualPurchaseCost) || 0)) /
                          (offerPrice ? parseFloat(offerPrice) : parseFloat(regularPrice) || 0)) *
                        100
                      : 0)
                  ).toFixed(1)}
                  %
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="bg-[#111111] p-3 rounded-lg border border-[#292929]">
                  <span className="text-[10px] text-[#A1A1AA] block">প্রতি ১ পিসে লাভ (Unit Profit)</span>
                  <span
                    className={`text-base font-bold font-mono ${
                      (offerPrice ? parseFloat(offerPrice) : parseFloat(regularPrice) || 0) -
                        (parseFloat(actualPurchaseCost) || 0) >=
                      0
                        ? "text-emerald-400"
                        : "text-red-400"
                    }`}
                  >
                    {formatBDT(
                      (offerPrice ? parseFloat(offerPrice) : parseFloat(regularPrice) || 0) -
                        (parseFloat(actualPurchaseCost) || 0)
                    )}
                  </span>
                </div>

                <div className="bg-[#111111] p-3 rounded-lg border border-[#292929]">
                  <span className="text-[10px] text-[#A1A1AA] block">মোট ভ্যারিয়েন্ট স্টক</span>
                  <span className="text-base font-bold font-mono text-white">
                    {variants.reduce((sum, v) => sum + (parseInt(String(v.stockQuantity), 10) || 0), 0)} টি
                  </span>
                </div>

                <div className="bg-[#111111] p-3 rounded-lg border border-[#292929]">
                  <span className="text-[10px] text-[#A1A1AA] block">স্টকের মোট ক্রয়মূল্য</span>
                  <span className="text-base font-bold font-mono text-[#A1A1AA]">
                    {formatBDT(
                      (parseFloat(actualPurchaseCost) || 0) *
                        variants.reduce((sum, v) => sum + (parseInt(String(v.stockQuantity), 10) || 0), 0)
                    )}
                  </span>
                </div>

                <div className="bg-[#111111] p-3 rounded-lg border border-emerald-500/40">
                  <span className="text-[10px] text-emerald-300 font-medium block">সব বিক্রি হলে মোট লাভ</span>
                  <span
                    className={`text-base font-bold font-mono ${
                      ((offerPrice ? parseFloat(offerPrice) : parseFloat(regularPrice) || 0) -
                        (parseFloat(actualPurchaseCost) || 0)) *
                        variants.reduce((sum, v) => sum + (parseInt(String(v.stockQuantity), 10) || 0), 0) >=
                      0
                        ? "text-emerald-400"
                        : "text-red-400"
                    }`}
                  >
                    {formatBDT(
                      ((offerPrice ? parseFloat(offerPrice) : parseFloat(regularPrice) || 0) -
                        (parseFloat(actualPurchaseCost) || 0)) *
                        variants.reduce((sum, v) => sum + (parseInt(String(v.stockQuantity), 10) || 0), 0)
                    )}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-[#71717A] pt-1">
                💡 <strong className="text-white">হিসাব ব্যাখ্যা:</strong> ১টি বিক্রি করলে লাভ হবে{" "}
                {formatBDT(
                  (offerPrice ? parseFloat(offerPrice) : parseFloat(regularPrice) || 0) -
                    (parseFloat(actualPurchaseCost) || 0)
                )}
                । আর স্টকে থাকা{" "}
                {variants.reduce((sum, v) => sum + (parseInt(String(v.stockQuantity), 10) || 0), 0)} টি সম্পূর্ণ বিক্রি
                হলে সর্বমোট স্টক লাভ হবে{" "}
                {formatBDT(
                  ((offerPrice ? parseFloat(offerPrice) : parseFloat(regularPrice) || 0) -
                    (parseFloat(actualPurchaseCost) || 0)) *
                    variants.reduce((sum, v) => sum + (parseInt(String(v.stockQuantity), 10) || 0), 0)
                )}
                ।
              </p>
            </div>
          </div>
        </div>

        {/* 4. Product Variants & Stock (Section 6.1 & 6.2: একই পণ্যের একাধিক ভ্যারিয়েন্ট) */}
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#292929] pb-3">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
                ভ্যারিয়েন্ট ও ইনভেন্টরি স্টক (Variants & Stock)
              </h2>
              <p className="text-xs text-[#71717A]">
                প্রতিটি ভ্যারিয়েন্টের সাইজ, রং, স্টক ও আলাদা SKU যুক্ত করুন
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddVariant}
              className="px-3 py-1.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-semibold text-emerald-400 rounded-xl transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>ভ্যারিয়েন্ট যোগ করুন</span>
            </button>
          </div>

          <div className="space-y-3">
            {variants.map((v, idx) => (
              <div
                key={idx}
                className="bg-[#181818] border border-[#292929] rounded-xl p-3.5 grid grid-cols-2 sm:grid-cols-6 gap-3 items-center text-xs"
              >
                {/* Color */}
                <div>
                  <label className="text-[10px] text-[#71717A] block">রং (Color)</label>
                  <input
                    type="text"
                    value={v.color}
                    onChange={(e) => handleUpdateVariant(idx, "color", e.target.value)}
                    placeholder="Jet Black"
                    className="w-full bg-[#111111] border border-[#292929] rounded-lg p-1.5 text-white"
                  />
                </div>

                {/* Size */}
                <div>
                  <label className="text-[10px] text-[#71717A] block">সাইজ (Size)</label>
                  <input
                    type="text"
                    value={v.size}
                    onChange={(e) => handleUpdateVariant(idx, "size", e.target.value)}
                    placeholder="M (40), L (42)"
                    className="w-full bg-[#111111] border border-[#292929] rounded-lg p-1.5 text-white"
                  />
                </div>

                {/* SKU */}
                <div>
                  <label className="text-[10px] text-[#71717A] block">SKU (ঐচ্ছিক)</label>
                  <input
                    type="text"
                    value={v.sku}
                    onChange={(e) => handleUpdateVariant(idx, "sku", e.target.value)}
                    placeholder="ZQ-001"
                    className="w-full bg-[#111111] border border-[#292929] rounded-lg p-1.5 text-white font-mono"
                  />
                </div>

                {/* Stock Quantity */}
                <div>
                  <label className="text-[10px] text-[#71717A] block">স্টক পরিমাণ</label>
                  <input
                    type="number"
                    value={v.stockQuantity}
                    onChange={(e) => handleUpdateVariant(idx, "stockQuantity", e.target.value)}
                    className="w-full bg-[#111111] border border-[#292929] rounded-lg p-1.5 text-white font-mono font-bold"
                  />
                </div>

                {/* Variant Purchase Cost */}
                <div>
                  <label className="text-[10px] text-emerald-400 block">ভ্যারিয়েন্ট ক্রয়মূল্য</label>
                  <input
                    type="number"
                    value={v.actualPurchaseCost || ""}
                    onChange={(e) => handleUpdateVariant(idx, "actualPurchaseCost", parseFloat(e.target.value) || 0)}
                    placeholder="ক্রয়মূল্য"
                    className="w-full bg-[#111111] border border-[#292929] rounded-lg p-1.5 text-white font-mono"
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2 pt-3 sm:pt-0 col-span-2 sm:col-span-1">
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      className="p-1.5 text-red-400 hover:bg-red-950/40 rounded transition"
                      title="মুছে ফেলুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Status & Publishing Toggles */}
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-[#292929] pb-3">
            স্ট্যাটাস ও প্রকাশনা সেটিংস (Status & Publication)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Available Toggle */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#181818] border border-[#292929]">
              <div>
                <span className="text-xs font-bold text-white block">
                  Product Availability (উপলব্ধতা)
                </span>
                <span className="text-[11px] text-[#71717A]">
                  ON থাকলে পণ্যটি শপে দৃশ্যমান ও বিক্রয়যোগ্য থাকবে
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsAvailable(!isAvailable)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  isAvailable ? "bg-emerald-500 text-black" : "bg-[#292929] text-[#71717A]"
                }`}
              >
                {isAvailable ? "ON (সক্রিয়)" : "OFF (নিষ্ক্রিয়)"}
              </button>
            </div>

            {/* Featured Toggle */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#181818] border border-[#292929]">
              <div>
                <span className="text-xs font-bold text-white block">
                  Featured Product (ফিচার্ড কালেকশন)
                </span>
                <span className="text-[11px] text-[#71717A]">
                  হোমপেজের ফিচার্ড সেকশনে প্রদর্শন করতে চাইলে চালু করুন
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsFeatured(!isFeatured)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  isFeatured ? "bg-amber-400 text-black" : "bg-[#292929] text-[#71717A]"
                }`}
              >
                {isFeatured ? "Featured" : "Regular"}
              </button>
            </div>

            {/* Bestseller Toggle */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#181818] border border-[#292929] sm:col-span-2">
              <div>
                <span className="text-xs font-bold text-white block">
                  Bestseller Product (সর্বাধিক বিক্রিত পণ্য)
                </span>
                <span className="text-[11px] text-[#71717A]">
                  হোমপেজের Bestsellers / সর্বাধিক বিক্রিত সেকশনে দেখাতে চাইলে অন করুন
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsBestseller(!isBestseller)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  isBestseller ? "bg-blue-600 text-white" : "bg-[#292929] text-[#71717A]"
                }`}
              >
                {isBestseller ? "Bestseller (ON)" : "Regular (OFF)"}
              </button>
            </div>

            {/* Auto Image Slideshow Interval Setting */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#181818] border border-[#292929] sm:col-span-2">
              <div>
                <span className="text-xs font-bold text-white block">
                  একাধিক ছবির অটো স্লাইডশো সময় (Auto Photo Switcher)
                </span>
                <span className="text-[11px] text-[#71717A]">
                  ওয়েবসাইটে একাধিক ছবি থাকলে কত সেকেন্ড পর পর স্বয়ংক্রিয়ভাবে ছবি পরিবর্তন হবে
                </span>
              </div>
              <select
                value={slideshowInterval}
                onChange={(e) => setSlideshowInterval(parseInt(e.target.value, 10))}
                className="bg-[#111111] border border-[#333333] text-xs font-bold text-white rounded-xl px-3 py-2 outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value={1500}>১.৫ সেকেন্ড (1500ms)</option>
                <option value={3000}>৩ সেকেন্ড (3000ms - ডিফল্ট)</option>
                <option value={5000}>৫ সেকেন্ড (5000ms)</option>
                <option value={10000}>১০ সেকেন্ড (10s)</option>
                <option value={15000}>১৫ সেকেন্ড (15s)</option>
                <option value={30000}>৩০ সেকেন্ড (30s)</option>
                <option value={60000}>১ মিনিট (60s)</option>
                <option value={90000}>দেড় মিনিট / ৯০ সেকেন্ড (90s)</option>
                <option value={120000}>২ মিনিট (120s)</option>
                <option value={0}>অটো পরিবর্তন বন্ধ (Off)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#181818]">
          <Link
            href="/admin/products"
            className="px-5 py-3 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-medium text-white rounded-xl transition"
          >
            বাতিল
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs sm:text-sm rounded-xl transition shadow-lg disabled:opacity-50"
          >
            {submitting ? "পণ্য সংরক্ষিত হচ্ছে..." : "Save Product (পণ্য সংরক্ষণ করুন)"}
          </button>
        </div>
      </form>
    </div>
  );
}
