
import React, { useState, useEffect } from 'react';
import { getSkillQuiz } from '../services/geminiService';
import type { SkillAssessment, QuizQuestion } from '../types';

interface SkillQuizProps {
  skills: SkillAssessment[];
  onEnd: () => void;
}

const Loader: React.FC = () => (
    <div className="flex flex-col items-center justify-center text-center p-8 h-64">
      <svg className="animate-spin h-10 w-10 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <h2 className="mt-4 text-lg font-semibold text-slate-700">Generating Your Quiz...</h2>
    </div>
);

const SkillQuiz: React.FC<SkillQuizProps> = ({ skills, onEnd }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const quizQuestions = await getSkillQuiz(skills);
        if(quizQuestions.length === 0) {
            setError("Could not generate a quiz for the selected skills. Please try again later.");
        } else {
            setQuestions(quizQuestions);
        }
      } catch (err) {
        setError('Failed to load the quiz. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchQuiz();
  }, [skills]);

  const handleAnswerSelect = (option: string) => {
    setSelectedAnswer(option);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer) {
      setUserAnswers(prev => [...prev, selectedAnswer]);
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setSelectedAnswer(null);
      } else {
        // Finish quiz
        const finalAnswers = [...userAnswers, selectedAnswer];
        let finalScore = 0;
        questions.forEach((q, index) => {
            if(q.correctAnswer === finalAnswers[index]) {
                finalScore++;
            }
        });
        setScore(finalScore);
        setIsFinished(true);
      }
    }
  };
  
  const getOptionClasses = (option: string) => {
    if (!isFinished) {
      return selectedAnswer === option
        ? 'ring-2 ring-blue-500 bg-blue-100 border-blue-300'
        : 'border-slate-300 hover:bg-slate-100';
    } else {
      const isCorrect = option === questions[currentQuestionIndex].correctAnswer;
      const isSelected = option === userAnswers[currentQuestionIndex];
      if (isCorrect) return 'bg-green-100 border-green-300 ring-2 ring-green-500';
      if (isSelected && !isCorrect) return 'bg-red-100 border-red-300 ring-2 ring-red-500';
      return 'border-slate-300';
    }
  };


  if (isLoading) return <Loader />;
  if (error) return <div className="text-center p-8 text-red-500 bg-white rounded-lg shadow-md">{error}</div>;

  if (isFinished) {
    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg text-center animate-fade-in">
            <h2 className="text-3xl font-bold text-slate-800">Quiz Complete!</h2>
            <p className="mt-4 text-xl text-slate-600">Your Score:</p>
            <p className="text-6xl font-bold my-2">
                <span className={score / questions.length >= 0.7 ? 'text-green-500' : 'text-orange-500'}>
                    {score}
                </span>
                <span className="text-3xl text-slate-400"> / {questions.length}</span>
            </p>
            <div className="mt-6 text-left space-y-4">
                <h3 className="text-lg font-semibold">Review:</h3>
                {questions.map((q, index) => (
                    <div key={index} className="p-3 bg-slate-50 rounded-md border">
                        <p className="font-semibold">{index + 1}. {q.question}</p>
                        <p className={`text-sm ${userAnswers[index] === q.correctAnswer ? 'text-green-700' : 'text-red-700'}`}>
                            Your answer: {userAnswers[index]} {userAnswers[index] !== q.correctAnswer && `(Correct: ${q.correctAnswer})`}
                        </p>
                        <p className="text-xs text-slate-500 mt-1"><em>{q.explanation}</em></p>
                    </div>
                ))}
            </div>
            <button onClick={onEnd} className="mt-8 bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors">
                Back to Dashboard
            </button>
        </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 sm:p-8 rounded-xl shadow-lg animate-fade-in">
      <div className="flex justify-between items-baseline">
        <h2 className="text-2xl font-bold text-slate-800">Skill Quiz</h2>
        <p className="text-slate-500 font-medium">Question {currentQuestionIndex + 1} of {questions.length}</p>
      </div>
      <div className="mt-6">
        <p className="text-lg font-semibold text-slate-700">{currentQuestion.question}</p>
        <div className="mt-4 space-y-3">
          {currentQuestion.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerSelect(option)}
              className={`w-full text-left p-4 border rounded-lg transition-all duration-200 ${getOptionClasses(option)}`}
            >
              {option}
            </button>
          ))}
        </div>
        <div className="mt-6 text-right">
          <button
            onClick={handleNextQuestion}
            disabled={!selectedAnswer}
            className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
          >
            {currentQuestionIndex < questions.length - 1 ? 'Next' : 'Finish Quiz'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SkillQuiz;
