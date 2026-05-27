import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import LoginPage      from './pages/Login';
import Landing        from './pages/Landing';
import Assessment     from './pages/Assessment';
import Results        from './pages/Results';
import History        from './pages/History';
import Recommendations from './pages/Recommendations';

import { BACKEND_URL } from './utils/api';
import './App.css';

function App() {
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    fetch(`${BACKEND_URL}/auth/me`, { credentials: 'include' })
      .then(res => res.json())
      .then(data => { if (data.user) setUserId(data.user.id); })
      .catch(err => console.error('Auth check failed:', err));
  }, []);

  return (
    <div className="App min-h-screen bg-[#FDFCF8]">
      <BrowserRouter>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/"                           element={<LoginPage />} />
            <Route path="/landing"                    element={<Landing        userId={userId} />} />
            <Route path="/assessment"                 element={<Assessment     userId={userId} />} />
            <Route path="/results/:assessmentId"      element={<Results        userId={userId} />} />
            <Route path="/history"                    element={<History        userId={userId} />} />
            <Route path="/recommendations/:assessmentId" element={<Recommendations userId={userId} />} />
          </Routes>
        </AnimatePresence>
      </BrowserRouter>
    </div>
  );
}

export default App;