// server.js - ESM (import) version for package.json "type": "module"
// Requires: npm install express pg dotenv cors uuid express-session passport passport-google-oauth20

import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import { Pool } from "pg";
import session from "express-session";
import passport from "passport";
import "./config/passport.js";

const app = express();
const apiRouter = express.Router();

app.use(
  cors({
    credentials: true,
    origin: process.env.CORS_ORIGINS
      ? process.env.CORS_ORIGINS.split(",")
      : "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    preflightContinue: false,
    optionsSuccessStatus: 204,
  })
);



app.use(express.json());

const pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
});
pool.on("connect", () => console.log("✅ Connected to PostgreSQL"));
pool.on("error", (err) => console.error("❌ PostgreSQL Error:", err));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    },
  })
);
app.use(passport.initialize());
app.use(passport.session());

app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/login" }),
  (req, res) => {
    res.redirect(process.env.CORS_ORIGINS + "/landing");
  }
);

app.get("/auth/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie("connect.sid", {
        path: "/",
        httpOnly: true,
        secure: false,     // match exactly what was set on login
        sameSite: "lax",
      });
      res.redirect(process.env.CORS_ORIGINS);
    });
  });
});

app.get("/auth/me", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({ user: req.user });
  } else {
    res.status(401).json({ user: null });
  }
});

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
  return true;
}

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

    const [depression_score, depression_level] = calculateDepressionScore(req.body.depression_responses);
    const [anxiety_score, anxiety_level] = calculateAnxietyScore(req.body.anxiety_responses);
    const [stress_score, stress_level] = calculateStressScore(req.body.stress_responses);

    console.log("📊 Scores:", { depression_score, anxiety_score, stress_score });

    const id = uuidv4();
    const timestamp = new Date().toISOString();

    console.log("💾 Inserting into DB...");
    const dbRes = await pool.query(
      `INSERT INTO assessments (id, user_id, depression_score, anxiety_score, stress_score,
        depression_level, anxiety_level, stress_level, timestamp, depression_responses,
        anxiety_responses, stress_responses)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        id, user_id,
        depression_score, anxiety_score, stress_score,
        depression_level, anxiety_level, stress_level,
        timestamp,
        JSON.stringify(req.body.depression_responses),
        JSON.stringify(req.body.anxiety_responses),
        JSON.stringify(req.body.stress_responses),
      ]
    );

    console.log("✅ DB Success:", dbRes.rows[0]);
    res.status(201).json(dbRes.rows[0]);
  } catch (error) {
    console.error("❌ Caught error:", error);
    res.status(400).json({ error: error.message });
  }
});

// Get assessment history for a user
apiRouter.get("/assessments/history/:user_id", async (req, res) => {
  try {
    const dbRes = await pool.query(
      `SELECT * FROM assessments WHERE user_id = $1 ORDER BY timestamp DESC LIMIT 100`,
      [req.params.user_id]
    );
    const assessments = dbRes.rows.map((row) => ({
      ...row,
      depression_responses: typeof row.depression_responses === "string"
        ? JSON.parse(row.depression_responses) : row.depression_responses,
      anxiety_responses: typeof row.anxiety_responses === "string"
        ? JSON.parse(row.anxiety_responses) : row.anxiety_responses,
      stress_responses: typeof row.stress_responses === "string"
        ? JSON.parse(row.stress_responses) : row.stress_responses,
    }));
    res.json(assessments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get specific assessment by ID
apiRouter.get("/assessments/:assessment_id", async (req, res) => {
  try {
    const dbRes = await pool.query(
      "SELECT * FROM assessments WHERE id = $1",
      [req.params.assessment_id]
    );
    if (dbRes.rows.length === 0) {
      return res.status(404).json({ detail: "Assessment not found" });
    }
    res.json(dbRes.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Recommendations route
apiRouter.post("/recommendations", async (req, res) => {
  try {
    validateRecommendationRequest(req.body);

    const dbRes = await pool.query(
      "SELECT * FROM assessments WHERE id = $1",
      [req.body.assessment_id]
    );
    if (dbRes.rows.length === 0) {
      return res.status(404).json({ detail: "Assessment not found" });
    }

    const assessment = dbRes.rows[0];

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

    const aiResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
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
  } catch (error) {
    console.error("❌ Recommendations error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.get("/", (req, res) => {
  res.json({ message: "Mental Health Assessment API is running!" });
});
app.get("/favicon.ico", (req, res) => res.status(204).end());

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