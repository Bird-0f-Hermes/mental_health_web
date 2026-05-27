export function getScoreColor(level) {
  if (level === 'Minimal' || level === 'Low') return '#A7C4BC';
  if (level === 'Mild' || level === 'Moderate') return '#FDE68A';
  return '#FECACA';
}

export function getLevelMessage(category, level) {
  const messages = {
    depression: {
      Minimal: 'Your depression score indicates minimal symptoms.',
      Mild: 'You may be experiencing mild depressive symptoms.',
      Moderate: 'You may be experiencing moderate depressive symptoms.',
      'Moderately Severe': 'You may be experiencing moderately severe depressive symptoms.',
      Severe: 'You may be experiencing severe depressive symptoms.',
    },
    anxiety: {
      Minimal: 'Your anxiety score indicates minimal symptoms.',
      Mild: 'You may be experiencing mild anxiety symptoms.',
      Moderate: 'You may be experiencing moderate anxiety symptoms.',
      Severe: 'You may be experiencing severe anxiety symptoms.',
    },
    stress: {
      Low: 'Your stress level appears to be low.',
      Moderate: 'Your stress level appears to be moderate.',
      High: 'Your stress level appears to be high.',
    },
  };
  return messages[category]?.[level] ?? '';
}

export function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}