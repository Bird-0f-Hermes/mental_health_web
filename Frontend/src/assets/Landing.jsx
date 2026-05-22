import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Heart, Activity, Clock } from 'lucide-react';
//////////////////////////////////////////////////////////////////////////////////
const Landing = ({ userId }) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="noise-texture" />
      
      <div className="relative z-10">
        <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/50 border-b border-stone-200/60">
          <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Heart className="w-6 h-6 text-primary" strokeWidth={1.5} />
              <span className="text-xl font-serif font-medium text-slate-800">MindSpace</span>
            </div>
            <button
              onClick={() => navigate('/history')}
              data-testid="history-nav-button"
              className="text-slate-600 hover:text-primary transition-colors text-sm font-medium"
            >
              My History
            </button>
            <button
              onClick={() => { window.location.href = "http://localhost:5000/auth/logout"; }}
              data-testid="dashboard-nav-button"
              className="text-slate-600 hover:text-red-700 transition-colors text-sm font-medium"
            >
              logout
            </button>
          </div>
        </nav>
        
        <section className="max-w-5xl mx-auto px-6 py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="text-center mb-16"
          >
            <div className="text-4xl md:text-5xl lg:text-6xl font-serif tracking-tight font-medium text-slate-800 mb-6">
              Your mental wellness
              <br />
              <span className="text-primary ">matters</span>
            </div>
            <p className="text-lg font-sans text-slate-600 leading-relaxed max-w-2xl mx-auto mb-12">
              Take a moment to check in with yourself. Our confidential assessment helps you understand your mental health and provides personalized support.
            </p>
            <button 
              onClick={() => navigate('/assessment')}
              data-testid="start-assessment-button"
              className=" text-white bg-primary hover:bg-primary/90 rounded-full px-8 py-3 font-medium transition-transform active:scale-95 shadow-sm hover:shadow-md inline-flex items-center gap-2"
            >
              <Brain className="w-5 h-5" strokeWidth={1.5} />
              Start Assessment
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
            className="mb-16"
          >
            <img
              src="https://images.unsplash.com/photo-1590417975638-1f8d37cf22df?crop=entropy&cs=srgb&fm=jpg&q=85"
              alt="Calming plant"
              className="w-full h-96 object-cover rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
            />
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 mb-16">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="glass-card shadow-sm hover:shadow-md transition-all duration-300 rounded-3xl p-8"
              data-testid="feature-card-comprehensive"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Activity className="w-6 h-6 text-primary" strokeWidth={1.5} />
              </div>
              <h3 className="text-2xl font-serif font-medium text-slate-700 mb-3">Comprehensive</h3>
              <p className="text-base font-sans text-slate-600 leading-relaxed">
                Assess depression, anxiety, and stress levels with validated questionnaires.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="glass-card shadow-sm hover:shadow-md transition-all duration-300 rounded-3xl p-8"
              data-testid="feature-card-personalized"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-primary" strokeWidth={1.5} />
              </div>
              <h3 className="text-2xl font-serif font-medium text-slate-700 mb-3">Personalized</h3>
              <p className="text-base font-sans text-slate-600 leading-relaxed">
                Receive AI-powered insights and recommendations tailored to your results.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="glass-card shadow-sm hover:shadow-md transition-all duration-300 rounded-3xl p-8"
              data-testid="feature-card-track"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-primary" strokeWidth={1.5} />
              </div>
              <h3 className="text-2xl font-serif font-medium text-slate-700 mb-3">Track Progress</h3>
              <p className="text-base font-sans text-slate-600 leading-relaxed">
                Monitor your mental health journey over time and see your progress.
              </p>
            </motion.div>
          </div>

          {/*footer*/}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="text-center py-12"
          >
            <p className="text-sm font-sans text-slate-500 uppercase tracking-widest mb-4">
              Remember
            </p>
            <p className="text-base font-sans text-slate-600 leading-relaxed max-w-2xl mx-auto">
              This assessment is not a diagnostic tool. If you're experiencing a mental health crisis, please reach out to a professional support.
            </p>
          </motion.div>
        </section>
      </div>
    </div>
  );
};

export default Landing;