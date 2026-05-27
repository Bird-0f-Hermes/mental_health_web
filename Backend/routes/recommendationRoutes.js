import express from "express";
import { pool } from "../config/db.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validateRecommendationRequest } from "../validators/assessmentValidator.js";
import { getRecommendationsFromAI } from "../services/aiService.js";
import { getTableName } from "../db/tableHelper.js";

const router = express.Router();

const RESOURCES = [
  "Campus Counseling Center — Free confidential support",
  "Crisis Text Line — Text HOME to 741741",
  "Headspace — Meditation and mindfulness app",
  "Student Wellness Programs — Check your university portal",
  "988 Suicide & Crisis Lifeline — Call or text 988",
];

// POST /api/recommendations
router.post("/", requireAuth, async (req, res) => {
  try {
    validateRecommendationRequest(req.body);

    const tableName = getTableName(req.user.id);
    const dbRes = await pool.query(
      `SELECT * FROM ${tableName} WHERE id = $1`,
      [req.body.assessment_id]
    );
    if (dbRes.rows.length === 0) {
      return res.status(404).json({ detail: "Assessment not found" });
    }

    const recommendations = await getRecommendationsFromAI(dbRes.rows[0]);
    res.json({ recommendations, resources: RESOURCES });
  } catch (error) {
    console.error("❌ Recommendations error:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;