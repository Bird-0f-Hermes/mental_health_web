import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, Calendar, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useHistory } from '../hooks/useHistory';
import { getScoreColor, formatDate } from '../utils/scores';

const getTrend = (current, previous) => {
  if (!previous) return null;
  if (current < previous) return 'down';
  if (current > previous) return 'up';
  return 'same';
};

const TrendIcon = ({ trend }) => {
  if (trend === 'down') return <TrendingDown className="w-4 h-4 text-green-600" />;
  if (trend === 'up')   return <TrendingUp   className="w-4 h-4 text-red-600"   />;
  return <Minus className="w-4 h-4 text-slate-400" />;
};

const History = () => {
  const navigate = useNavigate();
  const { assessments, loading } = useHistory();

  const chartData = [...assessments].reverse().map(a => ({
    name: formatDate(a.timestamp),
    depression: a.depression_score,
    anxiety:    a.anxiety_score,
    stress:     a.stress_score,
  }));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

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
              Your Mental Health Journey
            </h1>
            <p className="text-lg font-sans text-slate-600 leading-relaxed">
              Track your progress over time and see how you're doing
            </p>
          </motion.div>

          {assessments.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="glass-card shadow-sm rounded-3xl p-12 text-center"
            >
              <Calendar className="w-16 h-16 text-primary/30 mx-auto mb-4" strokeWidth={1.5} />
              <h3 className="text-2xl font-serif font-medium text-slate-700 mb-3">No Assessments Yet</h3>
              <p className="text-base font-sans text-slate-600 leading-relaxed mb-6">
                Take your first assessment to start tracking your mental health journey.
              </p>
              <button
                onClick={() => navigate('/assessment')}
                data-testid="start-first-assessment-button"
                className="bg-primary text-white hover:bg-primary/90 rounded-full px-8 py-3 font-medium transition-transform active:scale-95 shadow-sm hover:shadow-md"
              >
                Start Assessment
              </button>
            </motion.div>
          ) : (
            <>
              {assessments.length > 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="glass-card shadow-sm rounded-3xl p-8 mb-8"
                  data-testid="progress-chart"
                >
                  <h2 className="text-2xl font-serif font-medium text-slate-800 mb-6">Progress Over Time</h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 12 }} stroke="#E5E7EB" />
                      <YAxis tick={{ fill: '#64748B', fontSize: 12 }} stroke="#E5E7EB" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(255,255,255,0.95)',
                          border: '1px solid #E5E7EB',
                          borderRadius: '12px',
                          padding: '12px',
                        }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="depression" stroke="#7E9F89" strokeWidth={2} dot={{ fill: '#7E9F89', r: 4 }} />
                      <Line type="monotone" dataKey="anxiety"    stroke="#E6E6FA" strokeWidth={2} dot={{ fill: '#E6E6FA', r: 4 }} />
                      <Line type="monotone" dataKey="stress"     stroke="#FDE68A" strokeWidth={2} dot={{ fill: '#FDE68A', r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <h2 className="text-2xl font-serif font-medium text-slate-800 mb-6">Assessment History</h2>
                <div className="space-y-4">
                  {assessments.map((assessment, index) => {
                    const prev = assessments[index + 1];
                    return (
                      <div
                        key={assessment.id}
                        className="glass-card shadow-sm hover:shadow-md transition-all duration-300 rounded-3xl p-6 cursor-pointer"
                        onClick={() => navigate(`/results/${assessment.id}`)}
                        data-testid={`assessment-card-${index}`}
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-primary" strokeWidth={1.5} />
                            <span className="text-base font-sans text-slate-700 font-medium">
                              {formatDate(assessment.timestamp)}
                            </span>
                          </div>
                          <span className="text-sm font-sans text-slate-500">
                            {new Date(assessment.timestamp).toLocaleTimeString('en-US', {
                              hour: 'numeric', minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          {[
                            { label: 'Depression', score: assessment.depression_score, max: 27, level: assessment.depression_level, trend: getTrend(assessment.depression_score, prev?.depression_score) },
                            { label: 'Anxiety',    score: assessment.anxiety_score,    max: 21, level: assessment.anxiety_level,    trend: getTrend(assessment.anxiety_score,    prev?.anxiety_score)    },
                            { label: 'Stress',     score: assessment.stress_score,     max: 40, level: assessment.stress_level,     trend: getTrend(assessment.stress_score,     prev?.stress_score)     },
                          ].map(({ label, score, max, level, trend }) => (
                            <div key={label}>
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-sm font-sans text-slate-500">{label}</span>
                                {trend && <TrendIcon trend={trend} />}
                              </div>
                              <div className="text-2xl font-serif font-medium text-slate-800">
                                {score}<span className="text-sm text-slate-500">/{max}</span>
                              </div>
                              <div
                                className="inline-block px-3 py-1 rounded-full text-xs font-medium mt-2"
                                style={{ backgroundColor: getScoreColor(level), color: '#1E293B' }}
                              >
                                {level}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="text-center mt-12"
              >
                <button
                  onClick={() => navigate('/assessment')}
                  data-testid="take-new-assessment-button"
                  className="bg-primary text-white hover:bg-primary/90 rounded-full px-8 py-3 font-medium transition-transform active:scale-95 shadow-sm hover:shadow-md"
                >
                  Take New Assessment
                </button>
              </motion.div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default History;