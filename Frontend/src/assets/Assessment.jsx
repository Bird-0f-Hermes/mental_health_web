import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { depressionQuestions, anxietyQuestions, stressQuestions, answerOptions, stressAnswerOptions } from './questions';
//////////////////////////////////////////////////////////////////////////////////
const BACKEND_URL = import.meta.env.VITE_REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
//////////////////////////////////////////////////////////////////////////////////
const Assessment = ({ userId }) => {
  const navigate = useNavigate();
  const [currentSection, setCurrentSection] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState({
    depression: {},
    anxiety: {},
    stress: {}
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  ////////////////////////////////////////////////////////
  const sections = [
    { name: 'Depression', questions: depressionQuestions, key: 'depression', options: answerOptions },
    { name: 'Anxiety', questions: anxietyQuestions, key: 'anxiety', options: answerOptions },
    { name: 'Stress', questions: stressQuestions, key: 'stress', options: stressAnswerOptions }
  ];
  //
  const currentSectionData = sections[currentSection];
  const question = currentSectionData.questions[currentQuestion];
  const totalQuestions = currentSectionData.questions.length;
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;

  const handleAnswer = (value) => {
    // Save the response for the current question
    setResponses(prev => ({
      ...prev,
      [currentSectionData.key]: {
        ...prev[currentSectionData.key],
        [question.id]: value
      }
    }));
    // Move to next question after a short delay for better UX
    setTimeout(() => {
      if (currentQuestion < totalQuestions - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else if (currentSection < sections.length - 1) {
        setCurrentSection(currentSection + 1);
        setCurrentQuestion(0);
      } else {
        handleSubmit();
      }
    }, 300);
  };
  // Handle going back to previous question
  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    } else if (currentSection > 0) {
      setCurrentSection(currentSection - 1);
      setCurrentQuestion(sections[currentSection - 1].questions.length - 1);
    }
  };
  // Handle final submission of assessment
  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const payload = {
        user_id: userId,
        depression_responses: Object.entries(responses.depression).map(([question_id, answer]) => ({
          question_id,
          answer
        })),
        anxiety_responses: Object.entries(responses.anxiety).map(([question_id, answer]) => ({
          question_id,
          answer
        })),
        stress_responses: Object.entries(responses.stress).map(([question_id, answer]) => ({
          question_id,
          answer
        }))
      };

      const response = await axios.post(`${API}/assessments`, payload, {withCredentials: true,});
      navigate(`/results/${response.data.id}`);
    } catch (error) {
      console.error('Error submitting assessment:', error);
      alert('There was an error submitting your assessment. Please try again.');
      setIsSubmitting(false);
    }
  };

  const currentAnswer = responses[currentSectionData.key][question?.id];
  //////////////////////////////////////////////////////////////////////////////////
  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="noise-texture" />
      
      <div className="relative z-10">
        <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/50 border-b border-stone-200/60">
          <div className="max-w-5xl mx-auto px-6 py-4">
            <div className="flex justify-between items-center mb-4">
              <button
                onClick={() => navigate('/landing')}
                data-testid="back-to-home-button"
                className="text-slate-600 hover:text-primary transition-colors text-sm font-medium flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                Home
              </button>
              <span className="text-sm font-sans text-slate-500 uppercase tracking-widest">
                {currentSectionData.name}
              </span>
            </div>
            <div className="w-full bg-stone-200/60 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </nav>

        <section className="max-w-3xl mx-auto px-6 py-12">
          <motion.div
            key={`${currentSection}-${currentQuestion}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="glass-card shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-3xl p-8 md:p-12"
          >
            {/*Question Text*/}
            <div className="mb-8">
              <p className="text-sm font-sans text-slate-500 uppercase tracking-widest mb-4">
                Question {currentQuestion + 1} of {totalQuestions}
              </p>
              <h2 className="text-2xl md:text-3xl font-serif font-medium text-slate-800 leading-relaxed">
                Over the last 2 weeks, how often have you been bothered by:
                <br />
                <span className="text-primary">{question?.text}?</span>
              </h2>
            </div>
            
            {/*Answer Options*/}
            {/*Answer Options*/}
{question?.openEnded ? (
  <div className="space-y-4">
    <textarea
      className="w-full p-5 rounded-2xl border-2 border-stone-200/60 bg-white/50 
                 focus:border-primary focus:outline-none text-slate-700 
                 resize-none font-sans text-base"
      rows={5}
      placeholder="Describe how you've been feeling..."
      value={currentAnswer || ''}
      onChange={(e) => {
        setResponses(prev => ({
          ...prev,
          [currentSectionData.key]: {
            ...prev[currentSectionData.key],
            [question.id]: e.target.value
          }
        }));
      }}
    />
    <button
      onClick={() => handleAnswer(currentAnswer || '')}
      disabled={!currentAnswer?.trim()}
      className="w-full p-5 rounded-2xl bg-primary text-white font-medium 
                 disabled:opacity-40 transition-all duration-200 flex items-center 
                 justify-center gap-2"
    >
      {currentQuestion < totalQuestions - 1 || currentSection < sections.length - 1
        ? <><span>Next</span><ChevronRight className="w-4 h-4" /></>
        : <><span>Submit</span><Check className="w-4 h-4" /></>
      }
    </button>
  </div>
) : (
  <div className="space-y-3" data-testid="answer-options">
    {currentSectionData.options.map((option) => (
      <button
        key={option.value}
        onClick={() => handleAnswer(option.value)}
        data-testid={`answer-option-${option.value}`}
        className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 ${
          currentAnswer === option.value
            ? 'border-primary bg-primary/5 shadow-sm'
            : 'border-stone-200/60 bg-white/50 hover:border-primary/50 hover:bg-primary/5'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-base font-sans text-slate-700 font-medium">
            {option.label}
          </span>
          {currentAnswer === option.value && (
            <Check className="w-5 h-5 text-primary" strokeWidth={2} />
          )}
        </div>
      </button>
    ))}
  </div>
)}

            {/*Previous Button*/}
            {currentQuestion > 0 || currentSection > 0 ? (
              <button
                onClick={handlePrevious}
                data-testid="previous-button"
                className="mt-8 text-slate-600 hover:text-primary transition-colors text-sm font-medium flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous Question
              </button>
            ) : null}
          </motion.div>

          {isSubmitting && (
            <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="glass-card rounded-3xl p-8 text-center">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-base font-sans text-slate-600">Analyzing your responses...</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Assessment;
