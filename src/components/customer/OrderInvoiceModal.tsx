"use client";

import React, { useRef } from "react";
import { X, Printer, Download, ShieldCheck, Phone, MapPin, Calendar, Clock, CheckCircle } from "lucide-react";
import { formatBDT, formatDhakaDate } from "@/lib/format";

export interface InvoiceItem {
  id?: string;
  productName: string;
  productImage?: string | null;
  variantInfo?: string | null;
  size?: string | null;
  color?: string | null;
  sku?: string | null;
  quantity: number;
  unitSellingPrice: number;
  appliedOfferPrice?: number | null;
  subtotal: number;
}

export interface InvoiceOrderData {
  id: string;
  orderNumber: string;
  createdAt?: string | Date;
  customerName?: string;
  phone?: string;
  whatsappNumber?: string | null;
  deliveryAddress?: string;
  deliveryInstructions?: string | null;
  subtotal: number;
  shippingCharge: number;
  discount?: number;
  totalAmount: number;
  paymentMethod?: string;
  paymentStatus?: string;
  items?: InvoiceItem[];
}

interface OrderInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: InvoiceOrderData;
  storeName?: string;
  storePhone?: string;
  storeAddress?: string;
}

export default function OrderInvoiceModal({
  isOpen,
  onClose,
  order,
  storeName = "ZARQAAN",
  storePhone = "+880 1700-000000",
  storeAddress = "Dhaka, Bangladesh",
}: OrderInvoiceModalProps) {
  const invoiceRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const invoiceDate = order.createdAt ? formatDhakaDate(order.createdAt) : formatDhakaDate(new Date());

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden my-auto">
        {/* Modal Top Actions Toolbar (Hidden during print) */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-50 border-b border-slate-200 no-print">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
            <h3 className="text-sm font-bold text-slate-900 tracking-wide">
              অফিশিয়াল ইনভয়েস (Official Tax &amp; Order Invoice)
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              type="button"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>প্রিন্ট / PDF ডাউনলোড</span>
            </button>
            <button
              onClick={onClose}
              type="button"
              className="p-1.5 text-slate-500 hover:text-black rounded-lg hover:bg-slate-200 transition"
              aria-label="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Container */}
        <div
          ref={invoiceRef}
          className="p-6 sm:p-10 bg-white text-slate-900 font-sans print:p-0 print:m-0 print:w-full"
        >
          {/* Header & Brand Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b-2 border-slate-900 pb-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-serif tracking-[0.25em] text-3xl font-extrabold text-black">
                  {storeName}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-black text-white font-bold tracking-widest rounded">
                  LUXURY APPAREL
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 max-w-sm font-medium">
                Modern, elegant, luxury fashion and premium apparel.
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {storeAddress} • Helpline: {storePhone}
              </p>
            </div>

            <div className="sm:text-right">
              <span className="inline-block px-3 py-1 bg-slate-100 text-slate-800 text-xs font-bold font-mono uppercase tracking-wider rounded border border-slate-300">
                INVOICE / CASH MEMO
              </span>
              <p className="text-sm font-extrabold text-black font-mono mt-2">
                #{order.orderNumber}
              </p>
              <p className="text-[11px] text-slate-500 flex items-center sm:justify-end gap-1 mt-0.5">
                <Calendar className="w-3 h-3 text-slate-400" />
                <span>{invoiceDate}</span>
              </p>
            </div>
          </div>

          {/* Customer & Order Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-b border-slate-200 text-xs">
            {/* Bill To */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                গ্রাহকের তথ্য (Billed / Shipped To):
              </span>
              <p className="text-sm font-bold text-slate-900">
                {order.customerName || "Valued Customer"}
              </p>
              <p className="text-slate-700 font-mono flex items-center gap-1.5">
                <Phone className="w-3 h-3 text-slate-500" />
                <span>{order.phone || "N/A"}</span>
              </p>
              <p className="text-slate-600 flex items-start gap-1.5 leading-relaxed pt-0.5">
                <MapPin className="w-3 h-3 text-slate-500 mt-0.5 flex-shrink-0" />
                <span>{order.deliveryAddress || "N/A"}</span>
              </p>
              {order.deliveryInstructions && (
                <p className="text-[11px] text-slate-500 italic">
                  Note: {order.deliveryInstructions}
                </p>
              )}
            </div>

            {/* Payment & Order Method */}
            <div className="sm:text-right space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                অর্ডার ও পেমেন্ট বিবরণ (Payment Details):
              </span>
              <p className="text-xs text-slate-700">
                পেমেন্ট পদ্ধতি:{" "}
                <strong className="text-slate-900 font-semibold">
                  {order.paymentMethod === "CASH_ON_DELIVERY" ? "ক্যাশ অন ডেলিভারি (COD)" : (order.paymentMethod || "Cash on Delivery")}
                </strong>
              </p>
              <p className="text-xs text-slate-700">
                পেমেন্ট স্ট্যাটাস:{" "}
                <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  {order.paymentStatus || "UNPAID (পণ্য প্রাপ্তির পর প্রদেয়)"}
                </span>
              </p>
              <p className="text-xs text-slate-700">
                ডেলিভারি ধরন:{" "}
                <strong className="text-slate-900">এক্সপ্রেস হোম ডেলিভারি</strong>
              </p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="py-4">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b-2 border-slate-900 text-[11px] text-slate-700 uppercase font-bold tracking-wider">
                  <th className="py-2.5 pr-2">ক্রম</th>
                  <th className="py-2.5 px-2">পণ্যের নাম ও বিবরণ</th>
                  <th className="py-2.5 px-2 text-right">একক মূল্য</th>
                  <th className="py-2.5 px-2 text-center">পরিমাণ</th>
                  <th className="py-2.5 pl-2 text-right">মোট মূল্য</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {order.items && order.items.length > 0 ? (
                  order.items.map((item, idx) => (
                    <tr key={item.id || idx} className="text-slate-800">
                      <td className="py-2.5 pr-2 font-mono text-slate-500">{idx + 1}</td>
                      <td className="py-2.5 px-2">
                        <span className="font-bold text-slate-900 block">{item.productName}</span>
                        <span className="text-[11px] text-slate-500 block">
                          {item.variantInfo || `${item.color || "Standard"} / ${item.size || "Free Size"}`}
                          {item.sku ? ` • SKU: ${item.sku}` : ""}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono">
                        {formatBDT(item.appliedOfferPrice || item.unitSellingPrice)}
                      </td>
                      <td className="py-2.5 px-2 text-center font-bold font-mono">
                        {item.quantity}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-bold text-slate-900 font-mono">
                        {formatBDT(item.subtotal)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-slate-500 italic">
                      পণ্যের বিবরণ সংরক্ষিত
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Financial Totals Calculation Box */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pt-3 border-t-2 border-slate-900">
            <div className="text-[11px] text-slate-500 max-w-sm space-y-1">
              <span className="font-bold text-slate-700 block uppercase tracking-wider text-[10px]">
                নিয়মাবলী ও রিটার্ন শর্ত (Terms &amp; Conditions):
              </span>
              <p>১. ডেলিভারিম্যান উপস্থিত থাকা অবস্থায় পার্সেল চেক করে গ্রহণ করুন।</p>
              <p>২. সাইজ পরিবর্তন বা রিটার্নের জন্য পণ্য ও ট্যাগ অক্ষত রেখে ৭ দিনের মধ্যে যোগাযোগ করুন।</p>
              <p>৩. যেকোনো প্রয়োজনে সরাসরি আমাদের WhatsApp এ অর্ডার নম্বর সহ বার্তা দিন।</p>
            </div>

            <div className="w-full sm:w-64 space-y-1.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span>পণ্যের উপ-মোট (Subtotal):</span>
                <span className="font-semibold font-mono text-slate-900">{formatBDT(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>ডেলিভারি চার্জ (Shipping):</span>
                <span className="font-semibold font-mono text-slate-900">
                  {order.shippingCharge === 0 ? "ফ্রি (৳০)" : formatBDT(order.shippingCharge)}
                </span>
              </div>
              {order.discount && order.discount > 0 ? (
                <div className="flex justify-between text-emerald-600">
                  <span>ডিসকাউন্ট (Discount):</span>
                  <span className="font-semibold font-mono">-{formatBDT(order.discount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-sm font-extrabold text-black pt-2 border-t border-slate-300">
                <span>সর্বমোট প্রদেয় (Net Total):</span>
                <span className="text-base text-emerald-700 font-mono font-black">
                  {formatBDT(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Official Stamp & Sign Off Row */}
          <div className="mt-8 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border-2 border-dashed border-emerald-600/40 flex items-center justify-center text-emerald-600">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-900 block font-mono uppercase">
                  VERIFIED ORDER INVOICE
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  SECURITY SEAL: {order.orderNumber.replace(/[^0-9]/g, "").slice(0, 10)}
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="h-6 border-b border-slate-400 w-36 mb-1 inline-block" />
              <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider block">
                Authorized Signature
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
