import React, { useState, useCallback } from 'react';
import LandingPage from './components/LandingPage';
import SurveyForm from './components/SurveyForm';
import Dashboard from './components/Dashboard';
import Loader from './components/Loader';
import ResumeUploader from './components/ResumeUploader';
import InterviewCoach from './components/InterviewCoach';
import CodingChallenge from './components/CodingChallenge';
import SkillQuiz from './components/SkillQuiz';
import { getCareerAnalysis } from './services/geminiService';
import type { SurveyData, CareerAnalysis, SkillAssessment } from './types';
import { AppState } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.Landing);
  const [surveyData, setSurveyData] = useState<SurveyData | null>(null);
  const [analysis, setAnalysis] = useState<CareerAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resumeText, setResumeText] = useState<string>('');
  const [challengeState, setChallengeState] = useState({
    difficulty: 'Medium' as 'Easy' | 'Medium' | 'Hard',
    language: 'JavaScript',
  });
  const [skillsToQuiz, setSkillsToQuiz] = useState<SkillAssessment[]>([]);

  const handleStart = () => {
    setAppState(AppState.Survey);
  };
  
  const handleSurveySubmit = useCallback(async (data: SurveyData) => {
    setAppState(AppState.Loading);
    setSurveyData(data);
    setError(null);
    try {
      const result = await getCareerAnalysis(data);
      setAnalysis(result);
      setAppState(AppState.Dashboard);
    } catch (err) {
      console.error("Error during survey submission process:", err);
      setError("Sorry, we couldn't generate your career plan. Please try again.");
      setAppState(AppState.Survey);
    }
  }, []);

  const handleReset = () => {
    setAppState(AppState.Landing);
    setSurveyData(null);
    setAnalysis(null);
    setError(null);
    setResumeText('');
  };

  const handleStartInterview = () => {
    if (analysis) {
        setAppState(AppState.ResumeUpload);
    }
  };

  const handleResumeSubmit = (text: string) => {
      setResumeText(text);
      setAppState(AppState.Interview);
  };

  const handleEndInterview = () => {
      setAppState(AppState.Dashboard);
  };

  const handleStartCodingChallenge = (difficulty: 'Easy' | 'Medium' | 'Hard', language: string) => {
      setChallengeState({ difficulty, language });
      setAppState(AppState.CodingChallenge);
  };

  const handleEndCodingChallenge = () => {
      setAppState(AppState.Dashboard);
  };

  const handleStartQuiz = (skills: SkillAssessment[]) => {
      setSkillsToQuiz(skills);
      setAppState(AppState.Quiz);
  };

  const handleEndQuiz = () => {
      setAppState(AppState.Dashboard);
  };

  const renderContent = () => {
    switch (appState) {
      case AppState.Loading:
        return <Loader message="Analyzing your profile..." />;
      case AppState.Landing:
        return <LandingPage onStart={handleStart} />;
      case AppState.Survey:
        return <SurveyForm onSubmit={handleSurveySubmit} error={error} />;
      case AppState.Dashboard:
        if (analysis && surveyData) {
          return <Dashboard 
            analysis={analysis} 
            userData={surveyData} 
            onStartInterview={handleStartInterview} 
            onStartCodingChallenge={handleStartCodingChallenge}
            onStartQuiz={handleStartQuiz}
          />;
        }
        handleReset(); 
        return <LandingPage onStart={handleStart} />;
      case AppState.ResumeUpload:
        return <ResumeUploader onSubmit={handleResumeSubmit} onBack={() => setAppState(AppState.Dashboard)} />;
      case AppState.Interview:
        if (analysis) {
            return <InterviewCoach jobRole={analysis.predictedRole.title} resumeText={resumeText} onEndInterview={handleEndInterview} />;
        }
        handleReset();
        return <LandingPage onStart={handleStart} />;
      case AppState.CodingChallenge:
        if (analysis) {
            return <CodingChallenge 
                        jobRole={analysis.predictedRole.title} 
                        difficulty={challengeState.difficulty} 
                        language={challengeState.language}
                        onEnd={handleEndCodingChallenge} />;
        }
        handleReset();
        return <LandingPage onStart={handleStart} />;
      case AppState.Quiz:
        if (analysis) {
            return <SkillQuiz skills={skillsToQuiz} onEnd={handleEndQuiz} />;
        }
        handleReset();
        return <LandingPage onStart={handleStart} />;
      default:
        return <LandingPage onStart={handleStart} />;
    }
  };
  
  const showHeader = appState !== AppState.Landing && appState !== AppState.Loading;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white shadow-sm sticky top-0 z-20 hidden-for-pdf">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center py-3">
                  <div className="flex items-center gap-2">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                       </svg>
                      <h1 className="text-2xl font-bold text-blue-600">CareerVision</h1>
                  </div>
                  {showHeader && (
                      <button 
                          onClick={handleReset} 
                          className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
                      >
                          Start Over
                      </button>
                  )}
              </div>
          </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderContent()}
      </main>
    </div>
  );
};

export default App;