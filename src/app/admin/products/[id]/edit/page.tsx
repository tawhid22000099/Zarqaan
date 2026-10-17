"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Upload,
  Plus,
  Trash2,
  AlertCircle,
  Save,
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

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = use(params);

  const [groups, setGroups] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [groupId, setGroupId] = useState("none");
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

  // Images state
  const [images, setImages] = useState<ImageItem[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [manualImageUrl, setManualImageUrl] = useState("");

  // Variants state
  const [variants, setVariants] = useState<VariantItem[]>([]);

  // Load product and groups
  useEffect(() => {
    Promise.all([
      fetch("/api/groups?all=true").then((res) => (res.ok ? res.json() : null)),
      fetch(`/api/products/${id}`).then((res) => (res.ok ? res.json() : null)),
    ])
      .then(([groupData, prodData]) => {
        if (groupData?.groups) setGroups(groupData.groups);

        if (prodData?.product) {
          const p = prodData.product;
          setName(p.name);
          setGroupId(p.groupId || "none");
          setDescription(p.description || "");
          setFabric(p.fabric || "");
          setRegularPrice(String(p.regularPrice));
          setOfferPrice(p.offerPrice !== null && p.offerPrice !== undefined ? String(p.offerPrice) : "");
          setActualPurchaseCost(String(p.actualPurchaseCost || 0));
          setSku(p.sku || "");
          setBrand(p.brand || "ZARQAAN");
          setTags(p.tags || "");
          setWeight(p.weight || "");
          setIsAvailable(p.isAvailable);
          setIsFeatured(p.isFeatured);
          setImages(p.images || []);
          setVariants(p.variants || []);
        } else {
          setErrorMessage("Product not found");
        }
      })
      .catch((err) => {
        console.error(err);
        setErrorMessage("Failed to load product data");
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Handle image upload from computer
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

  const handleSetPrimary = (index: number) => {
    setImages((prev) =>
      prev.map((img, idx) => ({
        ...img,
        isPrimary: idx === index,
      }))
    );
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => {
      const filtered = prev.filter((_, idx) => idx !== index);
      if (filtered.length > 0 && !filtered.some((img) => img.isPrimary)) {
        filtered[0].isPrimary = true;
      }
      return filtered;
    });
  };

  const handleAddVariant = () => {
    const reg = parseFloat(regularPrice) || 0;
    const off = offerPrice ? parseFloat(offerPrice) : null;
    const cost = parseFloat(actualPurchaseCost) || 0;

    setVariants((prev) => [
      ...prev,
      {
        sku: `${sku || "ZQ"}-V${prev.length + 1}`,
        color: "Standard",
        size: "L (42)",
        regularPrice: reg,
        offerPrice: off,
        actualPurchaseCost: cost,
        stockQuantity: 10,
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

  // Submit Update
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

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
      setErrorMessage("At least one product image is required");
      return;
    }

    setSubmitting(true);
    try {
      const cost = parseFloat(actualPurchaseCost) || 0;

      const payload = {
        name: name.trim(),
        groupId: groupId === "none" ? null : groupId,
        description: description.trim(),
        fabric: fabric.trim() || null,
        regularPrice: reg,
        offerPrice: off,
        actualPurchaseCost: cost,
        brand: brand.trim() || "ZARQAAN",
        tags: tags.trim() || null,
        weight: weight.trim() || null,
        isAvailable,
        isFeatured,
        images,
        variants,
      };

      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update product");
      }

      router.push("/admin/products");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error updating product";
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-[#A1A1AA]">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs">পণ্যের তথ্য লোড হচ্ছে...</p>
      </div>
    );
  }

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
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
            পণ্য সম্পাদনা (Edit Product)
          </h1>
          <p className="text-xs text-[#71717A] mt-0.5">
            পণ্যের তথ্য, ছবি, ভ্যারিয়েন্ট ও ক্রয়মূল্য হালনাগাদ করুন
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
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-[#A1A1AA]">Product Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">Group Selection</label>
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

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">Fabric বা Material</label>
              <input
                type="text"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-[#A1A1AA]">Product Description *</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
                required
              />
            </div>
          </div>
        </div>

        {/* 2. Multiple Images */}
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#292929] pb-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              পণ্যের ছবিসমূহ ({images.length})
            </h2>
            <label className="px-3 py-1.5 bg-white text-black font-semibold text-xs rounded-xl cursor-pointer hover:bg-[#E4E4E7]">
              <span>{uploadingImage ? "আপলোড হচ্ছে..." : "নতুন ছবি আপলোড"}</span>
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

          <div className="flex items-center gap-2">
            <input
              type="url"
              placeholder="অথবা নতুন ছবির URL দিন..."
              value={manualImageUrl}
              onChange={(e) => setManualImageUrl(e.target.value)}
              className="flex-1 bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddManualUrl}
              className="px-4 py-2.5 bg-[#292929] hover:bg-[#3f3f46] text-white text-xs rounded-xl"
            >
              যোগ করুন
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 pt-2">
            {images.map((img, idx) => (
              <div
                key={idx}
                className={`relative aspect-[3/4] rounded-xl overflow-hidden border-2 bg-[#181818] group ${
                  img.isPrimary ? "border-emerald-500 shadow-md" : "border-[#292929]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.alt} className="w-full h-full object-cover object-top" />

                {img.isPrimary && (
                  <span className="absolute top-1.5 left-1.5 bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                    Primary
                  </span>
                )}

                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col justify-between p-2">
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="self-end p-1 text-red-400 bg-black/80 rounded hover:bg-red-950"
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
        </div>

        {/* 3. Pricing & Purchase Cost */}
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-[#292929] pb-3">
            মূল্য ও আসল ক্রয়মূল্য (Pricing & Purchase Cost)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">Regular Price (৳ BDT) *</label>
              <input
                type="number"
                value={regularPrice}
                onChange={(e) => setRegularPrice(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">Offer Price (৳ BDT - ঐচ্ছিক)</label>
              <input
                type="number"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div className="space-y-1.5 bg-emerald-950/20 border border-emerald-900/40 p-3 rounded-xl">
              <label className="text-xs font-bold text-emerald-400">
                Actual Purchase Cost (আসল ক্রয়মূল্য)
              </label>
              <input
                type="number"
                value={actualPurchaseCost}
                onChange={(e) => setActualPurchaseCost(e.target.value)}
                className="w-full bg-[#111111] border border-[#292929] rounded-lg p-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
                required
              />
            </div>
          </div>
        </div>

        {/* 4. Variants */}
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#292929] pb-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              ভ্যারিয়েন্ট ও ইনভেন্টরি স্টক
            </h2>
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
                <div>
                  <label className="text-[10px] text-[#71717A] block">রং (Color)</label>
                  <input
                    type="text"
                    value={v.color}
                    onChange={(e) => handleUpdateVariant(idx, "color", e.target.value)}
                    className="w-full bg-[#111111] border border-[#292929] rounded-lg p-1.5 text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-[#71717A] block">সাইজ (Size)</label>
                  <input
                    type="text"
                    value={v.size}
                    onChange={(e) => handleUpdateVariant(idx, "size", e.target.value)}
                    className="w-full bg-[#111111] border border-[#292929] rounded-lg p-1.5 text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-[#71717A] block">SKU</label>
                  <input
                    type="text"
                    value={v.sku}
                    onChange={(e) => handleUpdateVariant(idx, "sku", e.target.value)}
                    className="w-full bg-[#111111] border border-[#292929] rounded-lg p-1.5 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-[#71717A] block">স্টক পরিমাণ</label>
                  <input
                    type="number"
                    value={v.stockQuantity}
                    onChange={(e) => handleUpdateVariant(idx, "stockQuantity", e.target.value)}
                    className="w-full bg-[#111111] border border-[#292929] rounded-lg p-1.5 text-white font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-emerald-400 block">ভ্যারিয়েন্ট ক্রয়মূল্য</label>
                  <input
                    type="number"
                    value={v.actualPurchaseCost || ""}
                    onChange={(e) => handleUpdateVariant(idx, "actualPurchaseCost", parseFloat(e.target.value) || 0)}
                    className="w-full bg-[#111111] border border-[#292929] rounded-lg p-1.5 text-white font-mono"
                  />
                </div>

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

        {/* 5. Status Settings */}
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-[#292929] pb-3">
            স্ট্যাটাস সেটিংস
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#181818] border border-[#292929]">
              <div>
                <span className="text-xs font-bold text-white block">Product Availability</span>
                <span className="text-[11px] text-[#71717A]">ON থাকলে পণ্যটি কেনা যাবে</span>
              </div>
              <button
                type="button"
                onClick={() => setIsAvailable(!isAvailable)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  isAvailable ? "bg-emerald-500 text-black" : "bg-[#292929] text-[#71717A]"
                }`}
              >
                {isAvailable ? "ON" : "OFF"}
              </button>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#181818] border border-[#292929]">
              <div>
                <span className="text-xs font-bold text-white block">Featured Product</span>
                <span className="text-[11px] text-[#71717A]">ফিচার্ড কালেকশনে প্রদর্শন</span>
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
          </div>
        </div>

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
            className="px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs sm:text-sm rounded-xl transition shadow-lg flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? "সংরক্ষণ হচ্ছে..." : "আপডেট সংরক্ষণ করুন"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
