import prisma from "@/lib/prisma";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export const revalidate = 0;

export default async function PrivacyPolicyPage() {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "default" } });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <Link href="/" className="inline-flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-white transition">
        <ArrowLeft className="w-4 h-4" />
        <span>হোমে ফিরে যান</span>
      </Link>

      <div className="space-y-3">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white flex items-center gap-3">
          <ShieldCheck className="w-7 h-7 text-emerald-400" />
          গোপনীয়তা নীতিমালা (Privacy Policy)
        </h1>
        <p className="text-xs text-[#71717A]">সর্বশেষ আপডেট: অক্টোবর ২০২৬</p>
      </div>

      <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-8 space-y-4 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed whitespace-pre-line">
        {settings?.privacyPolicy ||
          "ZARQAAN গ্রাহকদের ব্যক্তিগত তথ্যের সম্পূর্ণ নিরাপত্তা নিশ্চিত করে।\n\n১. সংগৃহীত তথ্য:\nআমরা আপনার পূর্ণ নাম, মোবাইল নম্বর এবং ডেলিভারি ঠিকানা শুধুমাত্র পার্সেল পৌঁছানো ও কাস্টমার সার্ভিসের জন্য সংরক্ষণ করি।\n\n২. তথ্যের গোপনীয়তা:\nগ্রাহকের কোনো ব্যক্তিগত তথ্য বা পাসওয়ার্ড কখনো কোনো তৃতীয় পক্ষের কাছে বিক্রয় বা হস্তান্তর করা হয় না। পাসওয়ার্ডসমূহ সামরিক গ্রেড ক্রিপ্টোগ্রাফিক হ্যাশ দ্বারা সুরক্ষিত।"}
      </div>
    </div>
  );
}
