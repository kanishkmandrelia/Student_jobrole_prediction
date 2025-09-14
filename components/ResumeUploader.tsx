import React, { useState } from 'react';

interface ResumeUploaderProps {
  onSubmit: (resumeText: string) => void;
  onBack: () => void;
}

const ResumeUploader: React.FC<ResumeUploaderProps> = ({ onSubmit, onBack }) => {
  const [resumeText, setResumeText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(resumeText);
  };

  const handleSkip = () => {
    onSubmit(''); // Submit empty string to proceed without a resume
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-xl animate-fade-in">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Prepare for Your Interview</h1>
        <p className="mt-2 text-slate-500">
          For a personalized experience, paste your resume below. The AI will ask questions based on your experience.
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="resume" className="block text-sm font-medium text-slate-700 mb-1">
            Paste your resume here
          </label>
          <textarea
            id="resume"
            name="resume"
            rows={15}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            className="block w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="e.g., John Doe - Software Engineer - ...skills... - ...experience..."
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-md text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all transform hover:scale-105"
          >
            Start Personalized Interview
          </button>
          <button
            type="button"
            onClick={handleSkip}
            className="w-full flex justify-center py-3 px-4 border border-slate-300 rounded-lg shadow-sm text-lg font-bold text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all"
          >
            Skip & Start General Interview
          </button>
        </div>
        <div className="text-center">
            <button onClick={onBack} className="text-sm font-medium text-slate-600 hover:text-blue-600">
                &larr; Back to Dashboard
            </button>
        </div>
      </form>
    </div>
  );
};

export default ResumeUploader;