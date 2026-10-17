import prisma from "@/lib/prisma";
import Link from "next/link";
import { RefreshCw, ArrowLeft } from "lucide-react";

export const revalidate = 0;

export default async function ReturnPolicyPage() {
  const settings = await prisma.storeSettings.findUnique({ where: { id: "default" } });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <Link href="/" className="inline-flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-white transition">
        <ArrowLeft className="w-4 h-4" />
        <span>হোমে ফিরে যান</span>
      </Link>

      <div className="space-y-3">
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white flex items-center gap-3">
          <RefreshCw className="w-7 h-7 text-emerald-400" />
          রিটার্ন ও রিফান্ড পলিসি (Return & Refund Policy)
        </h1>
        <p className="text-xs text-[#71717A]">সর্বশেষ আপডেট: অক্টোবর ২০২৬</p>
      </div>

      <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-8 space-y-4 text-xs sm:text-sm text-[#A1A1AA] leading-relaxed whitespace-pre-line">
        {settings?.returnPolicy ||
          "ZARQAAN গ্রাহকদের সর্বোচ্চ সন্তুষ্টি নিশ্চিত করতে প্রতিশ্রুতিবদ্ধ।\n\n১. রিটার্নের সময়সীমা:\nপার্সেল ডেলিভারি গ্রহণের ৭ দিনের মধ্যে রিটার্ন বা সাইজ পরিবর্তনের আবেদন করতে হবে।\n\n২. রিটার্নের শর্তাবলী:\nপোশাকটি অবশ্যই অব্যবহৃত, অপ্রক্ষালিত এবং মূল ট্যাগসহ অক্ষত অবস্থায় থাকতে হবে।\n\n৩. প্রক্রিয়া:\nঅর্ডার নম্বর ও ছবিসহ আমাদের WhatsApp হেল্প সেন্টারে যোগাযোগ করুন।"}
      </div>
    </div>
  );
}
