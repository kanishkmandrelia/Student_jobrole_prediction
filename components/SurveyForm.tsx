import React, { useState } from 'react';
import type { SurveyData } from '../types';
import { SKILL_OPTIONS } from '../constants';

interface SurveyFormProps {
  onSubmit: (data: SurveyData) => void;
  error: string | null;
}

// Icons for visual flair
const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
const MapPinIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const GraduationCapIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" viewBox="0 0 20 20" fill="currentColor"><path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.998.998 0 011.056 0l4-1.82a1 1 0 000-1.84l-4-1.82z" /><path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" /><path fillRule="evenodd" d="M3 14a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM2 6.44l7 3.182a1 1 0 00.908 0l7-3.182V14a1 1 0 01-1 1H3a1 1 0 01-1-1V6.44z" clipRule="evenodd" /></svg>;
const BookIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;

const SurveyForm: React.FC<SurveyFormProps> = ({ onSubmit, error }) => {
  const [formData, setFormData] = useState<SurveyData>({
    name: '',
    location: '',
    cgpa: '',
    courses: '',
    skills: [],
    hackathons: '0',
    projectsCount: '0',
    projectDetails: '',
    certifications: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSkillChange = (skill: string) => {
    setFormData(prev => {
      const newSkills = prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill];
      return { ...prev, skills: newSkills };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-xl animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Create Your Career Profile</h1>
        <p className="mt-2 text-slate-500">Provide your details so our AI can craft your personalized career path.</p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Basic & Academics */}
        <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          <legend className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4 w-full col-span-2">
            About You
          </legend>
          {/* Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">Full Name</label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><UserIcon /></div>
              <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="pl-10 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" required />
            </div>
          </div>
          {/* Location */}
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-slate-700">Your City</label>
            <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><MapPinIcon /></div>
                <input type="text" name="location" id="location" value={formData.location} onChange={handleChange} placeholder="For job searching" className="pl-10 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" required />
            </div>
          </div>
           {/* CGPA */}
          <div>
            <label htmlFor="cgpa" className="block text-sm font-medium text-slate-700">CGPA / Grade</label>
            <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><GraduationCapIcon /></div>
                <input type="text" name="cgpa" id="cgpa" value={formData.cgpa} onChange={handleChange} placeholder="e.g., 8.5/10 or 3.8/4.0" className="pl-10 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" required />
            </div>
          </div>
          {/* Courses */}
          <div>
            <label htmlFor="courses" className="block text-sm font-medium text-slate-700">Relevant Courses</label>
            <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><BookIcon /></div>
                <input type="text" name="courses" id="courses" value={formData.courses} onChange={handleChange} placeholder="e.g., Data Structures, Algorithms" className="pl-10 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
          </div>
        </fieldset>
        
        {/* Section 2: Skills */}
        <fieldset>
          <legend className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4 w-full">Technical Skills</legend>
          <p className="text-sm text-slate-500 mb-4">Select all that apply. This is crucial for an accurate prediction.</p>
          <div className="flex flex-wrap gap-2">
            {SKILL_OPTIONS.map(skill => (
              <button
                key={skill}
                type="button"
                onClick={() => handleSkillChange(skill)}
                className={`px-3 py-1.5 text-sm rounded-full border transition-all duration-200 ${
                  formData.skills.includes(skill)
                    ? 'bg-blue-600 text-white border-blue-600 font-semibold shadow-sm'
                    : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 hover:border-slate-300'
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Section 3: Experience */}
        <fieldset>
          <legend className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-4 w-full">Experience & Portfolio</legend>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div>
              <label htmlFor="hackathons" className="block text-sm font-medium text-slate-700">Hackathons Attended</label>
              <select name="hackathons" id="hackathons" value={formData.hackathons} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                <option>0</option><option>1-2</option><option>3-5</option><option>5+</option>
              </select>
            </div>
            <div>
              <label htmlFor="projectsCount" className="block text-sm font-medium text-slate-700">Meaningful Projects</label>
              <select name="projectsCount" id="projectsCount" value={formData.projectsCount} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                <option>0</option><option>1-2</option><option>3-5</option><option>5+</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="projectDetails" className="block text-sm font-medium text-slate-700">Briefly describe 1-2 key projects</label>
              <textarea name="projectDetails" id="projectDetails" value={formData.projectDetails} onChange={handleChange} rows={4} placeholder="e.g., Built a full-stack e-commerce site with React and Node.js..." className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"></textarea>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="certifications" className="block text-sm font-medium text-slate-700">Certifications or Workshops</label>
              <input type="text" name="certifications" id="certifications" value={formData.certifications} onChange={handleChange} placeholder="e.g., AWS Certified Developer, Google Data Analytics" className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
          </div>
        </fieldset>

        {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}

        <div className="pt-5">
          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full shadow-lg text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all transform hover:scale-105"
          >
            Generate My Career Plan
          </button>
        </div>
      </form>
    </div>
  );
};

export default SurveyForm;
