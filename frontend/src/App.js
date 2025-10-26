import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import './App.css';

// Import pages
import Header from './components/Header';
import Home from './pages/Home';
import Jobs from './pages/Jobs';
import CandidateLogin from './pages/CandidateLogin';
import EmployerLogin from './pages/EmployerLogin';
import CandidateDashboard from './pages/CandidateDashboard';
import EmployerDashboard from './pages/EmployerDashboard';
import ATSAnalyzer from './pages/ATSAnalyzer';
import ResumeBuilder from './pages/ResumeBuilder';
import CoverLetterGenerator from './pages/CoverLetterGenerator';
import SalaryGuide from './pages/SalaryGuide';
import JobPosting from './pages/JobPosting';
import ResumeScreening from './pages/ResumeScreening';
import JDGenerator from './pages/JDGenerator';
import { Toaster } from './components/ui/sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Create axios instance
export const api = axios.create({
  baseURL: API,
});

// User context
export const UserContext = React.createContext(null);

function App() {
  const [user, setUser] = useState(null);
  const [credits, setCredits] = useState(3);

  useEffect(() => {
    // Load user from localStorage
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      if (userData.role === 'candidate') {
        fetchCredits(userData.id);
      }
    }
  }, []);

  const fetchCredits = async (userId) => {
    try {
      const response = await api.get(`/auth/credits/${userId}`);
      setCredits(response.data.credits);
    } catch (error) {
      console.error('Error fetching credits:', error);
    }
  };

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    if (userData.role === 'candidate') {
      setCredits(userData.credits);
    }
  };

  const logout = () => {
    setUser(null);
    setCredits(3);
    localStorage.removeItem('user');
  };

  const refreshCredits = () => {
    if (user && user.role === 'candidate') {
      fetchCredits(user.id);
    }
  };

  return (
    <UserContext.Provider value={{ user, credits, login, logout, refreshCredits }}>
      <BrowserRouter>
        <div className="App min-h-screen bg-background">
          <Header />
          <Toaster position="top-right" />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/candidate/login" element={<CandidateLogin />} />
            <Route path="/employer/login" element={<EmployerLogin />} />
            <Route path="/candidate/dashboard" element={<CandidateDashboard />} />
            <Route path="/employer/dashboard" element={<EmployerDashboard />} />
            <Route path="/candidate/ats-analyzer" element={<ATSAnalyzer />} />
            <Route path="/candidate/resume-builder" element={<ResumeBuilder />} />
            <Route path="/candidate/cover-letter" element={<CoverLetterGenerator />} />
            <Route path="/candidate/salary-guide" element={<SalaryGuide />} />
            <Route path="/employer/post-job" element={<JobPosting />} />
            <Route path="/employer/resume-screening" element={<ResumeScreening />} />
            <Route path="/employer/jd-generator" element={<JDGenerator />} />
          </Routes>
        </div>
      </BrowserRouter>
    </UserContext.Provider>
  );
}

export default App;
