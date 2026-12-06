import prisma from "@/lib/prisma";
import { MessageSquare, PhoneCall, Clock, ShieldCheck, HelpCircle } from "lucide-react";
import { buildWhatsAppUrl, formatWhatsAppNumber } from "@/lib/format";

export const revalidate = 0;

export default async function HelpCentrePage() {
  const helpSettings = await prisma.helpCentreSettings.findUnique({
    where: { id: "default" },
  });
  const storeSettings = await prisma.storeSettings.findUnique({
    where: { id: "default" },
  });

  const whatsapp = helpSettings?.whatsappNumber || storeSettings?.contactPhone || "8801333474848";
  const cleanWa = formatWhatsAppNumber(whatsapp);
  const waUrl = buildWhatsAppUrl(cleanWa, "আসসালামু আলাইকুম, ZARQAAN হেল্প সেন্টারে সহায়তা প্রয়োজন।");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-800/40 text-xs text-emerald-400 font-medium">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>ZARQAAN কাস্টমার সার্ভিস ও সাপোর্ট</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white tracking-tight">
          কীভাবে আমরা আপনাকে সাহায্য করতে পারি?
        </h1>
        <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-xl mx-auto">
          অর্ডার ট্র্যাকিং, সাইজ গাইড, ডেলিভারি বা রিটার্ন সম্পর্কিত যেকোনো তথ্যের জন্য আমাদের নিবেদিত কাস্টমার কেয়ার টিম সদা প্রস্তুত।
        </p>
      </div>

      {/* Main WhatsApp Concierge Card */}
      <div className="bg-[#111111] border border-emerald-500/30 rounded-2xl p-6 sm:p-10 text-center space-y-6 shadow-2xl relative overflow-hidden">
        <div className="w-16 h-16 rounded-full bg-emerald-950/80 border border-emerald-500/60 text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
          <MessageSquare className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">
            {helpSettings?.displayName || "ZARQAAN কাস্টমার কনসিয়ার্জ"}
          </h2>
          <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-md mx-auto">
            {helpSettings?.supportInstructions || "যেকোনো প্রশ্নের দ্রুততম উত্তরের জন্য আমাদের অফিশিয়াল হোয়াটসঅ্যাপে সরাসরি মেসেজ দিন।"}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-lg"
          >
            <MessageSquare className="w-4 h-4 fill-black" />
            <span>সরাসরি হোয়াটসঅ্যাপে কথা বলুন (Chat on WhatsApp)</span>
          </a>
        </div>

        <div className="pt-4 border-t border-[#181818] flex flex-wrap items-center justify-center gap-6 text-xs text-[#71717A]">
          <span className="flex items-center gap-1.5 font-mono">
            <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
            +{cleanWa}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            সকাল ১০:০০ - রাত ১০:০০ (Asia/Dhaka)
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            অফিশিয়াল ভেরিফায়েড সাপোর্ট
          </span>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="space-y-4">
        <h3 className="text-base font-serif font-bold text-white">
          সাধারণ জিজ্ঞাসা (Frequently Asked Questions)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#111111] border border-[#292929] p-5 rounded-xl space-y-2">
            <h4 className="text-xs font-bold text-white">ডেলিভারি পেতে কতদিন সময় লাগে?</h4>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              ঢাকা সিটির ভেতরে সাধারণত ২-৩ কার্যদিবস এবং ঢাকার বাইরে সারাদেশে ৩-৫ কার্যদিবসের মধ্যে পার্সেল ডেলিভারি সম্পন্ন হয়।
            </p>
          </div>

          <div className="bg-[#111111] border border-[#292929] p-5 rounded-xl space-y-2">
            <h4 className="text-xs font-bold text-white">ডেলিভারি চার্জ কত?</h4>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              ঢাকা ও সারাদেশে ক্যাশ অন ডেলিভারি চার্জ সাধারণত ৳৮০। এছাড়া ৩,০০০ টাকার বেশি অর্ডারে দেশজুড়ে সম্পূর্ণ ফ্রি ডেলিভারি দেওয়া হয়।
            </p>
          </div>

          <div className="bg-[#111111] border border-[#292929] p-5 rounded-xl space-y-2">
            <h4 className="text-xs font-bold text-white">সাইজ না মিললে পরিবর্তন করা যাবে কি?</h4>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              হ্যাঁ, পার্সেল পাওয়ার ৭ দিনের মধ্যে অব্যবহৃত অবস্থায় ট্যাগসহ পোশাকের সাইজ পরিবর্তনের সুবিধা রয়েছে। হোয়াটসঅ্যাপে অর্ডার নম্বর পাঠিয়ে আবেদন করতে হবে।
            </p>
          </div>

          <div className="bg-[#111111] border border-[#292929] p-5 rounded-xl space-y-2">
            <h4 className="text-xs font-bold text-white">পেমেন্ট কীভাবে করতে হবে?</h4>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              আমরা ক্যাশ অন ডেলিভারি (COD) সমর্থন করি। অর্থাৎ ডেলিভারিম্যান থেকে পার্সেল গ্রহণ করে সরাসরি নগদ টাকায় মূল্য পরিশোধ করতে পারবেন।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
