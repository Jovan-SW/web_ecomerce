"use client";

import React, { useState } from "react";
import ScrollReveal from "../common/ScrollReveal";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: "tentang" | "produk" | "layanan";
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-1",
    question: "Bagaimana sistem keamanan transaksi dan pembayaran di Jovique?",
    answer:
      "Belanja langsung di Jovique 100% aman dan terenkripsi. Kami bekerja sama dengan payment gateway berstandar enkripsi tinggi untuk melindungi setiap transaksi Anda. Pesanan Anda diproses langsung dari warehouse resmi Jovique dengan jaminan kepuasan belanja.",
    category: "layanan",
  },
  {
    id: "faq-2",
    question: "Apakah semua produk yang tersedia di Jovique terjamin original?",
    answer:
      "Pasti! Seluruh busana dan aksesori yang Anda temukan di website ini adalah produk original 100% yang dirancang dan diproduksi eksklusif oleh Jovique. Setiap jahitan, material, dan detail melalui quality control ketat sebelum dikirimkan ke tangan Anda.",
    category: "produk",
  },
  {
    id: "faq-3",
    question: "Metode pembayaran apa saja yang didukung di Jovique?",
    answer:
      "Jovique menyediakan pilihan pembayaran lengkap dan fleksibel untuk kenyamanan Anda: Transfer Bank / Virtual Account (BCA, Mandiri, BRI, BNI, Permata), E-Wallet (GoPay, OVO, ShopeePay, DANA, LinkAja), serta QRIS Nasional.",
    category: "layanan",
  },
  {
    id: "faq-4",
    question: "Apakah tersedia layanan Bebas Ongkir?",
    answer:
      "Ya! Anda bisa menikmati promo Bebas Ongkir untuk setiap pembelian koleksi Jovique dalam simulasi belanja di website ini.",
    category: "layanan",
  },
  {
    id: "faq-5",
    question: "Bagaimana jika produk yang saya terima salah ukuran atau ingin ditukar?",
    answer:
      "Kepuasan Anda adalah prioritas kami! Setiap pembelian di Jovique dilindungi Garansi Penukaran Ukuran & Pengembalian 7 Hari. Anda cukup menghubungi tim layanan pelanggan kami, dan tim Jovique akan memfasilitasi proses penukaran produk atau pengembalian dengan mudah.",
    category: "produk",
  },
  {
    id: "faq-6",
    question: "Apakah Jovique merilis koleksi eksklusif atau edisi terbatas (limited edition)?",
    answer:
      "Ya! Jovique secara berkala merilis koleksi kapsul (capsule collection) dan edisi terbatas dengan desain eksklusif yang hanya diproduksi dalam kuantitas tertentu. Pastikan Anda memiliki akun Jovique agar tidak ketinggalan peluncuran koleksi terbaru.",
    category: "tentang",
  },
];

const VALUE_PILLARS = [
  {
    title: "Desain Orisinal & Material Premium",
    description:
      "Setiap busana Jovique dirancang khusus dengan material pilihan berkualitas tinggi, memadukan kenyamanan sepanjang hari dengan siluet kontemporer yang rapi.",
    metaLeft: "Atelier Resmi Jovique",
    metaRight: "100% Orisinal",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z"
        />
      </svg>
    ),
  },
  {
    title: "Craftsmanship & Transaksi Aman",
    description:
      "Setiap jahitan melalui kendali mutu (quality control) berlapis. Sistem pembayaran terenkripsi penuh menjaga keamanan dan ketenangan belanja Anda.",
    metaLeft: "Jaminan Kepuasan",
    metaRight: "Retur 7 Hari",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
        />
      </svg>
    ),
  },
  {
    title: "Bebas Ongkir & Pengemasan Eksklusif",
    description:
      "Pesanan dikemas dalam boks pelindung eksklusif untuk menjaga kondisi busana, didukung pengiriman cepat dengan subsidi bebas ongkir ke seluruh Indonesia.",
    metaLeft: "Pengiriman Nasional",
    metaRight: "Luxury Packaging",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
        />
      </svg>
    ),
  },
];

