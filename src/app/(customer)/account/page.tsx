"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Package, MapPin, Phone, LogOut, CheckCircle2, ChevronRight } from "lucide-react";
import { formatBDT, formatDhakaDateOnly } from "@/lib/format";

interface CustomerProfile {
  id: string;
  phone: string;
  fullName?: string | null;
  address?: string | null;
  altPhone?: string | null;
  createdAt: string;
  orders: Array<{
    id: string;
    orderNumber: string;
    status: string;
    customerFacingStatus: string;
    totalAmount: number;
    createdAt: string;
  }>;
}

export default function AccountPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Edit profile state
  const [fullName, setFullName] = useState("");
  const [address, setAddress] = useState("");
  const [altPhone, setAltPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    fetch("/api/auth/customer/me")
      .then((res) => {
        if (!res.ok) {
          router.replace("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.customer) {
          setProfile(data.customer);
          setFullName(data.customer.fullName || "");
          setAddress(data.customer.address || "");
          setAltPhone(data.customer.altPhone || "");
        }
      })
      .catch(() => router.replace("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch("/api/auth/customer/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, address, altPhone }),
      });

      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/customer/logout", { method: "POST" });
    window.location.href = "/";
  };

  if (loading || !profile) {
    return (
      <div className="max-w-md mx-auto py-20 text-center text-[#A1A1AA] space-y-3">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm">অ্যাকাউন্ট লোড হচ্ছে...</p>
      </div>
    );
  }

  const totalOrders = profile.orders.length;
  const recentOrders = profile.orders.slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header Profile Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#181818] pb-6">
        <div className="flex items-center gap-4">
          <div className="badge-3d w-14 h-14 rounded-2xl bg-[#111111] border border-[#292929] flex items-center justify-center text-emerald-400 font-bold text-xl shadow-lg">
            {profile.fullName ? profile.fullName.charAt(0).toUpperCase() : <User className="w-7 h-7" />}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-white">
              {profile.fullName || "সম্মানিত গ্রাহক"}
            </h1>
            <p className="text-xs text-[#A1A1AA] font-mono mt-0.5">
              +{profile.phone}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="btn-3d self-start sm:self-auto px-4 py-2 bg-[#181818] hover:bg-red-950/40 border border-[#292929] hover:border-red-800 text-xs text-[#A1A1AA] hover:text-red-400 rounded-xl transition flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          <span>লগআউট করুন</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Orders Overview (col-span-2) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-serif font-bold text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-emerald-400" />
              আমার অর্ডারসমূহ ({totalOrders})
            </h2>
            {totalOrders > 0 && (
              <Link
                href="/account/orders"
                className="text-xs text-emerald-400 hover:underline flex items-center gap-1"
              >
                <span>সবগুলো অর্ডার দেখুন</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          {recentOrders.length > 0 ? (
            <div className="space-y-3">
              {recentOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="card-3d-lift bg-[#111111] border border-[#292929] p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-[#3f3f46] transition shadow-md"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-white">
                        {ord.orderNumber}
                      </span>
                      <span className="badge-3d text-[10px] bg-[#181818] border border-[#292929] px-2 py-0.5 rounded text-[#A1A1AA]">
                        {formatDhakaDateOnly(ord.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-emerald-400 font-medium">
                      স্ট্যাটাস: {ord.customerFacingStatus}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-[#181818]">
                    <span className="font-bold text-sm text-white">
                      {formatBDT(ord.totalAmount)}
                    </span>
                    <Link
                      href={`/account/orders/${ord.id}`}
                      className="btn-3d px-3 py-1.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs text-white rounded-lg transition"
                    >
                      বিস্তারিত
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-3">
              <Package className="w-10 h-10 text-[#3f3f46] mx-auto" />
              <p className="text-xs text-[#A1A1AA]">আপনি এখনো কোনো অর্ডার করেননি।</p>
              <Link
                href="/products"
                className="inline-block px-4 py-2 rounded-full bg-white text-black font-semibold text-xs hover:bg-[#E4E4E7]"
              >
                পোশাক কালেকশন দেখুন
              </Link>
            </div>
          )}
        </div>

        {/* Right: Profile Edit Form */}
        <div className="lg:col-span-1 space-y-4">
          <form
            onSubmit={handleSaveProfile}
            className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4 shadow-lg"
          >
            <h2 className="text-base font-serif font-bold text-white border-b border-[#292929] pb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-400" />
              প্রোফাইল আপডেট
            </h2>

            {saveSuccess && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>তথ্য সফলভাবে সংরক্ষিত হয়েছে!</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">পূর্ণ নাম</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="আপনার নাম"
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">বিকল্প ফোন নম্বর</label>
              <div className="relative">
                <input
                  type="tel"
                  value={altPhone}
                  onChange={(e) => setAltPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full bg-[#181818] border border-[#292929] rounded-xl py-2.5 pl-8 pr-3 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
                <Phone className="w-3.5 h-3.5 text-[#71717A] absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">ডিফল্ট ডেলিভারি ঠিকানা</label>
              <div className="relative">
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="বাড়ি, রোড, এলাকা, জেলা..."
                  className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
                <MapPin className="w-3.5 h-3.5 text-[#71717A] absolute right-2.5 top-3" />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-3d btn-3d-shine w-full py-2.5 bg-white text-black font-semibold text-xs rounded-xl hover:bg-[#E4E4E7] transition shadow-md disabled:opacity-50"
            >
              {saving ? "সংরক্ষণ হচ্ছে..." : "তথ্য আপডেট করুন"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
