// server.js - ESM (import) version for package.json "type": "module"
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";
import { Pool } from "pg";
import session from "express-session";
import passport from "passport";
import "./config/passport.js";
import connectPgSimple from "connect-pg-simple";

const PgSession = connectPgSimple(session);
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
    store: new PgSession({
      pool: pool,              // reuse your existing pool
      tableName: "session",
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    },
  })
);
app.use(passport.initialize());
app.use(passport.session());

// ─── Helper: create per-user assessments table ───────────────────────────────
async function createUserAssessmentsTable(userId) {
  const tableName = `assessments_${userId.toString().replace(/-/g, "_")}`;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ${tableName} (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id TEXT NOT NULL,
      depression_score INT NOT NULL,
      anxiety_score INT NOT NULL,
      stress_score INT NOT NULL,
      depression_level TEXT NOT NULL,
      anxiety_level TEXT NOT NULL,
      stress_level TEXT NOT NULL,
      timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      depression_responses JSONB NOT NULL,
      anxiety_responses JSONB NOT NULL,
      stress_responses JSONB NOT NULL
    );
  `);
  console.log(`✅ Table ensured: ${tableName}`);
  return tableName;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
app.get(
  "/auth/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

app.get(
  "/auth/google/callback",
  (req, res, next) => {
    passport.authenticate("google", (err, user, info) => {
      console.log("🔁 OAuth callback hit");
      console.log("❌ err:", err);
      console.log("👤 user:", user);
      console.log("ℹ️ info:", info);

      if (err) return next(err);
      if (!user) return res.redirect("/login");

      req.logIn(user, async (loginErr) => {
        if (loginErr) {
          console.error("❌ logIn error:", loginErr);
          return next(loginErr);
        }
        console.log("✅ logIn success, session:", req.session);
        try {
          await createUserAssessmentsTable(req.user.id);
          res.redirect(process.env.CORS_ORIGINS + "/landing");
        } catch (tableErr) {
          next(tableErr);
        }
      });
    })(req, res, next);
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
        secure: false,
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

// ─── Middleware: require login ────────────────────────────────────────────────
function requireAuth(req, res, next) {
  console.log("Session:", req.session);
  console.log("isAuthenticated:", req.isAuthenticated());
  console.log("User:", req.user);
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

// ─── Validation helpers ───────────────────────────────────────────────────────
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
      throw new Error("Invalid depression response format");
    }
  });

  // Anxiety answers are open-ended strings
  body.anxiety_responses.forEach((r) => {
    if (
      typeof r.question_id !== "string" ||
      typeof r.answer !== "string" ||
      !r.answer.trim()
    ) {
      throw new Error("Invalid anxiety response format — answers cannot be empty");
    }
  });

  body.stress_responses.forEach((r) => {
    if (typeof r.question_id !== "string" || typeof r.answer !== "number") {
      throw new Error("Invalid stress response format");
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

// ─── Score calculations ───────────────────────────────────────────────────────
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

async function calculateAnxietyScore(responses) {
  const anxietyQuestions = [
    "Feeling nervous, anxious, or on edge",
    "Not being able to stop or control worrying",
    "Worrying too much about different things",
    "Trouble relaxing",
    "Being so restless that it is hard to sit still",
    "Becoming easily annoyed or irritable",
    "Feeling afraid as if something awful might happen",
  ];

  const formattedAnswers = responses
    .map((r, i) => `Q${i + 1}: ${anxietyQuestions[i]}\nAnswer: ${r.answer}`)
    .join("\n\n");

  const aiResponse = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 100,
        messages: [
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
        temperature: 0.1,
      }),
    }
  );

  const aiData = await aiResponse.json();
  const raw = aiData.choices[0].message.content.trim();
  const { score, level } = JSON.parse(raw);
  return [score, level];
}

function calculateStressScore(responses) {
  const total = responses.reduce((sum, r) => sum + r.answer, 0);
  let level;
  if (total <= 13) level = "Low";
  else if (total <= 26) level = "Moderate";
  else level = "High";
  return [total, level];
}

// ─── Assessment routes ────────────────────────────────────────────────────────
apiRouter.post("/assessments", requireAuth, async (req, res) => {
  try {
    console.log("📥 Request body:", JSON.stringify(req.body, null, 2));
    validateAssessmentSubmit(req.body);

    const user_id = req.user.id;
    const tableName = `assessments_${user_id.toString().replace(/-/g, "_")}`;

    const [depression_score, depression_level] = calculateDepressionScore(
      req.body.depression_responses
    );
    const [anxiety_score, anxiety_level] = await calculateAnxietyScore(
      req.body.anxiety_responses
    );
    const [stress_score, stress_level] = calculateStressScore(
      req.body.stress_responses
    );

    console.log("📊 Scores:", { depression_score, anxiety_score, stress_score });
    console.log(`💾 Inserting into ${tableName}...`);

    const id = uuidv4();
    const timestamp = new Date().toISOString();

    const dbRes = await pool.query(
      `INSERT INTO ${tableName} (id, user_id, depression_score, anxiety_score, stress_score,
        depression_level, anxiety_level, stress_level, timestamp, depression_responses,
        anxiety_responses, stress_responses)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        id,
        user_id,
        depression_score,
        anxiety_score,
        stress_score,
        depression_level,
        anxiety_level,
        stress_level,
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

apiRouter.get("/assessments/history/me", requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id;
    const tableName = `assessments_${user_id.toString().replace(/-/g, "_")}`;
    const dbRes = await pool.query(
      `SELECT * FROM ${tableName} ORDER BY timestamp DESC LIMIT 100`
    );
    res.json(dbRes.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

apiRouter.get("/assessments/:assessment_id", requireAuth, async (req, res) => {
  try {
    const user_id = req.user.id;
    const tableName = `assessments_${user_id.toString().replace(/-/g, "_")}`;

    const dbRes = await pool.query(
      `SELECT * FROM ${tableName} WHERE id = $1`,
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

// ─── Recommendations ──────────────────────────────────────────────────────────
apiRouter.post("/recommendations", requireAuth, async (req, res) => {
  try {
    validateRecommendationRequest(req.body);

    const user_id = req.user.id;
    const tableName = `assessments_${user_id.toString().replace(/-/g, "_")}`;

    const dbRes = await pool.query(
      `SELECT * FROM ${tableName} WHERE id = $1`,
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

    const aiResponse = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          max_tokens: 1024,
          messages: [{ role: "user", content: prompt }],
        }),
      }
    );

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

// ─── Root ─────────────────────────────────────────────────────────────────────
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