export default function HomeFaq({ className = "" }: { className?: string }) {
  const [openId, setOpenId] = useState<string | null>("faq-1");

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className={`py-16 sm:py-24 border-t border-[#E2E8F0] bg-white relative ${className}`}
      aria-labelledby="home-about-faq-title"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* ========================================================
            1. JOVIQUE VALUE PROPOSITION (Clean Architectural Band)
           ======================================================== */}
        <ScrollReveal direction="up">
          <div className="max-w-2xl mb-12 sm:mb-14">
            <h2
              id="home-about-faq-title"
              className="text-2xl sm:text-4xl lg:text-[42px] font-bold text-[#0B1324] tracking-[-0.025em] leading-[1.15]"
            >
              Dedikasi pada Keanggunan &amp; Kualitas Terbaik
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] text-[#475569] leading-relaxed">
              Jovique menghadirkan koleksi busana dengan sentuhan material pilihan dan jahitan presisi, dirancang untuk kenyamanan dan karakter kuat di setiap momen.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-20 sm:mb-24">
          {VALUE_PILLARS.map((pillar, idx) => (
            <ScrollReveal key={pillar.title} direction="up" delay={idx * 70} className="h-full">
              <div className="h-full bg-[#F8FAFC] hover:bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] hover:border-[#CBD5E1] hover:shadow-[0_14px_30px_-10px_rgba(11,37,69,0.1)] transition-[background-color,border-color,box-shadow] duration-250 flex flex-col justify-between group">
                <div>
                  <div className="w-11 h-11 rounded-xl bg-white border border-[#E2E8F0] text-[#0B2545] group-hover:bg-[#0B2545] group-hover:border-[#0B2545] group-hover:text-white flex items-center justify-center mb-6 transition-colors duration-200">
                    {pillar.icon}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#0B1324] tracking-[-0.015em] mb-2.5">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <div className="pt-5 mt-6 border-t border-[#E2E8F0]/80 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#0B2545]">{pillar.metaLeft}</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#1474ED]">
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {pillar.metaRight}
                  </span>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* ========================================================
            2. INTERACTIVE FAQ ACCORDION (Smooth CSS Grid Transition)
           ======================================================== */}
        <div className="pt-14 sm:pt-16 border-t border-[#E2E8F0] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Header */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <ScrollReveal direction="left">
              <div className="space-y-3">
                <h3 className="text-2xl sm:text-3xl font-bold text-[#0B1324] tracking-[-0.02em] leading-tight">
                  Pertanyaan yang Sering Diajukan
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed max-w-md">
                  Informasi lengkap seputar pemesanan, metode pembayaran, jaminan orisinalitas, dan kebijakan penukaran ukuran di Jovique Official Store.
                </p>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Accordion List */}
          <div className="lg:col-span-8 space-y-3">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border transition-[border-color,background-color,box-shadow] duration-200 ${
                    isOpen
                      ? "bg-white border-[#1474ED]/60 shadow-[0_8px_24px_-10px_rgba(20,116,237,0.16)]"
                      : "bg-[#F8FAFC] border-[#E2E8F0] hover:bg-white hover:border-[#CBD5E1]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${item.id}`}
                    className="w-full min-h-[60px] text-left px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-4 cursor-pointer select-none"
                  >
                    <span className="text-[15px] sm:text-base font-semibold text-[#0B1324] tracking-[-0.01em] leading-snug">
                      {item.question}
                    </span>
                    <span
                      className={`shrink-0 w-9 h-9 rounded-xl border flex items-center justify-center transition-colors duration-200 ${
                        isOpen
                          ? "bg-[#0B2545] text-white border-[#0B2545]"
                          : "bg-white text-[#475569] border-[#E2E8F0]"
                      }`}
                      aria-hidden="true"
                    >
                      <svg
                        className={`w-4 h-4 transition-transform duration-250 ease-out ${
                          isOpen ? "rotate-45" : "rotate-0"
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                    </span>
                  </button>

                  <div
                    id={`faq-answer-${item.id}`}
                    className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1 text-sm text-[#475569] leading-relaxed border-t border-[#F1F5F9]">
                        <p className="pt-3 max-w-[68ch]">{item.answer}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
