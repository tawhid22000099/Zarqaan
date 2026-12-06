"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Edit2, Trash2, Layers, AlertCircle, ArrowLeft, ArrowUpRight, CheckCircle2, Image as ImageIcon, Upload } from "lucide-react";

interface ProductGroupItem {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  coverImage?: string | null;
  displayOrder: number;
  isActive: boolean;
  _count: { products: number };
}

export default function AdminGroupsPage() {
  const [groups, setGroups] = useState<ProductGroupItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal / Form state
  const [showModal, setShowModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState<ProductGroupItem | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete confirmation
  const [deletingGroup, setDeletingGroup] = useState<ProductGroupItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seedDefaults: true }),
      });
      if (res.ok) {
        loadGroups();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSeeding(false);
    }
  };

  const loadGroups = () => {
    fetch("/api/groups?all=true")
      .then((res) => {
        if (res.status === 401) {
          window.location.href = "/admin/login";
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (data?.groups) {
          setGroups(data.groups);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleCoverFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setFormError(null);

    const formData = new FormData();
    formData.append("files", file);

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

      if (data.urls && data.urls[0]) {
        setCoverImage(data.urls[0]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload error";
      setFormError(msg);
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  const openCreateModal = () => {
    setEditingGroup(null);
    setName("");
    setDescription("");
    setCoverImage("");
    setDisplayOrder(groups.length + 1);
    setIsActive(true);
    setFormError(null);
    setShowModal(true);
  };

  const openEditModal = (group: ProductGroupItem) => {
    setEditingGroup(group);
    setName(group.name);
    setDescription(group.description || "");
    setCoverImage(group.coverImage || "");
    setDisplayOrder(group.displayOrder);
    setIsActive(group.isActive);
    setFormError(null);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError("Group name is required");
      return;
    }

    setSaving(true);
    setFormError(null);

    try {
      const url = editingGroup ? `/api/groups/${editingGroup.id}` : "/api/groups";
      const method = editingGroup ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          coverImage: coverImage.trim() || null,
          displayOrder,
          isActive,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save group");
      }

      setShowModal(false);
      loadGroups();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error saving group";
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingGroup) return;

    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/groups/${deletingGroup.id}`, { method: "DELETE" });
      if (res.ok) {
        setDeletingGroup(null);
        loadGroups();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#181818] pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-2 rounded-xl bg-[#111111] border border-[#292929] text-[#A1A1AA] hover:text-white"
            title="পণ্য তালিকায় ফিরে যান"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight flex items-center gap-2">
              <Layers className="w-6 h-6 text-emerald-400" />
              Group Management (গ্রুপ ব্যবস্থাপনা)
            </h1>
            <p className="text-xs text-[#71717A] mt-0.5">
              পোশাকের ক্যাটেগরি ও গ্রুপ তৈরি, সম্পাদনা ও স্ট্যাটাস পরিচালনা
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          <button
            onClick={handleSeedDefaults}
            disabled={seeding}
            className="px-3.5 py-2.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-semibold text-white rounded-xl transition flex items-center gap-1.5 disabled:opacity-50"
            title="T-Shirts, Hoodies, Caps, Backpacks ডিফল্ট গ্রুপ তৈরি করুন"
          >
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>{seeding ? "তৈরি হচ্ছে..." : "ডিফল্ট ফ্যাশন গ্রুপ তৈরি করুন"}</span>
          </button>

          <button
            onClick={openCreateModal}
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন গ্রুপ তৈরি করুন</span>
          </button>
        </div>
      </div>

      {/* Groups Grid */}
      {loading ? (
        <div className="py-20 text-center text-[#A1A1AA]">লোড হচ্ছে...</div>
      ) : groups.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group) => (
            <div
              key={group.id}
              className="bg-[#111111] border border-[#292929] rounded-2xl overflow-hidden hover:border-[#3f3f46] transition flex flex-col justify-between"
            >
              <div>
                {/* Cover Preview */}
                <div className="relative aspect-[16/9] bg-[#181818] overflow-hidden">
                  {group.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={group.coverImage}
                      alt={group.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#3f3f46]">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}

                  {/* Status Badge */}
                  <span
                    className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      group.isActive
                        ? "bg-emerald-950/80 text-emerald-300 border border-emerald-700"
                        : "bg-red-950/80 text-red-300 border border-red-700"
                    }`}
                  >
                    {group.isActive ? "সক্রিয় (Active)" : "নিষ্ক্রিয় (Inactive)"}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#71717A]">
                    <span>ক্রম: #{group.displayOrder}</span>
                    <span className="font-semibold text-white">
                      {group._count.products} টি পণ্য
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white font-serif">{group.name}</h3>
                  <p className="text-xs text-[#A1A1AA] line-clamp-2">
                    {group.description || "কোনো বিবরণ প্রদান করা হয়নি"}
                  </p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 bg-[#181818]/60 border-t border-[#181818] flex items-center justify-between gap-2">
                <Link
                  href={`/admin/products?group=${group.id}`}
                  className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-medium"
                >
                  <span>পণ্যসমূহ দেখুন</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(group)}
                    className="p-2 text-[#A1A1AA] hover:text-white hover:bg-[#222222] rounded-lg transition"
                    title="সম্পাদনা করুন"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeletingGroup(group)}
                    className="p-2 text-[#71717A] hover:text-red-400 hover:bg-red-950/30 rounded-lg transition"
                    title="ডিলিট করুন"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-3">
          <Layers className="w-10 h-10 text-[#3f3f46] mx-auto" />
          <h2 className="text-base font-bold text-white">কোনো গ্রুপ তৈরি করা হয়নি</h2>
          <button
            onClick={openCreateModal}
            className="px-5 py-2 rounded-full bg-white text-black font-semibold text-xs"
          >
            প্রথম গ্রুপ তৈরি করুন
          </button>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-[#292929] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white font-serif border-b border-[#292929] pb-3">
              {editingGroup ? "গ্রুপ সম্পাদনা করুন (Edit Group)" : "নতুন গ্রুপ তৈরি করুন (New Group)"}
            </h3>

            {formError && (
              <div className="p-3 bg-red-950/40 border border-red-800 text-red-300 rounded-lg text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">Group Name *</label>
                <input
                  type="text"
                  placeholder="যেমনঃ Panjabi Collection, Executive Shirts"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">Group Description</label>
                <textarea
                  rows={2}
                  placeholder="গ্রুপের বিবরণ ও বৈশিষ্ট্য..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Group Cover Image Direct Upload Only (No URL) */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#A1A1AA]">
                  Group Cover Image (গ্রুপের কভার ছবি)
                </label>

                {!coverImage ? (
                  <div className="border-2 border-dashed border-[#292929] hover:border-emerald-500/50 rounded-2xl p-5 text-center transition bg-[#181818]/60">
                    <input
                      type="file"
                      id="groupCoverFileInput"
                      accept="image/jpeg,image/png,image/webp,image/jpg"
                      onChange={handleCoverFileUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                    <label
                      htmlFor="groupCoverFileInput"
                      className="cursor-pointer flex flex-col items-center justify-center space-y-2"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#111111] border border-[#292929] flex items-center justify-center text-emerald-400">
                        {uploadingImage ? (
                          <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Upload className="w-5 h-5" />
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs font-semibold text-white block">
                          {uploadingImage ? "ছবি আপলোড হচ্ছে..." : "ডিভাইস বা কম্পিউটার থেকে ছবি আপলোড করুন"}
                        </span>
                        <span className="text-[11px] text-[#71717A] block">
                          JPG, PNG, WEBP (কভার ছবির সাইজ সর্বোচ্চ ৫ MB)
                        </span>
                      </div>
                      <span className="px-3 py-1.5 bg-white text-black text-[11px] font-bold rounded-lg hover:bg-zinc-200 transition mt-1 inline-block">
                        ছবি নির্বাচন করুন
                      </span>
                    </label>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-[#292929] bg-[#0A0A0A] group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverImage}
                        alt="Group Cover Preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2 bg-emerald-950/80 border border-emerald-600 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>ছবি আপলোড সম্পন্ন</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-0.5">
                      <label className="cursor-pointer text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" />
                        <span>অন্য ছবি আপলোড করে পরিবর্তন করুন</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/jpg"
                          onChange={handleCoverFileUpload}
                          disabled={uploadingImage}
                          className="hidden"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          const removed = coverImage;
                          setCoverImage("");
                          if (removed) {
                            fetch("/api/uploads", {
                              method: "DELETE",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ url: removed }),
                            }).catch(() => {});
                          }
                        }}
                        className="text-xs text-red-400 hover:text-red-300 font-medium flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>ছবি মুছুন</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Display Order</label>
                  <input
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(parseInt(e.target.value, 10) || 0)}
                    className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#A1A1AA]">Status Toggle</label>
                  <button
                    type="button"
                    onClick={() => setIsActive(!isActive)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      isActive
                        ? "bg-emerald-950/60 text-emerald-300 border border-emerald-700"
                        : "bg-red-950/60 text-red-300 border border-red-700"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isActive ? "Active (সক্রিয়)" : "Inactive (নিষ্ক্রিয়)"}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-[#181818]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                  className="flex-1 py-2.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-medium text-white rounded-xl"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 bg-white hover:bg-[#E4E4E7] text-black text-xs font-bold rounded-xl transition disabled:opacity-50"
                >
                  {saving ? "সংরক্ষণ হচ্ছে..." : "Save Group"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingGroup && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-[#292929] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertCircle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-base font-bold text-white">
                &apos;{deletingGroup.name}&apos; গ্রুপটি ডিলিট করতে চান?
              </h3>
            </div>

            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Section 6.1 এর নিয়ম অনুযায়ী, গ্রুপ ডিলিট করলে এর অধীনস্থ {deletingGroup._count.products} টি পণ্য এবং পুরোনো অর্ডারের তথ্য অক্ষত থাকবে। পণ্যগুলো স্বয়ংক্রিয়ভাবে Standalone Products হিসেবে সংরক্ষিত থাকবে।
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setDeletingGroup(null)}
                disabled={deleteLoading}
                className="flex-1 py-2.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-medium text-white rounded-xl"
              >
                বাতিল
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteLoading}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-xs font-bold text-white rounded-xl transition disabled:opacity-50"
              >
                {deleteLoading ? "ডিলিট হচ্ছে..." : "হ্যাঁ, ডিলিট করুন"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
