// server.js - ESM (import) version for package.json "type": "module"
// Requires: npm install express pg dotenv cors uuid
// Use dynamic import() for CommonJS modules like pg, or install ESM versions
// Run: node server.js

import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import { Pool } from "pg";
dotenv.config();

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
});
pool.on("connect", () => console.log("✅ Connected to PostgreSQL"));
pool.on("error", (err) => console.error("❌ PostgreSQL Error:", err));

const app = express();
const apiRouter = express.Router();

app.use(express.json());
app.use(
  cors({
    credentials: true,
    origin: process.env.CORS_ORIGINS
      ? process.env.CORS_ORIGINS.split(",")
      : "*",
    methods: "*",
    allowedHeaders: "*",
  }),
);

// Simple validation helpers
function validateAssessmentSubmit(body) {
  if (
    !Array.isArray(body.depression_responses) ||
    !Array.isArray(body.anxiety_responses) ||
    !Array.isArray(body.stress_responses)
  ) {
    throw new Error("Responses must be arrays");
  }
  body.depression_responses.forEach((r) => {
    if (typeof r.question_id !== "string" || typeof r.answer !== "number") {
      throw new Error("Invalid response format");
    }
  });
  // Repeat for other arrays if needed
  return true;
}
// For recommendations, we just need the assessment_id to fetch results
function validateRecommendationRequest(body) {
  if (typeof body.assessment_id !== "string") {
    throw new Error("assessment_id must be string");
  }
  return true;
}

// Score calculations
function calculateDepressionScore(responses) {
  const total = responses.reduce((sum, r) => sum + r.answer, 0);
  let level;
  if (total <= 4) level = "Minimal";
  else if (total <= 9) level = "Mild";
  else if (total <= 14) level = "Moderate";
  else if (total <= 19) level = "Moderately Severe";
  else level = "Severe";
  return [total, level];
}

function calculateAnxietyScore(responses) {
  const total = responses.reduce((sum, r) => sum + r.answer, 0);
  let level;
  if (total <= 4) level = "Minimal";
  else if (total <= 9) level = "Mild";
  else if (total <= 14) level = "Moderate";
  else level = "Severe";
  return [total, level];
}

function calculateStressScore(responses) {
  const total = responses.reduce((sum, r) => sum + r.answer, 0);
  let level;
  if (total <= 13) level = "Low";
  else if (total <= 26) level = "Moderate";
  else level = "High";
  return [total, level];
}

