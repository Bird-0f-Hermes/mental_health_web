import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, Heart, Brain, Activity, ChevronLeft, Sparkles } from 'lucide-react';
import { useAssessment } from '../hooks/useAssessment';
import { getScoreColor, getLevelMessage } from '../utils/scores';

const Results = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const { assessment, loading } = useAssessment(assessmentId);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Assessment not found</p>
      </div>
    );
  }

  const scoreCards = [
    { icon: Brain,    label: 'Depression', score: assessment.depression_score, max: 27, level: assessment.depression_level, category: 'depression', testId: 'depression-score-card', delay: 0.1 },
    { icon: Heart,    label: 'Anxiety',    score: assessment.anxiety_score,    max: 21, level: assessment.anxiety_level,    category: 'anxiety',    testId: 'anxiety-score-card',    delay: 0.2 },
    { icon: Activity, label: 'Stress',     score: assessment.stress_score,     max: 40, level: assessment.stress_level,     category: 'stress',     testId: 'stress-score-card',     delay: 0.3 },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="noise-texture" />

      <div className="relative z-10">
        <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/50 border-b border-stone-200/60">
          <div className="max-w-5xl mx-auto px-6 py-4">
            <button
              onClick={() => navigate('/landing')}
              data-testid="back-to-home-button"
              className="text-slate-600 hover:text-primary transition-colors text-sm font-medium flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Home
            </button>
          </div>
        </nav>

        <section className="max-w-5xl mx-auto px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-serif tracking-tight font-medium text-slate-800 mb-4">
              Your Assessment Results
            </h1>
            <p className="text-lg font-sans text-slate-600 leading-relaxed">
              Here's what your responses reveal about your current mental health
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {scoreCards.map(({ icon: Icon, label, score, max, level, category, testId, delay }) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay }}
                className="glass-card shadow-sm rounded-3xl p-8"
                data-testid={testId}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-serif font-medium text-slate-700">{label}</h3>
                </div>
                <div className="mb-4">
                  <div className="text-4xl font-serif font-medium text-slate-800 mb-2">
                    {score}<span className="text-2xl text-slate-500">/{max}</span>
                  </div>
                  <div
                    className="inline-block px-4 py-1 rounded-full text-sm font-medium"
                    style={{ backgroundColor: getScoreColor(level), color: '#1E293B' }}
                  >
                    {level}
                  </div>
                </div>
                <p className="text-sm font-sans text-slate-600 leading-relaxed">
                  {getLevelMessage(category, level)}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="glass-card shadow-sm rounded-3xl p-8 md:p-12 mb-8"
          >
            <div className="text-center mb-8">
              <h2 className="text-3xl font-serif font-medium text-slate-800 mb-4">What's Next?</h2>
              <p className="text-base font-sans text-slate-600 leading-relaxed max-w-2xl mx-auto">
                These results are a starting point for understanding your mental health. Get personalized
                recommendations and resources to support your wellness journey.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate(`/recommendations/${assessmentId}`)}
                data-testid="view-recommendations-button"
                className="bg-primary text-white hover:bg-primary/90 rounded-full px-8 py-3 font-medium transition-transform active:scale-95 shadow-sm hover:shadow-md inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" strokeWidth={1.5} />
                Get Personalized Recommendations
              </button>
              <button
                onClick={() => navigate('/history')}
                data-testid="view-history-button"
                className="bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-full px-8 py-3 font-medium inline-flex items-center justify-center gap-2"
              >
                <TrendingUp className="w-5 h-5" strokeWidth={1.5} />
                View History
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-center py-8"
          >
            <p className="text-sm font-sans text-slate-500 uppercase tracking-widest mb-4">Important Note</p>
            <p className="text-base font-sans text-slate-600 leading-relaxed max-w-2xl mx-auto">
              This assessment is for informational purposes only and is not a substitute for professional
              mental health care. If you're in crisis, please call 988 or contact your campus counseling center.
            </p>
          </motion.div>
        </section>
      </div>
    </div>
  );
};

export default Results;