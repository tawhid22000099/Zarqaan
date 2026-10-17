import prisma from "@/lib/prisma";
import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";

export const revalidate = 0;

export default async function TermsPage() {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "default" } });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <Link href="/" className="inline-flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-white transition">
        <ArrowLeft className="w-4 h-4" />
        <span>হোমে ফিরে যান</span>
      </Link>

      <div className="space-y-3">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white flex items-center gap-3">
          <FileText className="w-7 h-7 text-emerald-400" />
          ব্যবহারের শর্তাবলী (Terms & Conditions)
        </h1>
        <p className="text-xs text-[#71717A]">সর্বশেষ আপডেট: অক্টোবর ২০২৬</p>
      </div>

      <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-8 space-y-4 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed whitespace-pre-line">
        {settings?.termsAndConditions ||
          "ZARQAAN ওয়েবসাইটে কেনাকাটা করার মাধ্যমে আপনি আমাদের শর্তাবলীর সাথে একমত প্রকাশ করছেন।\n\n১. মূল্য ও কারেন্সি:\nওয়েবসাইটের সকল মূল্য বাংলাদেশি টাকা (৳ BDT) হিসেবে নির্ধারিত।\n\n২. অর্ডার বাতিলকরণ:\nঅর্ডার ডেলিভারির জন্য প্রস্তুত হওয়ার আগ পর্যন্ত গ্রাহক সরাসরি নিজের অ্যাকাউন্ট থেকে অর্ডার বাতিল করতে পারবেন।\n\n৩. বুদ্ধিবৃত্তিক সম্পত্তি:\nZARQAAN এর লোগো, পণ্যের ছবি এবং ডিজাইন কপিরাইট দ্বারা সংরক্ষিত।"}
      </div>
    </div>
  );
}
