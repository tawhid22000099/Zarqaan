import prisma from "@/lib/prisma";
import Link from "next/link";
import { Truck, ArrowLeft } from "lucide-react";

export const revalidate = 0;

export default async function ShippingPolicyPage() {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "default" } });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <Link href="/" className="inline-flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-white transition">
        <ArrowLeft className="w-4 h-4" />
        <span>হোমে ফিরে যান</span>
      </Link>

      <div className="space-y-3">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white flex items-center gap-3">
          <Truck className="w-7 h-7 text-emerald-400" />
          ডেলিভারি ও শিপিং পলিসি (Shipping Policy)
        </h1>
        <p className="text-xs text-[#71717A]">সর্বশেষ আপডেট: অক্টোবর ২০২৬</p>
      </div>

      <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-8 space-y-4 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed whitespace-pre-line">
        {settings?.shippingPolicy ||
          `${settings?.storeName || "ZARQAAN"} সমগ্র বাংলাদেশে অত্যন্ত দ্রুত ও নিরাপদে পার্সেল পৌঁছে দেওয়ার জন্য প্রতিশ্রুতিবদ্ধ।\n\n১. ডেলিভারি সময়সীমা:\nঢাকা সিটির মধ্যে ২-৩ কার্যদিবস।\nঢাকার বাইরে সমগ্র বাংলাদেশে ৩-৫ কার্যদিবস।\n\n২. শিপিং চার্জ:\nরেগুলার শিপিং চার্জ ৳${settings?.defaultShippingCharge ?? 80}। ৳${settings?.freeShippingThreshold || 3000} টাকার বেশি অর্ডারে দেশজুড়ে সম্পূর্ণ ফ্রি ডেলিভারি।\n\n৩. ট্র্যাকিং ও যোগাযোগ:\nঅর্ডার পাঠানোর পর কাস্টমার প্যানেলে লাইভ স্ট্যাটাস আপডেট হবে।`}
      </div>
    </div>
  );
}