// Assessment submission route
apiRouter.post("/assessments", async (req, res) => {
  try {
    console.log("📥 Request body:", JSON.stringify(req.body, null, 2));
    validateAssessmentSubmit(req.body);
    const user_id = req.body.user_id || uuidv4();
    // Calculate scores and levels based on responses
    const [depression_score, depression_level] = calculateDepressionScore(
      req.body.depression_responses,
    );
    const [anxiety_score, anxiety_level] = calculateAnxietyScore(
      req.body.anxiety_responses,
    );
    const [stress_score, stress_level] = calculateStressScore(
      req.body.stress_responses,
    );
    console.log("📊 Scores:", {
      depression_score,
      anxiety_score,
      stress_score,
    });
    // Store results in DB and return the created assessment
    const result = {
      id: uuidv4(),
      user_id,
      depression_score,
      anxiety_score,
      stress_score,
      depression_level,
      anxiety_level,
      stress_level,
      timestamp: new Date().toISOString(),
      depression_responses: req.body.depression_responses,
      anxiety_responses: req.body.anxiety_responses,
      stress_responses: req.body.stress_responses,
    };
    console.log("💾 Inserting into DB...");
    pool.query(
      `
      INSERT INTO assessments (id, user_id, depression_score, anxiety_score, stress_score,
        depression_level, anxiety_level, stress_level, timestamp, depression_responses,
        anxiety_responses, stress_responses)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `,
      [
        result.id,
        result.user_id,
        result.depression_score,
        result.anxiety_score,
        result.stress_score,
        result.depression_level,
        result.anxiety_level,
        result.stress_level,
        result.timestamp,
        JSON.stringify(result.depression_responses),
        JSON.stringify(result.anxiety_responses),
        JSON.stringify(result.stress_responses),
      ],
      // Callback to handle DB response
      (err, dbRes) => {
        if (err) {
          console.error("❌ DB Error:", err);
          return res.status(500).json({ error: err.message });
        }
        console.log("✅ DB Success:", dbRes.rows[0]);
        const response = dbRes.rows[0];
        response.depression_responses;
        response.anxiety_responses;
        response.stress_responses;
        res.status(201).json(response);
      },
    );
  } catch (error) {
    console.error("❌ Caught error:", error);
    res.status(400).json({ error: error.message });
  }
});
// Get assessment history for a user
apiRouter.get("/assessments/history/:user_id", (req, res) => {
  pool.query(
    `
    SELECT * FROM assessments WHERE user_id = $1
    ORDER BY timestamp DESC LIMIT 100
  `,
    [req.params.user_id],
    (err, dbRes) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      const assessments = dbRes.rows.map((row) => ({
        ...row,
        depression_responses: typeof row.depression_responses === 'string'
          ? JSON.parse(row.depression_responses)
          : row.depression_responses,
        anxiety_responses: typeof row.anxiety_responses === 'string'
          ? JSON.parse(row.anxiety_responses)
          : row.anxiety_responses,
        stress_responses: typeof row.stress_responses === 'string'
          ? JSON.parse(row.stress_responses)
          : row.stress_responses,
      }));
      res.json(assessments);
    },
  );
});
// Get specific assessment by ID
apiRouter.get("/assessments/:assessment_id", (req, res) => {
  pool.query(
    "SELECT * FROM assessments WHERE id = $1",
    [req.params.assessment_id],
    (err, dbRes) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (dbRes.rows.length === 0) {
        return res.status(404).json({ detail: "Assessment not found" });
      }
      res.json(dbRes.rows[0]);
    },
  );
});
// Recommendations route
// Recommendations route
apiRouter.post("/recommendations", (req, res) => {
  try {
    validateRecommendationRequest(req.body);
    pool.query(
      "SELECT * FROM assessments WHERE id = $1",
      [req.body.assessment_id],
      async (err, dbRes) => {
        if (err) return res.status(500).json({ error: err.message });
        if (dbRes.rows.length === 0)
          return res.status(404).json({ detail: "Assessment not found" });

        const assessment = dbRes.rows[0];

        // Build a clear prompt with the scores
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

        try {
          const aiResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.API_KEY}`,
          },
          body: JSON.stringify({
          model: "llama-3.3-70b-versatile",  // or "mixtral-8x7b-32768", "gemma2-9b-it"
          max_tokens: 1024,
          messages: [{ role: "user", content: prompt }],
          }),
        });

          const aiData = await aiResponse.json();
          const recommendations = aiData.choices[0].message.content;

          const resources = [
            "Campus Counseling Center — Free confidential support",
            "Crisis Text Line — Text HOME to 741741",
            "Headspace — Meditation and mindfulness app",
            "Student Wellness Programs — Check your university portal",
            "988 Suicide & Crisis Lifeline — Call or text 988",
          ];

          res.json({ recommendations, resources });
        } catch (aiErr) {
          console.error("❌ AI fetch error:", aiErr);
          res.status(500).json({ error: "Failed to generate recommendations" });
        }
      },
    );
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/", (req, res) => {
  res.json({ message: "Mental Health Assessment API is running!" });
});
app.get("/favicon.ico", (req, res) => {
  res.status(204).end(); // No Content - browser stops requesting
});
app.use("/api", apiRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

process.on("SIGINT", () => {
  pool.end(() => {
    console.log("PostgreSQL pool closed");
    process.exit(0);
  });
});
