export function validateAssessmentSubmit(body) {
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

export function validateRecommendationRequest(body) {
  if (typeof body.assessment_id !== "string") {
    throw new Error("assessment_id must be string");
  }
  return true;
}