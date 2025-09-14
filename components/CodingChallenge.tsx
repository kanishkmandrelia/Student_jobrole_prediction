import React, { useState, useEffect } from 'react';
import { getCodingChallenge, evaluateCodeSolution } from '../services/geminiService';
import type { CodingChallengeData, EvaluationResult } from '../types';

interface CodingChallengeProps {
  jobRole: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  language: string;
  onEnd: () => void;
}

const Loader: React.FC<{text: string}> = ({text}) => (
    <div className="flex items-center justify-center p-4">
        <svg className="animate-spin h-5 w-5 mr-3 text-blue-500" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span>{text}</span>
    </div>
);

const CodingChallenge: React.FC<CodingChallengeProps> = ({ jobRole, difficulty, language, onEnd }) => {
  const [challenge, setChallenge] = useState<CodingChallengeData | null>(null);
  const [solution, setSolution] = useState('');
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChallenge = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const challengeData = await getCodingChallenge(jobRole, difficulty, language);
        setChallenge(challengeData);
        setSolution(challengeData.functionStub);
      } catch (err) {
        setError('Failed to load the coding challenge. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchChallenge();
  }, [jobRole, difficulty, language]);

  const handleSubmit = async () => {
    if (!challenge) return;
    try {
        setIsEvaluating(true);
        setResult(null);
        setError(null);
        const evalResult = await evaluateCodeSolution(challenge.problemStatement, solution);
        setResult(evalResult);
    } catch (err) {
        setError('Failed to evaluate your solution. Please try again.');
        console.error(err);
    } finally {
        setIsEvaluating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center p-8">
        <Loader text={`Generating ${difficulty} ${language} challenge for a ${jobRole}...`} />
      </div>
    );
  }

  if (error && !challenge) {
    return <div className="text-center p-8 text-red-500">{error}</div>;
  }

  return (
    <div className="animate-fade-in">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-slate-800">Coding Challenge: {difficulty} ({language})</h2>
            <button onClick={onEnd} className="text-sm font-medium text-blue-600 hover:text-blue-800">Back to Dashboard</button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="font-bold text-lg mb-2 text-slate-900">Problem Statement</h3>
                <p className="text-slate-600 whitespace-pre-wrap">{challenge?.problemStatement}</p>
                <h3 className="font-bold text-lg mt-4 mb-2 text-slate-900">Examples</h3>
                <pre className="bg-slate-100 p-3 rounded-md text-sm text-slate-700 whitespace-pre-wrap">{challenge?.examples}</pre>
            </div>
            <div className="bg-slate-800 p-6 rounded-lg shadow-md flex flex-col">
                <h3 className="font-bold text-lg mb-2 text-slate-100">Your Solution</h3>
                <textarea
                    value={solution}
                    onChange={(e) => setSolution(e.target.value)}
                    className="flex-grow w-full p-4 border border-slate-600 rounded-md font-mono text-sm bg-slate-900 text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                    placeholder="Write your code here..."
                    spellCheck="false"
                />
                <button
                    onClick={handleSubmit}
                    disabled={isEvaluating}
                    className="mt-4 w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
                >
                    {isEvaluating ? 'Evaluating...' : 'Submit Solution'}
                </button>
            </div>
        </div>
        {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}
        {result && (
            <div className={`mt-6 p-6 rounded-lg shadow-md animate-fade-in ${result.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} border`}>
                <h3 className={`font-bold text-lg mb-2 ${result.isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                    {result.isCorrect ? 'Correct!' : 'Needs Improvement'}
                </h3>
                <p className="text-slate-700 whitespace-pre-wrap">{result.feedback}</p>
                 {result.suggestedSolution && (
                    <div className="mt-4">
                        <h4 className="font-semibold text-slate-800">Suggested Solution:</h4>
                        <pre className="bg-slate-200 p-3 rounded-md text-sm mt-2 whitespace-pre-wrap"><code>{result.suggestedSolution}</code></pre>
                    </div>
                )}
            </div>
        )}
    </div>
  );
};

export default CodingChallenge;