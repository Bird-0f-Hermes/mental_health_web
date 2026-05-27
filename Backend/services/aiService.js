const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.3-70b-versatile";

async function callGroq(messages, maxTokens = 1024) {
  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.API_KEY}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      max_tokens: maxTokens,
      messages,
    }),
  });

  const data = await response.json();
  return data.choices[0].message.content.trim();
}

const ANXIETY_QUESTIONS = [
  "Feeling nervous, anxious, or on edge",
  "Not being able to stop or control worrying",
  "Worrying too much about different things",
  "Trouble relaxing",
  "Being so restless that it is hard to sit still",
  "Becoming easily annoyed or irritable",
  "Feeling afraid as if something awful might happen",
];

export async function scoreAnxietyWithAI(responses) {
  const formattedAnswers = responses
    .map((r, i) => `Q${i + 1}: ${ANXIETY_QUESTIONS[i]}\nAnswer: ${r.answer}`)
    .join("\n\n");

  const raw = await callGroq(
    [
      {
        role: "system",
        content: `You are a mental health assessment assistant. Based on the user's open-ended answers to GAD-7 anxiety questions, return ONLY a raw JSON object with no markdown, no backticks, no explanation:
{"score": <number 0-21>, "level": <"Minimal" | "Mild" | "Moderate" | "Severe">}

Scoring guide:
- 0-4: Minimal
- 5-9: Mild  
- 10-14: Moderate
- 15-21: Severe`,
      },
      {
        role: "user",
        content: `Patient's anxiety assessment responses:\n\n${formattedAnswers}`,
      },
    ],
    100
  );

  const { score, level } = JSON.parse(raw);
  return [score, level];
}

export async function getRecommendationsFromAI(assessment) {
  const prompt = `
You are a compassionate mental health support assistant. A student has completed the DASS (Depression Anxiety Stress Scales) assessment with the following results:

- Depression: ${assessment.depression_score}/27 — ${assessment.depression_level}
- Anxiety:    ${assessment.anxiety_score}/21  — ${assessment.anxiety_level}
- Stress:     ${assessment.stress_score}/40   — ${assessment.stress_level}

Please provide:
1. A brief, empathetic paragraph acknowledging their current state (2-3 sentences).
2. 4-5 specific, actionable self-care steps tailored to their score levels.
3. When to seek professional help (based on their severity levels).

Keep the tone warm, non-judgmental, and encouraging. Do not diagnose. Do not use clinical jargon.
  `.trim();

  return callGroq([{ role: "user", content: prompt }], 1024);
}