import { useState, useEffect } from 'react';
import api from '../utils/api';

export function useAssessment(assessmentId) {
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!assessmentId) return;
    api.get(`/assessments/${assessmentId}`)
      .then(res => setAssessment(res.data))
      .catch(err => {
        console.error('Error fetching assessment:', err);
        setError(err);
      })
      .finally(() => setLoading(false));
  }, [assessmentId]);

  return { assessment, loading, error };
}