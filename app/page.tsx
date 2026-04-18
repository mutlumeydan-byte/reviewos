"use client";

import { useState, useRef } from "react";

const BUSINESS_TYPES = [
  {
    id: "restaurant",
    label: "Restoran",
    icon: "🍽️",
    description: "Kafe, lokanta, fast food",
  },
  {
    id: "clinic",
    label: "Klinik",
    icon: "🏥",
    description: "Diş, göz, estetik, sağlık",
  },
  {
    id: "beauty",
    label: "Güzellik Salonu",
    icon: "💇",
    description: "Kuaför, berber, spa",
  },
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

      if (!res.ok) throw new Error("Yanıt üretilemedi.");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("Stream alınamadı.");

      let fullText = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        setResponse(fullText);
      }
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
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30">
      {/* Header */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm">
              <span className="text-white text-sm font-bold">R</span>
            </div>
            <div>
              <h1 className="text-base font-semibold text-slate-900 leading-tight">
                ReviewOS
              </h1>
              <p className="text-xs text-slate-500">Yorum Yanıt Asistanı</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-full px-3 py-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-xs font-medium text-indigo-700">
              Claude ile güçlendirildi
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        {/* Hero */}
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Google Yorumlarına Anında{" "}
            <span className="text-indigo-600">Profesyonel Yanıt</span>
          </h2>
          <p className="text-slate-500 text-base max-w-lg mx-auto">
            Yorumu yapıştır, işletme türünü seç — saniyeler içinde
            müşterilerinizi etkileyen Türkçe yanıtlar al.
          </p>
        </div>

        {/* Business Type Selector */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
              1
            </span>
            İşletme türünü seçin
          </label>
          <div className="grid grid-cols-3 gap-3">
            {BUSINESS_TYPES.map((type) => (
              <button
                key={type.id}
                onClick={() => {
                  setBusinessType(type.id);
                  setError("");
                }}
                className={`relative p-4 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer ${
                  businessType === type.id
                    ? "border-indigo-500 bg-indigo-50 shadow-sm shadow-indigo-100"
                    : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50"
                }`}
              >
                {businessType === type.id && (
                  <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </span>
                )}
                <div className="text-2xl mb-2">{type.icon}</div>
                <div className="font-semibold text-slate-800 text-sm">
                  {type.label}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {type.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Review Input */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
              2
            </span>
            Google yorumunu yapıştırın
          </label>
          <div className="relative">
            <textarea
              value={review}
              onChange={(e) => {
                setReview(e.target.value);
                setError("");
              }}
              placeholder='Örn: "Yemekler çok lezzetliydi ama servis biraz yavaştı. Ortam güzeldi, kesinlikle tekrar geleceğiz."'
              rows={5}
              className={`w-full rounded-2xl border px-4 py-4 text-sm text-slate-800 placeholder-slate-400 resize-none bg-white transition-all duration-200 outline-none focus:ring-2 focus:ring-indigo-300 ${
                isOverLimit
                  ? "border-red-300 focus:ring-red-200"
                  : "border-slate-200 focus:border-indigo-400"
              }`}
            />
            <div
              className={`absolute bottom-3 right-4 text-xs ${
                isOverLimit ? "text-red-500" : "text-slate-400"
              }`}
            >
              {charCount}/2000
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
            <svg
              className="w-4 h-4 shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            {error}
          </div>
        )}

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={isLoading || isOverLimit}
          className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-semibold text-base transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-indigo-200 flex items-center justify-center gap-2.5"
        >
          {isLoading ? (
            <>
              <svg
                className="w-5 h-5 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Yanıt üretiliyor…
            </>
          ) : (
            <>
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              Yanıt Üret
            </>
          )}
        </button>

        {/* Response */}
        {(response || isLoading) && (
          <div className="fade-in space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">
                  3
                </span>
                Önerilen yanıt
              </label>
              {response && !isLoading && (
                <div className="flex gap-2">
                  <button
                    onClick={handleClear}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                      />
                    </svg>
                    Sıfırla
                  </button>
                  <button
                    onClick={handleCopy}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl transition-all duration-200 ${
                      copied
                        ? "bg-emerald-500 text-white border border-emerald-500"
                        : "bg-white text-slate-600 border border-slate-200 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700"
                    }`}
                  >
                    {copied ? (
                      <>
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2.5}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Kopyalandı!
                      </>
                    ) : (
                      <>
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                          />
                        </svg>
                        Kopyala
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <div
              ref={responseRef}
              className="relative bg-white border border-slate-200 rounded-2xl px-5 py-5 min-h-24 shadow-sm"
            >
              {!response && isLoading ? (
                <div className="flex items-center gap-3 text-slate-400 text-sm">
                  <div className="flex gap-1">
                    <span
                      className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                  Yanıt hazırlanıyor…
                </div>
              ) : (
                <p
                  className={`text-slate-800 text-sm leading-relaxed whitespace-pre-wrap ${
                    isLoading ? "cursor-blink" : ""
                  }`}
                >
                  {response}
                </p>
              )}
            </div>

            {response && !isLoading && (
              <p className="text-xs text-slate-400 text-center">
                Bu yanıtı Google İşletme Profilinize yapıştırabilirsiniz. Gerekirse düzenleyin.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200/80 bg-white/50">
        <div className="max-w-4xl mx-auto px-4 py-6 flex items-center justify-between text-xs text-slate-400">
          <span>© 2025 ReviewOS</span>
          <span>Türkiye'deki işletmeler için tasarlandı 🇹🇷</span>
        </div>
      </footer>
    </main>
  );
}
