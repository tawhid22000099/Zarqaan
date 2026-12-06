"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { formatBDT, formatDhakaDateOnly } from "@/lib/format";
import {
  Users,
  Search,
  Phone,
  Calendar,
  Package,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  ExternalLink,
} from "lucide-react";

interface UserItem {
  id: string;
  phone: string;
  fullName: string;
  address: string;
  altPhone?: string | null;
  isSuspended: boolean;
  createdAt: string;
  totalOrders: number;
  successfulOrders: number;
  pendingOrders: number;
  rejectedOrders: number;
  canceledOrders: number;
  totalOrderValue: number;
  realizedRevenue: number;
  orderedProducts: string[];
  orderedGroups: string[];
  lastOrderDate?: string | null;
  orders: Array<{
    id: string;
    orderNumber: string;
    totalAmount: number;
    status: string;
    customerFacingStatus: string;
    createdAt: string;
    itemCount: number;
  }>;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users?search=${encodeURIComponent(query.trim())}`);
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Handle Suspend / Reactivate (Section 8)
  const handleToggleSuspend = async (user: UserItem) => {
    setUpdatingId(user.id);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: user.id,
          isSuspended: !user.isSuspended,
        }),
      });

      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, isSuspended: !user.isSuspended } : u))
        );
        if (selectedUser?.id === user.id) {
          setSelectedUser((prev) => (prev ? { ...prev, isSuspended: !user.isSuspended } : null));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#181818] pb-6">
        <div>
          <span className="text-xs text-emerald-400 font-semibold uppercase tracking-widest">
            কাস্টমার ডিরেক্টরি
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight mt-1 flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-400" />
            My Users (নিবন্ধিত গ্রাহকবৃন্দ)
          </h1>
          <p className="text-xs text-[#71717A] mt-0.5">
            স্বয়ংক্রিয়ভাবে নিবন্ধিত গ্রাহকদের প্রোফাইল, লাইফটাইম অর্ডার ভ্যালু ও হিস্ট্রি
          </p>
        </div>

        <button
          onClick={loadUsers}
          className="p-2.5 bg-[#111111] hover:bg-[#181818] border border-[#292929] text-[#A1A1AA] hover:text-white rounded-xl transition self-start sm:self-auto flex items-center gap-2 text-xs"
        >
          <RefreshCw className="w-4 h-4" />
          <span>রিফ্রেশ</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="bg-[#111111] border border-[#292929] rounded-2xl p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="গ্রাহকের নাম, মোবাইল নম্বর বা ঠিকানা দিয়ে সার্চ করুন..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-[#71717A] focus:outline-none"
          />
          <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Users Grid / Cards */}
      {loading ? (
        <div className="py-20 text-center text-[#A1A1AA]">লোড হচ্ছে...</div>
      ) : users.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((user) => (
            <div
              key={user.id}
              className={`bg-[#111111] border rounded-2xl p-5 hover:border-[#3f3f46] transition flex flex-col justify-between space-y-4 shadow-lg ${
                user.isSuspended ? "border-red-900/50 bg-red-950/10" : "border-[#292929]"
              }`}
            >
              <div className="space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white font-serif">{user.fullName}</h3>
                    <p className="text-xs text-[#A1A1AA] font-mono flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-[#71717A]" />
                      +{user.phone}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      user.isSuspended
                        ? "bg-red-950 text-red-300 border border-red-800"
                        : "bg-emerald-950 text-emerald-300 border border-emerald-800"
                    }`}
                  >
                    {user.isSuspended ? "Suspended" : "Active"}
                  </span>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-2 bg-[#181818] p-3 rounded-xl text-xs">
                  <div>
                    <span className="text-[#71717A] text-[10px] block">মোট অর্ডার</span>
                    <strong className="text-white font-mono">{user.totalOrders} টি</strong>
                  </div>
                  <div>
                    <span className="text-[#71717A] text-[10px] block">সফল অর্ডার</span>
                    <strong className="text-emerald-400 font-mono">{user.successfulOrders} টি</strong>
                  </div>
                  <div>
                    <span className="text-[#71717A] text-[10px] block">মোট অর্ডার ভ্যালু</span>
                    <strong className="text-white font-mono">{formatBDT(user.totalOrderValue)}</strong>
                  </div>
                  <div>
                    <span className="text-[#71717A] text-[10px] block">প্রকৃত বিক্রয়মূল্য</span>
                    <strong className="text-emerald-400 font-mono">{formatBDT(user.realizedRevenue)}</strong>
                  </div>
                </div>

                {/* Groups Ordered From */}
                {user.orderedGroups.length > 0 && (
                  <div className="text-[11px] text-[#71717A]">
                    <span>অর্ডারকৃত গ্রুপ: </span>
                    <span className="text-[#A1A1AA] font-medium">{user.orderedGroups.join(", ")}</span>
                  </div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t border-[#181818] flex items-center justify-between gap-2">
                <button
                  onClick={() => setSelectedUser(user)}
                  className="px-3 py-1.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-semibold text-white rounded-lg transition flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5 text-emerald-400" />
                  <span>প্রোফাইল ও অর্ডার</span>
                </button>

                <button
                  onClick={() => handleToggleSuspend(user)}
                  disabled={updatingId === user.id}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    user.isSuspended
                      ? "bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800 text-emerald-300"
                      : "bg-red-950/40 hover:bg-red-900/60 border border-red-800 text-red-300"
                  }`}
                >
                  {user.isSuspended ? "Reactivate" : "Suspend"}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-3">
          <Users className="w-12 h-12 text-[#3f3f46] mx-auto" />
          <h2 className="text-base font-bold text-white">কোনো কাস্টমার পাওয়া যায়নি</h2>
          <p className="text-xs text-[#71717A]">গ্রাহক ওয়েবসাইট থেকে নিবন্ধন করলে স্বয়ংক্রিয়ভাবে এখানে তালিকাভুক্ত হবে।</p>
        </div>
      )}

      {/* CUSTOMER DETAILS & ORDER HISTORY MODAL */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-[#292929] rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-[#292929] pb-4">
              <div>
                <h2 className="text-lg font-serif font-bold text-white">{selectedUser.fullName}</h2>
                <p className="text-xs text-[#A1A1AA] font-mono">মোবাইল: +{selectedUser.phone}</p>
                <p className="text-[11px] text-[#71717A]">
                  অ্যাকাউন্ট তৈরি: {formatDhakaDateOnly(selectedUser.createdAt)}
                </p>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="text-[#71717A] hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            {/* Address */}
            <div className="bg-[#181818] p-3.5 rounded-xl border border-[#292929] text-xs text-[#A1A1AA]">
              <span className="text-[#71717A] text-[11px] block">ডেলিভারি ঠিকানা:</span>
              <span className="text-white">{selectedUser.address}</span>
            </div>

            {/* Complete Orders History */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                অর্ডারের পূর্ণাঙ্গ ইতিহাস ({selectedUser.orders.length})
              </h3>

              {selectedUser.orders.length > 0 ? (
                <div className="space-y-2">
                  {selectedUser.orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3 bg-[#181818] border border-[#292929] rounded-xl flex items-center justify-between text-xs"
                    >
                      <div className="space-y-0.5">
                        <span className="font-mono font-bold text-white">{ord.orderNumber}</span>
                        <p className="text-[10px] text-[#71717A]">
                          {formatDhakaDateOnly(ord.createdAt)} • {ord.itemCount} টি পণ্য
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-emerald-400 font-semibold">{ord.customerFacingStatus}</span>
                        <span className="font-bold text-white">{formatBDT(ord.totalAmount)}</span>
                        <Link
                          href={`/admin/orders/${ord.id}`}
                          className="p-1.5 bg-[#111111] hover:bg-[#222222] border border-[#292929] rounded-lg text-white"
                          title="অর্ডার খুলুন"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#71717A]">কোনো অতীত অর্ডার নেই।</p>
              )}
            </div>

            <div className="pt-2 border-t border-[#181818] flex justify-end">
              <button
                onClick={() => setSelectedUser(null)}
                className="px-5 py-2 bg-white text-black font-semibold text-xs rounded-xl"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
