"use client";

import Link from "next/link";
import { MessageSquare, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";

export default function Footer() {
  const [whatsappNumber, setWhatsappNumber] = useState("8801700000000");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.helpSettings?.whatsappNumber) {
          setWhatsappNumber(data.helpSettings.whatsappNumber);
        }
      })
      .catch(() => {});
  }, []);

  const cleanWaNumber = whatsappNumber.replace(/\D/g, "");

  return (
    <footer className="bg-[#0A0A0A] border-t border-[#292929] pt-12 pb-24 md:pb-12 text-[#A1A1AA] text-sm">
      {/* Brand value pillars */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 border-b border-[#181818] pb-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#111111] border border-[#292929] text-emerald-400">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-white font-medium text-xs sm:text-sm">দেশব্যাপী ডেলিভারি</p>
              <p className="text-[11px] text-[#71717A]">ক্যাশ অন ডেলিভারি সুবিধা</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#111111] border border-[#292929] text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-white font-medium text-xs sm:text-sm">১০০% প্রিমিয়াম ফেব্রিক</p>
              <p className="text-[11px] text-[#71717A]">যাচাইকৃত গুণগত মান</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#111111] border border-[#292929] text-emerald-400">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <p className="text-white font-medium text-xs sm:text-sm">৭ দিনের রিটার্ন পলিসি</p>
              <p className="text-[11px] text-[#71717A]">সহজ রিটার্ন ও পরিবর্তন</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#111111] border border-[#292929] text-emerald-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <p className="text-white font-medium text-xs sm:text-sm">হোয়াটসঅ্যাপ সাপোর্ট</p>
              <p className="text-[11px] text-[#71717A]">সরাসরি কাস্টমার কেয়ার</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
        {/* Brand identity column */}
        <div className="space-y-4 md:col-span-1">
          <Link href="/" className="inline-block select-none">
            <span className="font-serif tracking-[0.25em] text-2xl font-extrabold text-white">
              ZARQAAN
            </span>
          </Link>
          <p className="text-xs text-[#71717A] leading-relaxed">
            ZARQAAN আধুনিক ফ্যাশন ও রুচিশীল পোশাকের একটি বিশিষ্ট ব্র্যান্ড। প্রিমিয়াম পাঞ্জাবি, এক্সিকিউটিভ শার্ট এবং পরিপাটি পোশাকের নির্ভরযোগ্য ঠিকানা।
          </p>
          <div className="pt-2">
            <a
              href={`https://wa.me/${cleanWaNumber}?text=${encodeURIComponent("আসসালামু আলাইকুম, ZARQAAN হেল্প সেন্টারে সহায়তা প্রয়োজন।")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 text-xs font-medium hover:bg-emerald-900/50 transition"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp Concierge</span>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
            কালেকশন
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/products?group=panjabi-collection" className="hover:text-white transition">
                পাঞ্জাবি কালেকশন
              </Link>
            </li>
            <li>
              <Link href="/products?group=formal-executive-shirts" className="hover:text-white transition">
                ফরমাল ও ক্যাজুয়াল শার্ট
              </Link>
            </li>
            <li>
              <Link href="/products?group=casual-linen-collection" className="hover:text-white transition">
                লিনেন ও পোলো শার্ট
              </Link>
            </li>
            <li>
              <Link href="/products?group=standalone" className="hover:text-white transition">
                স্ট্যান্ডঅ্যালোন অ্যাক্সেসরিজ
              </Link>
            </li>
            <li>
              <Link href="/products" className="hover:text-white transition">
                সকল পণ্য ব্রাউজ করুন
              </Link>
            </li>
          </ul>
        </div>

        {/* Policies */}
        <div>
          <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
            নীতিমালা ও তথ্য
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/shipping-policy" className="hover:text-white transition">
                ডেলিভারি ও শিপিং পলিসি
              </Link>
            </li>
            <li>
              <Link href="/return-policy" className="hover:text-white transition">
                রিটার্ন ও রিফান্ড পলিসি
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-white transition">
                গোপনীয়তা নীতিমালা (Privacy)
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white transition">
                শর্তাবলী (Terms & Conditions)
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact info */}
        <div>
          <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">
            হেল্প সেন্টার
          </h4>
          <p className="text-xs text-[#71717A] leading-relaxed mb-3">
            অর্ডার ট্র্যাকিং বা যেকোনো প্রশ্নে আমাদের সাপোর্ট টিমের সঙ্গে যোগাযোগ করুন।
          </p>
          <div className="space-y-1.5 text-xs">
            <p className="text-white font-mono">WhatsApp: +{cleanWaNumber}</p>
            <p className="text-[#71717A]">সাপোর্ট সময়: প্রতিদিন সকাল ১০টা - রাত ১০টা</p>
            <p className="text-[#71717A]">ঢাকা, বাংলাদেশ (Asia/Dhaka)</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[#181818] pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#71717A] gap-3">
        <p>© 2026 ZARQAAN. সর্বস্বত্ব সংরক্ষিত।</p>
        <p className="text-center sm:text-right">সকল মূল্য বাংলাদেশি টাকা (৳ BDT) হিসেবে প্রদর্শিত</p>
      </div>
    </footer>
  );
}
