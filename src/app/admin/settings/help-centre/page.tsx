"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  PhoneCall,
  ArrowLeft,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Save,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { formatWhatsAppNumber, buildWhatsAppUrl, isValidBDPhone } from "@/lib/format";

export default function HelpCentreSettingsPage() {
  const [whatsappNumber, setWhatsappNumber] = useState("8801700000000");
  const [displayName, setDisplayName] = useState("ZARQAAN Customer Concierge");
  const [supportInstructions, setSupportInstructions] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.helpSettings) {
          setWhatsappNumber(data.helpSettings.whatsappNumber || "8801700000000");
          setDisplayName(data.helpSettings.displayName || "ZARQAAN Customer Concierge");
          setSupportInstructions(data.helpSettings.supportInstructions || "");
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const formattedNum = formatWhatsAppNumber(whatsappNumber);
    if (!formattedNum || formattedNum.length < 11) {
      setErrorMessage("একটি সঠিক ফোন নম্বর প্রদান করুন (যেমনঃ 01712345678 বা 8801712345678)");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          whatsappNumber: formattedNum,
          displayName: displayName.trim() || "ZARQAAN Customer Concierge",
          supportInstructions: supportInstructions.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update support settings");
      }

      setWhatsappNumber(formattedNum);
      setSuccessMessage("হেল্প সেন্টার সেটিংস সফলভাবে সংরক্ষিত হয়েছে! ওয়েবসাইটের সকল WhatsApp লিংক স্বয়ংক্রিয়ভাবে আপডেট করা হয়েছে।");
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error saving settings";
      setErrorMessage(msg);
    } finally {
      setSaving(false);
    }
  };

  const previewCleanNumber = formatWhatsAppNumber(whatsappNumber);
  const previewWaLink = buildWhatsAppUrl(previewCleanNumber);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex items-center gap-3 border-b border-[#181818] pb-6">
        <Link
          href="/admin/settings"
          className="p-2 rounded-xl bg-[#111111] border border-[#292929] text-[#A1A1AA] hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight flex items-center gap-2">
            <PhoneCall className="w-6 h-6 text-emerald-400" />
            ৯.৪ Help Centre Settings (হেল্প সেন্টার সেটিংস)
          </h1>
          <p className="text-xs text-[#71717A] mt-0.5">
            কাস্টমার সাপোর্টের WhatsApp নম্বর ও কনসিয়ার্জ তথ্য নির্ধারণ করুন
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-800 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-red-950/40 border border-red-800 text-red-300 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Settings Form (col-span-2) */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-2 bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-8 space-y-5 shadow-xl"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#A1A1AA]">
              WhatsApp Support Phone Number * <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              placeholder="যেমনঃ 8801700000000 বা 01700000000"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none font-mono font-bold"
              required
            />
            <p className="text-[11px] text-[#71717A]">
              আন্তর্জাতিক ডায়ালিং কোডসহ (880...) দিন। এটি কাস্টমার প্যানেলের সকল WhatsApp লিংকে ব্যবহৃত হবে।
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#A1A1AA]">
              Support Display Name (ঐচ্ছিক)
            </label>
            <input
              type="text"
              placeholder="যেমনঃ ZARQAAN Customer Concierge"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#A1A1AA]">
              Support Instructions & Operating Hours (ঐচ্ছিক)
            </label>
            <textarea
              rows={3}
              placeholder="সাপোর্ট টিম প্রতিদিন সকাল ১০টা থেকে রাত ১০টা পর্যন্ত সক্রিয় থাকে..."
              value={supportInstructions}
              onChange={(e) => setSupportInstructions(e.target.value)}
              className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none leading-relaxed"
            />
          </div>

          <div className="pt-3 border-t border-[#181818] flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs sm:text-sm rounded-xl transition flex items-center gap-2 shadow-lg disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "সংরক্ষণ হচ্ছে..." : "Save Support Settings"}</span>
            </button>
          </div>
        </form>

        {/* Right: Live Preview Box (Section 9.4) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-[#111111] border border-emerald-500/40 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-emerald-400 border-b border-[#292929] pb-3">
              <MessageSquare className="w-5 h-5" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Live WhatsApp Preview
              </h3>
            </div>

            <div className="space-y-2 text-xs text-[#A1A1AA]">
              <p className="text-white font-serif font-bold text-sm">
                {displayName || "ZARQAAN Support"}
              </p>
              <p className="text-[11px] font-mono text-emerald-400">
                +{previewCleanNumber}
              </p>
              <p className="text-[11px] leading-relaxed">
                {supportInstructions || "যেকোনো সহায়তায় আমাদের সাথে যোগাযোগ করুন।"}
              </p>
            </div>

            <div className="pt-2">
              <a
                href={previewWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>টেস্ট লিংক পরীক্ষা করুন</span>
              </a>
            </div>

            <p className="text-[10px] text-[#71717A] text-center">
              লিংক ফরম্যাট: <code>{previewWaLink}</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
