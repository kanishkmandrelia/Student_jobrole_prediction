export enum AppState {
  Loading,
  Landing,
  Survey,
  Dashboard,
  ResumeUpload, // New state for resume input
  Interview,
  CodingChallenge,
  Quiz,
}

export interface SurveyData {
  name: string;
  location: string;
  cgpa: string;
  courses: string;
  skills: string[];
  hackathons: string;
  projectsCount: string;
  projectDetails: string;
  certifications: string;
}

export interface PredictedRole {
  title: string;
  confidenceScore: number;
  summary: string;
}

export interface SkillAssessment {
  skill: string;
  reason: string;
  importance: number; // How critical the skill is for the role (1-10)
  proficiency: number; // User's current level for that skill (0-10)
}

export interface RoadmapPeriod {
  title: string;
  points: string[];
}

export interface Roadmap {
  "0-3 months": RoadmapPeriod;
  "3-6 months": RoadmapPeriod;
  "6-12 months": RoadmapPeriod;
}

export interface CareerAnalysis {
  predictedRole: PredictedRole;
  skillAssessment: SkillAssessment[];
  roadmap: Roadmap;
}

// FIX: Define the UserProfile interface to resolve an import error in services/firebase.ts.
export interface UserProfile {
  surveyData: SurveyData;
  careerAnalysis: CareerAnalysis;
}

export interface JobOpening {
    title: string;
    company: string;
    url: string;
    description: string;
}

export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
}

export interface CodingChallengeData {
    problemStatement: string;
    functionStub: string;
    examples: string;
}

export interface EvaluationResult {
    isCorrect: boolean;
    feedback: string;
    suggestedSolution?: string;
}

export interface QuizQuestion {
    question: string;
    options: string[];
    // The correct answer is one of the strings in the options array.
    correctAnswer: string; 
    explanation: string;
}