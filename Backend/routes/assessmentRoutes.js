import express from "express";
import { v4 as uuidv4 } from "uuid";
import { pool } from "../config/db.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validateAssessmentSubmit } from "../validators/assessmentValidator.js";
import { calculateDepressionScore, calculateStressScore } from "../services/scoringService.js";
import { scoreAnxietyWithAI } from "../services/aiService.js";
import { getTableName } from "../db/tableHelper.js";

const router = express.Router();

// POST /api/assessments
router.post("/", requireAuth, async (req, res) => {
  try {
    console.log("📥 Request body:", JSON.stringify(req.body, null, 2));
    validateAssessmentSubmit(req.body);

    const user_id = req.user.id;
    const tableName = getTableName(user_id);

    const [depression_score, depression_level] = calculateDepressionScore(
      req.body.depression_responses
    );
    const [anxiety_score, anxiety_level] = await scoreAnxietyWithAI(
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

// GET /api/assessments/history/me
router.get("/history/me", requireAuth, async (req, res) => {
  try {
    const tableName = getTableName(req.user.id);
    const dbRes = await pool.query(
      `SELECT * FROM ${tableName} ORDER BY timestamp DESC LIMIT 100`
    );
    res.json(dbRes.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/assessments/:assessment_id
router.get("/:assessment_id", requireAuth, async (req, res) => {
  try {
    const tableName = getTableName(req.user.id);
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

export default router;