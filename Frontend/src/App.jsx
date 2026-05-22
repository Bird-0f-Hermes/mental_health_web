import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import LoginPage from './assets/LoginPage'; 
import Landing from './assets/Landing';
import Assessment from './assets/Assessment';
import Results from './assets/Result';
import History from './assets/History';
import Recommendations from './assets/Recommendations';
import './App.css';

function App() {
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    // ✅ Get the real user ID from the backend session
    fetch(`${import.meta.env.VITE_REACT_APP_BACKEND_URL}/auth/me`, {
      credentials: 'include', // sends the session cookie
    })
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUserId(data.user.id); // real DB user id
        }
      })
      .catch(err => console.error('Auth check failed:', err));
  }, []);

  return (
    <div className="App min-h-screen bg-[#FDFCF8]">
      <BrowserRouter>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/landing" element={<Landing userId={userId} />} />
            <Route path="/assessment" element={<Assessment userId={userId} />} />
            <Route path="/results/:assessmentId" element={<Results userId={userId} />} />
            <Route path="/history" element={<History userId={userId} />} />
            <Route path="/recommendations/:assessmentId" element={<Recommendations userId={userId} />} />
          </Routes>
        </AnimatePresence>
      </BrowserRouter>
    </div>
  );
}

export default App;