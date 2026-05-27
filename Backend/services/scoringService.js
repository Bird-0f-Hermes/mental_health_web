export function calculateDepressionScore(responses) {
  const total = responses.reduce((sum, r) => sum + r.answer, 0);
  let level;
  if (total <= 4) level = "Minimal";
  else if (total <= 9) level = "Mild";
  else if (total <= 14) level = "Moderate";
  else if (total <= 19) level = "Moderately Severe";
  else level = "Severe";
  return [total, level];
}

export function calculateStressScore(responses) {
  const total = responses.reduce((sum, r) => sum + r.answer, 0);
  let level;
  if (total <= 13) level = "Low";
  else if (total <= 26) level = "Moderate";
  else level = "High";
  return [total, level];
}