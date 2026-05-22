import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import LoginPage from './assets/LoginPage'; 
import Landing from './assets/Landing';
import Assessment from './assets/Assessment';
import Results from './assets/Result';
import History from './assets/History';
import { v4 as uuidv4 } from 'uuid';
import Recommendations from './assets/Recommendations';
import './App.css';

function App() {
  const [userId, setUserId] = useState(null);

  useEffect(() => {
  let storedUserId = localStorage.getItem('mental_health_user_id');
  if (!storedUserId) {
    storedUserId = uuidv4(); // generates "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
    localStorage.setItem('mental_health_user_id', storedUserId);
  }
  setUserId(storedUserId);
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
//

export default App;