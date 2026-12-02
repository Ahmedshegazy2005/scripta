"use client";

import { useState } from "react";

type PlanResult = {
  titles: string[];
  hook: string;
  outline: { step: string; details: string }[];
  checklist: string[];
};

const translations = {
  ar: {
    tagline: "حوّل أفكارك الخام إلى خطة إنتاج جاهزة في ثوانٍ",
    ideaLabel: "ما هي فكرتك؟",
    ideaPlaceholder: "مثال: فيديو قصير يشرح ماذا لو اختفت الكهرباء من العالم لمدة 24 ساعة...",
    platformLabel: "المنصة",
    toneLabel: "أسلوب الطرح",
    generateBtn: "حوّل الفكرة إلى خطة",
    generatingBtn: "جاري بناء الخطة...",
    titlesCard: "1. عناوين مقترحة",
    hookCard: "2. خطاف البداية (أول 10 ثوانٍ)",
    outlineCard: "3. هيكل المحتوى",
    checklistCard: "4. قائمة مهام التنفيذ",
    copy: "نسخ",
    copied: "تم النسخ!",
    platforms: ["يوتيوب (فيديو طويل)", "فيديو قصير (Shorts / Reels)", "منشور مكتوب"],
    tones: ["قصصي مشوّق", "تعليمي مبسّط", "فضولي / مثير للتساؤل"],
  },
  en: {
    tagline: "Turn raw ideas into ready-to-shoot production plans in seconds",
    ideaLabel: "What is your idea?",
    ideaPlaceholder: "e.g., A short video explaining what would happen if electricity vanished for 24 hours...",
    platformLabel: "Platform",
    toneLabel: "Tone",
    generateBtn: "Generate Plan",
    generatingBtn: "Building Plan...",
    titlesCard: "1. Suggested Titles",
    hookCard: "2. The Hook (First 10 Seconds)",
    outlineCard: "3. Content Outline",
    checklistCard: "4. Production Checklist",
    copy: "Copy",
    copied: "Copied!",
    platforms: ["YouTube Long Video", "Shorts / Reels", "Social Post"],
    tones: ["Storytelling", "Educational", "Curious / Suspense"],
  },
};

export default function Home() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [idea, setIdea] = useState("");
  const [platformIdx, setPlatformIdx] = useState(0);
  const [toneIdx, setToneIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [plan, setPlan] = useState<PlanResult | null>(null);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const t = translations[lang];
  const isRTL = lang === "ar";

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim()) return;

    setLoading(true);
    setError("");
    setPlan(null);
    setCheckedItems({});

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea,
          platform: t.platforms[platformIdx],
          tone: t.tones[toneIdx],
          lang,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setPlan(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error generating plan");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="min-h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-indigo-500 selection:text-white"
    >
      <header className="border-b border-neutral-800 bg-neutral-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-600/30">
              S
            </div>
            <span className="text-xl font-bold tracking-tight">Scripta</span>
          </div>

          <button
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="px-3.5 py-1.5 rounded-lg border border-neutral-700 hover:border-neutral-500 text-sm font-medium transition"
          >
            {lang === "ar" ? "English" : "العربية"}
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Scripta
          </h1>
          <p className="text-neutral-400 text-base sm:text-lg">{t.tagline}</p>
        </div>

        <form
          onSubmit={handleGenerate}
          className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 space-y-6 shadow-xl"
        >
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-neutral-200">
              {t.ideaLabel}
            </label>
            <textarea
              rows={3}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder={t.ideaPlaceholder}
              className="w-full rounded-xl bg-neutral-950 border border-neutral-800 focus:border-indigo-500 focus:outline-none p-4 text-neutral-100 placeholder-neutral-500 resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-neutral-200">
                {t.platformLabel}
              </label>
              <div className="flex flex-wrap gap-2">
                {t.platforms.map((item, idx) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setPlatformIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition ${
                      platformIdx === idx
                        ? "bg-indigo-600 border-indigo-500 text-white"
                        : "bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-neutral-200">
                {t.toneLabel}
              </label>
              <div className="flex flex-wrap gap-2">
                {t.tones.map((item, idx) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setToneIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition ${
                      toneIdx === idx
                        ? "bg-indigo-600 border-indigo-500 text-white"
                        : "bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !idea.trim()}
            className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-white transition shadow-lg shadow-indigo-600/20"
          >
            {loading ? t.generatingBtn : t.generateBtn}
          </button>

          {error && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-800 text-red-300 text-sm">
              {error}
            </div>
          )}
        </form>

        {plan && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-indigo-400">{t.titlesCard}</h2>
                <button
                  onClick={() => handleCopy(plan.titles.join("\n"), "titles")}
                  className="text-xs px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                >
                  {copiedKey === "titles" ? t.copied : t.copy}
                </button>
              </div>
              <ul className="space-y-2 text-sm text-neutral-200 list-disc list-inside">
                {plan.titles.map((title, i) => (
                  <li key={i}>{title}</li>
                ))}
              </ul>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-indigo-400">{t.hookCard}</h2>
                <button
                  onClick={() => handleCopy(plan.hook, "hook")}
                  className="text-xs px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                >
                  {copiedKey === "hook" ? t.copied : t.copy}
                </button>
              </div>
              <p className="text-sm text-neutral-200 leading-relaxed bg-neutral-950 p-3.5 rounded-xl border border-neutral-800">
                {plan.hook}
              </p>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3 md:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-indigo-400">{t.outlineCard}</h2>
                <button
                  onClick={() =>
                    handleCopy(
                      plan.outline.map((o) => `${o.step}: ${o.details}`).join("\n"),
                      "outline"
                    )
                  }
                  className="text-xs px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                >
                  {copiedKey === "outline" ? t.copied : t.copy}
                </button>
              </div>
              <div className="space-y-2.5">
                {plan.outline.map((item, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-sm"
                  >
                    <span className="font-semibold text-indigo-300">{item.step}: </span>
                    <span className="text-neutral-300">{item.details}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3 md:col-span-2">
              <h2 className="font-bold text-indigo-400">{t.checklistCard}</h2>
              <div className="space-y-2">
                {plan.checklist.map((task, i) => (
                  <label
                    key={i}
                    className="flex items-center gap-3 p-3 rounded-xl bg-neutral-950 border border-neutral-800 cursor-pointer hover:border-neutral-700"
                  >
                    <input
                      type="checkbox"
                      checked={!!checkedItems[i]}
                      onChange={() =>
                        setCheckedItems((prev) => ({ ...prev, [i]: !prev[i] }))
                      }
                      className="w-4 h-4 accent-indigo-600"
                    />
                    <span
                      className={`text-sm ${
                        checkedItems[i] ? "line-through text-neutral-500" : "text-neutral-200"
                      }`}
                    >
                      {task}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
