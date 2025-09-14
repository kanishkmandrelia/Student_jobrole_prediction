import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { CareerAnalysis, JobOpening, SurveyData, RoadmapPeriod, SkillAssessment } from '../types';
import Card from './Card';
import { findJobOpenings } from '../services/geminiService';

declare const jspdf: any;
declare const html2canvas: any;

interface DashboardProps {
  analysis: CareerAnalysis;
  userData: SurveyData;
  onStartInterview: () => void;
  onStartCodingChallenge: (difficulty: 'Easy' | 'Medium' | 'Hard', language: string) => void;
  onStartQuiz: (skills: SkillAssessment[]) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ analysis, userData, onStartInterview, onStartCodingChallenge, onStartQuiz }) => {
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [jobSources, setJobSources] = useState<any[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const roadmapRef = useRef<HTMLDivElement>(null);
  
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [newJobAlerts, setNewJobAlerts] = useState<JobOpening[]>([]);
  const [seenJobUrls, setSeenJobUrls] = useState<Set<string>>(new Set());
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const [codingLanguage, setCodingLanguage] = useState('JavaScript');
  const subscriptionKey = `job-alert-subscription-${analysis.predictedRole.title}-${userData.location}`;

  const fetchJobs = useCallback(async () => {
    setIsLoadingJobs(true);
    try {
      const { jobs, sources } = await findJobOpenings(analysis.predictedRole.title, userData.location);
      setJobs(jobs);
      setJobSources(sources);
      setSeenJobUrls(new Set(jobs.map(j => j.url)));
    } catch (error) {
      console.error("Failed to fetch job openings:", error);
    } finally {
      setIsLoadingJobs(false);
    }
  }, [analysis.predictedRole.title, userData.location]);

  useEffect(() => {
    fetchJobs();
    const savedSubscription = localStorage.getItem(subscriptionKey);
    if (savedSubscription === 'true') {
        setIsSubscribed(true);
    }
  }, [fetchJobs, subscriptionKey]);

  const checkForNewJobs = useCallback(async () => {
    const { jobs: latestJobs } = await findJobOpenings(analysis.predictedRole.title, userData.location);
    const newlyFoundJobs = latestJobs.filter(job => !seenJobUrls.has(job.url));

    if (newlyFoundJobs.length > 0) {
        setNewJobAlerts(prevAlerts => [...newlyFoundJobs, ...prevAlerts]);
        setSeenJobUrls(prevUrls => {
            const newUrls = new Set(prevUrls);
            newlyFoundJobs.forEach(job => newUrls.add(job.url));
            return newUrls;
        });
    }
  }, [analysis.predictedRole.title, userData.location, seenJobUrls]);

  useEffect(() => {
    if (isSubscribed) {
        intervalRef.current = setInterval(checkForNewJobs, 20000);
    } else {
        if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isSubscribed, checkForNewJobs]);

  const handleSubscriptionToggle = () => {
      const newState = !isSubscribed;
      setIsSubscribed(newState);
      localStorage.setItem(subscriptionKey, String(newState));
      if (!newState) {
          setNewJobAlerts([]);
      }
  };

  const handleExportPdf = () => {
    if (roadmapRef.current) {
        const { jsPDF } = jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        const content = roadmapRef.current;
        
        html2canvas(content, { scale: 2 }).then((canvas: any) => {
            const imgData = canvas.toDataURL('image/png');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`CareerVision_Roadmap_${userData.name.replace(/\s/g, '_')}.pdf`);
        });
    }
  };

  const { predictedRole, skillAssessment, roadmap } = analysis;
  const roadmapEntries = Object.entries(roadmap);

  const getImportanceColor = (importance: number): string => {
    if (importance >= 8) return 'bg-red-200';
    if (importance >= 5) return 'bg-orange-200';
    return 'bg-yellow-200';
  };
  
  const handleStartQuiz = () => {
    const weakSkills = skillAssessment.filter(s => s.proficiency < s.importance && s.proficiency < 7);
    onStartQuiz(weakSkills);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-slate-800">Your Personalized Career Dashboard, {userData.name}!</h2>
        <p className="mt-2 text-slate-600">Here's the AI-powered analysis of your profile. Use this as your guide to success.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card title="Predicted Job Role" className="lg:col-span-2">
          <div className="flex items-start">
            <div className="flex-grow">
              <h4 className="text-3xl font-bold text-blue-600">{predictedRole.title}</h4>
              <p className="mt-2 text-slate-600">{predictedRole.summary}</p>
            </div>
            <div className="ml-4 flex-shrink-0">
              <div className="w-24 h-24 rounded-full flex items-center justify-center bg-blue-100 border-4 border-blue-200">
                <span className="text-3xl font-bold text-blue-700">{predictedRole.confidenceScore}%</span>
              </div>
              <p className="text-center text-xs text-slate-500 mt-1">Confidence</p>
            </div>
          </div>
        </Card>
        <Card title="Skill Assessment">
            {skillAssessment.length > 0 ? (
                <div className="space-y-4">
                    {skillAssessment.sort((a, b) => b.importance - a.importance).map((skill, index) => (
                        <div key={index} className="group relative animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs p-2.5 bg-slate-800 text-white text-xs rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity duration-300 pointer-events-none z-10">
                                {skill.reason}
                                <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-slate-800"></div>
                            </div>
                            <div className="flex justify-between items-center mb-1">
                                <span className="text-sm font-medium text-slate-700">{skill.skill}</span>
                                <span className="text-xs font-semibold text-slate-500">
                                    <span className="text-blue-600 font-bold">{skill.proficiency}</span> / {skill.importance}
                                </span>
                            </div>
                            <div className="relative w-full bg-slate-100 rounded-full h-4 overflow-hidden border border-slate-200">
                                <div
                                    className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ease-out ${getImportanceColor(skill.importance)}`}
                                    style={{ width: `${skill.importance * 10}%` }}
                                />
                                <div
                                    className="absolute top-0 left-0 h-full rounded-full bg-blue-500 transition-all duration-1000 ease-out"
                                    style={{ width: `${skill.proficiency * 10}%` }}
                                />
                            </div>
                        </div>
                    ))}
                    <button 
                        onClick={handleStartQuiz}
                        className="w-full mt-4 bg-slate-100 text-slate-700 font-bold py-2 px-4 rounded-lg hover:bg-slate-200 transition-colors duration-300 text-sm"
                    >
                        Test Your Skills
                    </button>
                </div>
            ) : <p>Could not assess skills. Please try again.</p>}
        </Card>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card 
            title="AI Interview Coach" 
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 14a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clipRule="evenodd" /></svg>}
            className="bg-blue-50 border-2 border-dashed border-blue-200 hover:border-blue-300"
          >
            <p>Practice with an AI that asks questions based on <strong>your resume</strong> and your target role of <strong>{predictedRole.title}</strong>. Get instant feedback and improve your confidence.</p>
            <div className="mt-4">
                <button 
                    onClick={onStartInterview} 
                    className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition-all duration-300 transform hover:scale-105 shadow-md"
                >
                    Start Resume-Based Interview
                </button>
            </div>
          </Card>
          <Card
            title="Coding Practice Zone"
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6.3 3.3a1 1 0 011.4 0l6 6a1 1 0 010 1.4l-6 6a1 1 0 01-1.4-1.4L11.58 11 6.3 5.7a1 1 0 010-1.4z" clipRule="evenodd" /><path fillRule="evenodd" d="M3.3 3.3a1 1 0 011.4 0l6 6a1 1 0 010 1.4l-6 6a1 1 0 01-1.4-1.4L8.58 11 3.3 5.7a1 1 0 010-1.4z" clipRule="evenodd" /></svg>}
             className="bg-green-50 border-2 border-dashed border-green-200 hover:border-green-300"
          >
            <p>Hone your skills with AI-generated challenges relevant to a <strong>{predictedRole.title}</strong>. Choose your language and difficulty.</p>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-center gap-2">
                  <span className="text-sm font-medium text-slate-600">Language:</span>
                  <button onClick={() => setCodingLanguage('JavaScript')} className={`px-3 py-1 text-sm rounded-full border ${codingLanguage === 'JavaScript' ? 'bg-yellow-400 text-black font-bold' : 'bg-slate-200 text-slate-700'}`}>JS</button>
                  <button onClick={() => setCodingLanguage('Python')} className={`px-3 py-1 text-sm rounded-full border ${codingLanguage === 'Python' ? 'bg-blue-500 text-white font-bold' : 'bg-slate-200 text-slate-700'}`}>Python</button>
              </div>
               <div className="grid grid-cols-3 gap-2">
                  <button onClick={() => onStartCodingChallenge('Easy', codingLanguage)} className="bg-green-600 text-white font-bold py-2 px-2 rounded-lg hover:bg-green-700 transition-all duration-300 transform hover:scale-105 shadow-md text-sm">Easy</button>
                  <button onClick={() => onStartCodingChallenge('Medium', codingLanguage)} className="bg-orange-500 text-white font-bold py-2 px-2 rounded-lg hover:bg-orange-600 transition-all duration-300 transform hover:scale-105 shadow-md text-sm">Medium</button>
                  <button onClick={() => onStartCodingChallenge('Hard', codingLanguage)} className="bg-red-500 text-white font-bold py-2 px-2 rounded-lg hover:bg-red-600 transition-all duration-300 transform hover:scale-105 shadow-md text-sm">Hard</button>
              </div>
            </div>
          </Card>
      </div>


      <div id="roadmap-container" ref={roadmapRef} className="p-6 bg-white rounded-xl shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-slate-800">Your Personalized Roadmap</h3>
                <button onClick={handleExportPdf} className="hidden-for-pdf bg-blue-500 text-white text-sm font-bold py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors">
                    Export as PDF
                </button>
            </div>
            <div className="flow-root">
                <ul className="-mb-8">
                    {roadmapEntries.map(([period, data], index) => {
                        const isLast = index === roadmapEntries.length - 1;
                        const roadmapPeriod = data as RoadmapPeriod;
                        return (
                            <li key={period}>
                                <div className="relative pb-8 opacity-0 animate-fade-in" style={{ animationDelay: `${index * 200}ms` }}>
                                    {!isLast && <span className="absolute left-5 top-5 -ml-px h-full w-0.5 bg-slate-200" aria-hidden="true"></span>}
                                    <div className="relative flex items-start space-x-4">
                                        <div>
                                            <span className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center ring-8 ring-white text-white font-bold">
                                                {index + 1}
                                            </span>
                                        </div>
                                        <div className="min-w-0 flex-1 pt-1.5">
                                            <h4 className="font-bold text-lg text-blue-700">{period.charAt(0).toUpperCase() + period.slice(1)}</h4>
                                            <p className="font-semibold text-slate-800 mt-0.5 mb-2">{roadmapPeriod.title}</p>
                                            <ul className="list-disc list-inside space-y-2 text-sm text-slate-600">
                                                {roadmapPeriod.points.map((point, i) => (
                                                  <li 
                                                    key={i}
                                                    className="opacity-0 animate-fade-in-up-scale"
                                                    style={{ animationDelay: `${index * 200 + 250 + i * 100}ms` }}
                                                  >
                                                    {point}
                                                  </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </div>


      <Card title="Real-Time Job Alerts" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}>
        <div className="flex items-center justify-between">
            <div>
                <p className="text-slate-600">Get notified about new <strong>{predictedRole.title}</strong> jobs in <strong>{userData.location}</strong>.</p>
            </div>
            <label htmlFor="job-alert-toggle" className="flex items-center cursor-pointer">
                <div className="relative">
                    <input type="checkbox" id="job-alert-toggle" className="sr-only peer" checked={isSubscribed} onChange={handleSubscriptionToggle} />
                    <div className="block bg-slate-200 w-14 h-8 rounded-full peer-checked:bg-blue-300 transition-colors"></div>
                    <div className="absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform transform peer-checked:translate-x-full"></div>
                </div>
                <div className="ml-3 text-slate-700 font-medium">{isSubscribed ? 'ON' : 'OFF'}</div>
            </label>
        </div>
        {isSubscribed && (
            <div className="mt-4 pt-4 border-t border-slate-200">
                <h4 className="font-semibold text-slate-700">New Alerts</h4>
                {newJobAlerts.length > 0 ? (
                    <div className="mt-2 space-y-2 max-h-48 overflow-y-auto pr-2">
                        {newJobAlerts.map((job, index) => (
                            <div key={`${job.url}-${index}`} className="p-2 bg-blue-50 rounded-md border border-blue-200 animate-fade-in">
                                <p className="font-bold text-sm text-blue-800">{job.title}</p>
                                <p className="text-xs text-slate-600">{job.company}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="mt-2 text-sm text-slate-500">Listening for new job postings...</p>
                )}
            </div>
        )}
      </Card>


      <Card title="Latest Job Openings" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}>
        {isLoadingJobs ? (
           <div className="flex flex-col items-center justify-center text-center p-8 h-48">
             <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
             <p className="mt-2 text-slate-500">Searching for roles in {userData.location}...</p>
           </div>
        ) : jobs.length > 0 ? (
          <div className="space-y-4">
            {jobs.slice(0, 5).map((job, index) => (
              <div key={index} className="p-3 bg-slate-50 rounded-lg border border-slate-200 hover:shadow-sm transition-shadow">
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="font-bold text-slate-800">{job.title}</h5>
                    <p className="text-sm text-slate-500">{job.company}</p>
                    <p className="text-sm text-slate-600 mt-1">{job.description}</p>
                  </div>
                  <a href={job.url} target="_blank" rel="noopener noreferrer" className="ml-4 flex-shrink-0 text-sm bg-blue-100 text-blue-700 font-semibold py-1 px-3 rounded-full hover:bg-blue-200">
                    Apply
                  </a>
                </div>
              </div>
            ))}
             {jobSources.length > 0 && (
                <div className="pt-4 mt-4 border-t border-slate-200">
                    <h6 className="text-xs font-semibold text-slate-500">Sources:</h6>
                    <div className="flex flex-wrap gap-2 mt-1">
                        {jobSources.map((source, index) => (
                           source.web && <a key={index} href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline">{source.web.title}</a>
                        ))}
                    </div>
                </div>
            )}
          </div>
        ) : (
          <p>Could not find any job openings for "{predictedRole.title}" in "{userData.location}" at the moment. Try broadening your search location.</p>
        )}
      </Card>
      
    </div>
  );
};

export default Dashboard;