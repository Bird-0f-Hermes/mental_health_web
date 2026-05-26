import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { ChevronLeft, Sparkles, BookOpen, Phone, Heart, Home } from 'lucide-react';

const BACKEND_URL = import.meta.env.VITE_REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Recommendations = ({ userId }) => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations();
  }, [assessmentId]);

  const fetchRecommendations = async () => {
    try {
      const response = await axios.post(`${API}/recommendations`, {
        assessment_id: assessmentId
      }, { withCredentials: true });
      setRecommendations(response.data);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card rounded-3xl p-8 text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-base font-sans text-slate-600">Generating personalized recommendations...</p>
        </div>
      </div>
    );
  }

  if (!recommendations) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">Unable to load recommendations</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="noise-texture" />
      
      <div className="relative z-10">
        <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/50 border-b border-stone-200/60">
          <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
            <button
              onClick={() => navigate(`/results/${assessmentId}`)}
              data-testid="back-to-results-button"
              className="text-slate-600 hover:text-primary transition-colors text-sm font-medium flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to Results
            </button>
            <button
              onClick={() => navigate('/landing')}
              data-testid="home-button"
              className="text-slate-600 hover:text-primary transition-colors text-sm font-medium flex items-center gap-2"
            >
              <Home className="w-4 h-4" />
              Home
            </button>
          </div>
        </nav>

        <section className="max-w-4xl mx-auto px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Sparkles className="w-8 h-8 text-primary" strokeWidth={1.5} />
            </div>
            <h1 className="text-4xl md:text-5xl font-serif tracking-tight font-medium text-slate-800 mb-4">
              Your Personalized Recommendations
            </h1>
            <p className="text-lg font-sans text-slate-600 leading-relaxed">
              Based on your assessment, here are some ways to support your mental wellness
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="glass-card shadow-sm rounded-3xl p-8 md:p-12 mb-8"
            data-testid="ai-recommendations"
          >
            <div className="flex items-center gap-3 mb-6">
              <Heart className="w-6 h-6 text-primary" strokeWidth={1.5} />
              <h2 className="text-2xl font-serif font-medium text-slate-800">Just for You</h2>
            </div>
            <div className="prose prose-slate max-w-none">
              <div className="text-base font-sans text-slate-700 leading-relaxed whitespace-pre-line">
                {recommendations.recommendations}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="glass-card shadow-sm rounded-3xl p-8 md:p-12 mb-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <BookOpen className="w-6 h-6 text-primary" strokeWidth={1.5} />
              <h2 className="text-2xl font-serif font-medium text-slate-800">Helpful Resources</h2>
            </div>
            <div className="space-y-4">
              {recommendations.resources.map((resource, index) => (
                <div
                  key={index}
                  className="p-4 bg-white/50 rounded-2xl border border-stone-200/60 hover:border-primary/50 transition-all"
                  data-testid={`resource-${index}`}
                >
                  <p className="text-base font-sans text-slate-700">{resource}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="glass-card shadow-sm rounded-3xl p-8 bg-[#FDE68A]/20 border-2 border-[#FDE68A]"
          >
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-[#FDE68A] flex items-center justify-center flex-shrink-0">
                <Phone className="w-5 h-5 text-slate-800" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="text-xl font-serif font-medium text-slate-800 mb-2">Need Immediate Support?</h3>
                <p className="text-base font-sans text-slate-700 leading-relaxed mb-3">
                  If you're experiencing a mental health crisis or having thoughts of self-harm, please reach out for immediate help:
                </p>
                <ul className="space-y-2 text-base font-sans text-slate-700">
                  <li><strong>988 Suicide & Crisis Lifeline:</strong> Call or text 988</li>
                  <li><strong>Crisis Text Line:</strong> Text HOME to 741741</li>
                  <li><strong>Campus Counseling:</strong> Contact your university counseling center</li>
                  <li><strong>Emergency:</strong> Call 911 or go to your nearest emergency room</li>
                </ul>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-center mt-12"
          >
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/history')}
                data-testid="view-history-button"
                className="bg-primary text-white hover:bg-primary/90 rounded-full px-8 py-3 font-medium transition-transform active:scale-95 shadow-sm hover:shadow-md"
              >
                View My History
              </button>
              <button
                onClick={() => navigate('/assessment')}
                data-testid="new-assessment-button"
                className="bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-full px-8 py-3 font-medium"
              >
                Take New Assessment
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-12"
          >
            <img
              src="https://images.unsplash.com/photo-1763890965393-1cea435581ab?crop=entropy&cs=srgb&fm=jpg&q=85"
              alt="Student in peaceful sunlight"
              className="w-full h-64 object-cover rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
            />
          </motion.div>
        </section>
      </div>
    </div>
  );
};

export default Recommendations;