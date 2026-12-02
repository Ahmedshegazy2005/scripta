import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { idea, platform, tone, lang } = await req.json();

    if (!idea || !idea.trim()) {
      return NextResponse.json(
        { error: lang === "ar" ? "يرجى إدخال فكرة أولاً" : "Please enter an idea first" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: lang === "ar" ? "مفتاح GEMINI_API_KEY غير مضاف في إعدادات الموقع" : "GEMINI_API_KEY is missing in environment variables" },
        { status: 500 }
      );
    }

    const targetLanguage = lang === "ar" ? "Arabic" : "English";

    const prompt = `
You are an expert content strategist. Convert the user's raw content idea into a structured production plan.
Respond strictly in ${targetLanguage}.
Return ONLY valid JSON with no markdown formatting or backticks, using this exact structure:
{
  "titles": ["Curiosity title", "Direct title", "Question/Contrarian title"],
  "hook": "A compelling 5-10 second opening script to hook the audience immediately.",
  "outline": [
    { "step": "Intro", "details": "Brief setup and promise of the content" },
    { "step": "Point 1", "details": "First main insight or story beat" },
    { "step": "Point 2", "details": "Second main insight or escalation" },
    { "step": "Point 3", "details": "Third main insight or climax" },
    { "step": "Outro / CTA", "details": "Closing takeaway and call to action" }
  ],
  "checklist": [
    "Actionable production step 1",
    "Actionable production step 2",
    "Actionable production step 3",
    "Actionable production step 4"
  ]
}

User Input:
- Raw Idea: ${idea}
- Platform: ${platform}
- Tone: ${tone}
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.7,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "Failed to generate plan" },
        { status: response.status }
      );
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsedPlan = JSON.parse(rawText);

    return NextResponse.json(parsedPlan);
  } catch (error) {
    console.error("Generate API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
