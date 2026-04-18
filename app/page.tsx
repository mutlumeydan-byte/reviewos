"use client";

import { useState, useRef } from "react";

const BUSINESS_TYPES = [
  {
    id: "restaurant",
    label: "Restoran",
    emoji: "🍽️",
    description: "Kafe, lokanta, fast food",
    color: "from-orange-50 to-amber-50",
    border: "border-orange-200",
    activeBorder: "border-[#7C3AED]",
    activeBg: "bg-violet-50",
    dot: "bg-orange-400",
  },
  {
    id: "clinic",
    label: "Klinik",
    emoji: "🏥",
    description: "Diş, göz, estetik, sağlık",
    color: "from-sky-50 to-blue-50",
    border: "border-sky-200",
    activeBorder: "border-[#7C3AED]",
    activeBg: "bg-violet-50",
    dot: "bg-sky-400",
  },
  {
    id: "beauty",
    label: "Güzellik Salonu",
    emoji: "💇",
    description: "Kuaför, berber, spa",
    color: "from-pink-50 to-rose-50",
    border: "border-pink-200",
    activeBorder: "border-[#7C3AED]",
    activeBg: "bg-violet-50",
    dot: "bg-pink-400",
  },
];

const STATS = [
  { value: "10 sn", label: "Ortalama yanıt süresi" },
  { value: "%94", label: "Müşteri memnuniyeti" },
  { value: "3 tür", label: "İşletme kategorisi" },
];

