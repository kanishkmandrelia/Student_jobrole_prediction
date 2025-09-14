import React from 'react';

interface LandingPageProps {
  onStart: () => void;
}

const FeatureIcon: React.FC<{ icon: React.ReactNode, color: string }> = ({ icon, color }) => (
  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg ${color}`}>
    {icon}
  </div>
);

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="text-center py-16 md:py-24">
      <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 tracking-tight">
        Welcome to <span className="text-blue-600">CareerVision</span>
      </h1>
      <p className="mt-4 text-lg md:text-xl text-slate-600 max-w-2xl mx-auto">
        Your personal AI career counselor. Analyze your profile, predict your ideal tech role, and get a personalized roadmap to success.
      </p>
      <p className="mt-2 font-semibold text-slate-600 text-lg">See your future, shape your path.</p>
      <div className="mt-8">
        <button
          onClick={onStart}
          className="bg-blue-600 text-white font-bold py-3 px-8 rounded-full hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
        >
          Get Started & Unlock Features
        </button>
      </div>

      <div className="mt-24 max-w-5xl mx-auto">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Go Beyond Planning. Start Practicing.</h2>
          <p className="mt-4 text-lg text-slate-600">CareerVision isn't just about showing you the path. It gives you the tools to walk it.</p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {/* Card 1: Main Analysis */}
          <div className="p-8 bg-white rounded-2xl shadow-lg border border-slate-200/50 transform hover:-translate-y-2 transition-transform duration-300">
            <FeatureIcon color="bg-blue-100 text-blue-600" icon={
              <svg xmlns="http://www.w.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            } />
            <h3 className="mt-4 font-bold text-xl text-slate-800">AI Career Analysis</h3>
            <p className="text-slate-600 mt-2">Get a complete breakdown of your skills, your ideal job role, and a personalized roadmap to get you there.</p>
          </div>
          {/* Card 2: Coding Practice */}
          <div className="p-8 bg-white rounded-2xl shadow-lg border border-slate-200/50 transform hover:-translate-y-2 transition-transform duration-300">
            <FeatureIcon color="bg-green-100 text-green-600" icon={
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 16l-4-16M6 9l-4 4 4 4M18 9l4 4-4 4" /></svg>
            } />
            <h3 className="mt-4 font-bold text-xl text-slate-800">Coding Practice Zone</h3>
            <p className="text-slate-600 mt-2">Tackle AI-generated coding challenges (Easy, Medium, Hard) tailored to your target role and get instant feedback.</p>
          </div>
          {/* Card 3: Skill Quiz */}
          <div className="p-8 bg-white rounded-2xl shadow-lg border border-slate-200/50 transform hover:-translate-y-2 transition-transform duration-300">
            <FeatureIcon color="bg-orange-100 text-orange-600" icon={
              <svg xmlns="http://www.w.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.546-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            } />
            <h3 className="mt-4 font-bold text-xl text-slate-800">Personalized Skill Quizzes</h3>
            <p className="text-slate-600 mt-2">Test your knowledge with custom quizzes that target your weakest areas for efficient, focused learning.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;