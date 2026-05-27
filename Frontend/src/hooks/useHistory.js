import { useState, useEffect } from 'react';
import api from '../utils/api';

export function useHistory() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/assessments/history/me')
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : res.data.assessments ?? [];
        setAssessments(data);
      })
      .catch(err => {
        console.error('Error fetching history:', err);
        setError(err);
        setAssessments([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return { assessments, loading, error };
}