export default function Home() {
  const [review, setReview] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const responseRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (!review.trim()) {
      setError("Lütfen bir yorum girin.");
      return;
    }
    if (!businessType) {
      setError("Lütfen işletme türünü seçin.");
      return;
    }
    setError("");
    setResponse("");
    setIsLoading(true);
    try {
      const res = await fetch("/api/generate-response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ review, businessType }),
      });
      if (!res.ok) throw new Error();
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error();
      let fullText = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value, { stream: true });
        setResponse(fullText);
      }
      setTimeout(() => responseRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch {
      setError("Bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!response) return;
    await navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setReview("");
    setResponse("");
    setError("");
    setBusinessType("");
  };

  const charCount = review.length;
  const isOverLimit = charCount > 2000;

  return (
    <div className="min-h-screen bg-white">
      {/* ── Header ── */}
      <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9">
              <div className="w-9 h-9 rounded-xl bg-[#7C3AED] flex items-center justify-center shadow-lg shadow-violet-200">
                <span className="text-white font-bold text-base tracking-tight">R</span>
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" />
            </div>
            <div className="leading-none">
              <p className="text-[15px] font-bold text-slate-900 tracking-tight">ReviewOS</p>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">Yorum Yönetim Asistanı</p>
            </div>
          </div>

          {/* Badge */}
          <div className="flex items-center gap-2 bg-violet-50 border border-violet-100 rounded-full pl-2.5 pr-3.5 py-1.5">
            <svg className="w-3.5 h-3.5 text-[#7C3AED]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
            </svg>
            <span className="text-xs font-semibold text-[#7C3AED]">Claude AI ile güçlendirildi</span>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="border-b border-slate-100 bg-gradient-to-b from-violet-50/60 to-white">
        <div className="max-w-5xl mx-auto px-6 py-14 text-center">
          <div className="inline-flex items-center gap-2 bg-white border border-violet-200 rounded-full px-4 py-1.5 mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#7C3AED] animate-pulse" />
            <span className="text-xs font-semibold text-[#7C3AED] tracking-wide uppercase">
              Türk İşletmeleri İçin Tasarlandı
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-4">
            Google Yorumlarınıza{" "}
            <span className="text-[#7C3AED]">Saniyeler İçinde</span>
            <br />Profesyonel Türkçe Yanıt
          </h1>
          <p className="text-slate-500 text-lg max-w-xl mx-auto leading-relaxed">
            Yorumu yapıştırın, işletme türünüzü seçin.
            Yapay zeka müşterilerinizi etkileyen, güven veren bir yanıt üretsin.
          </p>

          {/* Stats */}
          <div className="mt-10 inline-flex items-center divide-x divide-slate-200 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            {STATS.map((s) => (
              <div key={s.label} className="px-6 py-3 text-center">
                <p className="text-xl font-bold text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Main Form ── */}
      <main className="max-w-3xl mx-auto px-6 py-12 space-y-10">

        {/* Step 1 – Business Type */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-full bg-[#7C3AED] text-white text-xs font-bold flex items-center justify-center shadow-sm shadow-violet-200">1</span>
            <h2 className="text-base font-semibold text-slate-800">İşletme türünüzü seçin</h2>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {BUSINESS_TYPES.map((type) => {
              const isActive = businessType === type.id;
              return (
                <button
                  key={type.id}
                  onClick={() => { setBusinessType(type.id); setError(""); }}
                  className={`
                    group relative flex flex-col gap-3 p-5 rounded-2xl border-2 text-left
                    transition-all duration-200 cursor-pointer
                    ${isActive
                      ? "border-[#7C3AED] bg-violet-50 shadow-lg shadow-violet-100"
                      : "border-slate-200 bg-white hover:border-[#7C3AED]/50 hover:shadow-md hover:shadow-violet-50 hover:-translate-y-0.5"
                    }
                  `}
                >
                  {/* Check badge */}
                  <span className={`
                    absolute top-3 right-3 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200
                    ${isActive
                      ? "border-[#7C3AED] bg-[#7C3AED]"
                      : "border-slate-300 bg-white group-hover:border-[#7C3AED]/50"
                    }
                  `}>
                    {isActive && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </span>

                  <span className="text-3xl">{type.emoji}</span>
                  <div>
                    <p className={`font-semibold text-sm ${isActive ? "text-[#7C3AED]" : "text-slate-800"}`}>
                      {type.label}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{type.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-dashed border-slate-200" />

        {/* Step 2 – Review Input */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-full bg-[#7C3AED] text-white text-xs font-bold flex items-center justify-center shadow-sm shadow-violet-200">2</span>
            <h2 className="text-base font-semibold text-slate-800">Google yorumunu yapıştırın</h2>
          </div>

          <div className="relative">
            <textarea
              value={review}
              onChange={(e) => { setReview(e.target.value); setError(""); }}
              placeholder={"Müşteri yorumunu buraya yapıştırın…\n\nÖrn: \"Yemekler çok lezzetliydi ama servis biraz yavaştı. Ortam güzeldi, tekrar geleceğiz.\""}
              rows={6}
              className={`
                w-full rounded-2xl border-2 px-5 py-4 text-sm text-slate-800
                placeholder-slate-400 resize-none bg-white transition-all duration-200
                outline-none leading-relaxed
                ${isOverLimit
                  ? "border-red-300 focus:border-red-400 focus:ring-4 focus:ring-red-50"
                  : "border-slate-200 focus:border-[#7C3AED] focus:ring-4 focus:ring-violet-50"
                }
              `}
            />
            <div className={`absolute bottom-3.5 right-4 text-[11px] font-medium tabular-nums ${isOverLimit ? "text-red-500" : "text-slate-400"}`}>
              {charCount.toLocaleString("tr-TR")} / 2.000
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3.5 font-medium">
            <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={isLoading || isOverLimit}
          className={`
            w-full py-4 rounded-2xl font-bold text-base text-white
            flex items-center justify-center gap-3
            transition-all duration-200 active:scale-[0.99]
            disabled:opacity-60 disabled:cursor-not-allowed
            ${!isLoading && !isOverLimit
              ? "bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] hover:from-[#6D28D9] hover:to-[#5B21B6] shadow-xl shadow-violet-200 hover:shadow-violet-300 hover:-translate-y-0.5"
              : "bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] shadow-md shadow-violet-100"
            }
          `}
        >
          {isLoading ? (
            <>
              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span>Yanıt üretiliyor…</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>Yanıt Üret</span>
              <svg className="w-4 h-4 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </>
          )}
        </button>

        {/* Response Section */}
        {(response || isLoading) && (
          <div ref={responseRef} className="fade-in space-y-4 pt-2">
            {/* Section header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center justify-center shadow-sm shadow-emerald-200">3</span>
                <h2 className="text-base font-semibold text-slate-800">Önerilen yanıt</h2>
              </div>
              {response && !isLoading && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleClear}
                    className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all duration-150"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Sıfırla
                  </button>
                  <button
                    onClick={handleCopy}
                    className={`
                      flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl
                      transition-all duration-200
                      ${copied
                        ? "bg-emerald-500 text-white border border-emerald-500 shadow-md shadow-emerald-100"
                        : "bg-white text-slate-700 border border-slate-200 hover:bg-[#7C3AED] hover:text-white hover:border-[#7C3AED] hover:shadow-md hover:shadow-violet-100"
                      }
                    `}
                  >
                    {copied ? (
                      <>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        Kopyalandı!
                      </>
                    ) : (
                      <>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Kopyala
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Response card */}
            <div className="relative bg-white border-2 border-slate-100 rounded-2xl px-6 py-5 min-h-28 shadow-sm">
              {/* Top accent */}
              <div className="absolute top-0 left-6 right-6 h-0.5 bg-gradient-to-r from-[#7C3AED]/30 via-[#7C3AED] to-[#7C3AED]/30 rounded-full" />

              {!response && isLoading ? (
                <div className="flex items-center gap-3 text-slate-400 text-sm mt-2">
                  <div className="flex gap-1.5">
                    {[0, 150, 300].map((delay) => (
                      <span
                        key={delay}
                        className="w-2 h-2 rounded-full bg-[#7C3AED] animate-bounce"
                        style={{ animationDelay: `${delay}ms` }}
                      />
                    ))}
                  </div>
                  <span className="font-medium">Yanıt hazırlanıyor…</span>
                </div>
              ) : (
                <p className={`text-slate-800 text-[15px] leading-7 whitespace-pre-wrap mt-1 ${isLoading ? "cursor-blink" : ""}`}>
                  {response}
                </p>
              )}
            </div>

            {response && !isLoading && (
              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <svg className="w-3.5 h-3.5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Google İşletme Profilinize yapıştırabilirsiniz. Gerekirse kendi üslubunuza göre düzenleyin.</span>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="mt-16 border-t border-slate-100">
        <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#7C3AED] flex items-center justify-center">
              <span className="text-white font-bold text-xs">R</span>
            </div>
            <span className="text-sm font-semibold text-slate-700">ReviewOS</span>
          </div>
          <p className="text-xs text-slate-400 text-center">
            Türkiye'deki restoran, klinik ve güzellik salonu sahipleri için tasarlandı 🇹🇷
          </p>
          <p className="text-xs text-slate-400">© 2025 ReviewOS</p>
        </div>
      </footer>
    </div>
  );
}
