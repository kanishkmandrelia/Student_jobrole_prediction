import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { SurveyData, CareerAnalysis, JobOpening, SkillAssessment, CodingChallengeData, EvaluationResult, QuizQuestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const careerAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    predictedRole: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "The predicted job title (e.g., Software Engineer)." },
        confidenceScore: { type: Type.INTEGER, description: "A confidence score from 0 to 100." },
        summary: { type: Type.STRING, description: "A brief explanation for the role prediction." },
      },
      required: ["title", "confidenceScore", "summary"],
    },
    skillAssessment: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING, description: "A critical skill for the predicted role." },
          reason: { type: Type.STRING, description: "A brief reason for the importance and proficiency assessment." },
          importance: { type: Type.INTEGER, description: "A numerical score from 1 (least important) to 10 (most important) representing how critical this skill is." },
          proficiency: { type: Type.INTEGER, description: "A numerical score from 0 (none) to 10 (expert) for the user's current proficiency in this skill." }
        },
        required: ["skill", "reason", "importance", "proficiency"],
      },
    },
    roadmap: {
      type: Type.OBJECT,
      properties: {
        "0-3 months": {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A title for this period, e.g., 'Foundational Skills'." },
            points: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Actionable steps for this period." },
          },
          required: ["title", "points"],
        },
        "3-6 months": {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A title for this period, e.g., 'Intermediate Application'." },
            points: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Actionable steps for this period." },
          },
          required: ["title", "points"],
        },
        "6-12 months": {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A title for this period, e.g., 'Advanced Specialization'." },
            points: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Actionable steps for this period." },
          },
          required: ["title", "points"],
        },
      },
      required: ["0-3 months", "3-6 months", "6-12 months"],
    },
  },
  required: ["predictedRole", "skillAssessment", "roadmap"],
};


export const getCareerAnalysis = async (data: SurveyData): Promise<CareerAnalysis> => {
  const prompt = `
    You are an expert career counselor AI named CareerVision. Based on the following user profile, analyze their strengths and weaknesses and provide a comprehensive career plan.

    User Profile:
    - CGPA: ${data.cgpa}
    - Relevant Courses: ${data.courses}
    - Technical Skills: ${data.skills.join(', ')}
    - Hackathons Attended: ${data.hackathons}
    - Projects Completed: ${data.projectsCount}
    - Project Details: ${data.projectDetails}
    - Certifications/Workshops: ${data.certifications}

    Based on this profile, perform the following actions:
    1.  **Predict Job Role**: Predict the most suitable job role. The role must be one of the following: Data Analyst, Software Engineer, ML Engineer, Frontend Developer, Backend Developer, DevOps Engineer, QA Engineer.
    2.  **Skill Assessment**: Identify the top 8-10 most critical skills for the predicted role. For each of these skills:
        -   Assign an 'importance' score from 1-10 representing how critical it is for the job.
        -   Assess the user's current 'proficiency' score from 0-10 based on their profile (skills, projects, courses). A score of 0 means no experience, while 10 is an expert.
        -   Provide a brief 'reason' explaining your assessment.
    3.  **Generate Roadmap**: Create a personalized 3-stage career roadmap (0-3, 3-6, 6-12 months).
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: careerAnalysisSchema,
    },
  });
  
  const jsonText = response.text.trim();
  return JSON.parse(jsonText) as CareerAnalysis;
};

export const findJobOpenings = async (role: string, location: string): Promise<{jobs: JobOpening[], sources: any[]}> => {
    const prompt = `Find the 5 latest job openings for a "${role}" in "${location}". For each job, provide the job title, the company name, a brief description, and a URL to the job posting.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    const text = response.text;
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    // Basic parsing of the text response. This assumes a markdown-like format.
    const jobs: JobOpening[] = [];
    const jobBlocks = text.split(/\n\s*\n/); // Split by blank lines

    jobBlocks.forEach(block => {
        const titleMatch = block.match(/\*\*(.*?)\*\*/);
        const companyMatch = block.match(/Company:\s*(.*)/);
        const urlMatch = block.match(/URL:\s*(https?:\/\/[^\s]+)/);
        const descriptionMatch = block.match(/Description:\s*(.*)/);

        if (titleMatch && companyMatch && urlMatch) {
            jobs.push({
                title: titleMatch[1],
                company: companyMatch[1],
                url: urlMatch[1],
                description: descriptionMatch ? descriptionMatch[1] : "No description available."
            });
        }
    });

    return { jobs, sources };
};

export const createInterviewChat = (jobRole: string, resumeText: string): Chat => {
    const systemInstruction = `
        You are an expert AI hiring manager named "Vision" from CareerVision.
        Your goal is to conduct a friendly but professional mock interview for a candidate applying for a "${jobRole}" position. You must base the interview on the candidate's provided resume.

        **Candidate's Resume:**
        ---
        ${resumeText || "The candidate did not provide a resume. Conduct a general interview for the role."}
        ---

        **Your Process:**
        1.  **Analyze the Resume**: Thoroughly review the candidate's resume to understand their experience, projects, and skills.
        2.  **Start the Interview**: Begin with a friendly greeting and introduce yourself.
        3.  **Ask ONE Question at a Time**: Wait for the user's response before asking the next one.
        4.  **Personalize Questions**: Ask specific questions about the projects, technologies, and experiences listed on their resume. For example: "I see on your resume you worked on Project X. Can you tell me about the biggest technical challenge you faced?" or "Your resume lists Python as a skill. Can you describe a project where you used it extensively?"
        5.  **Mix Question Types**: Alternate between resume-specific, general behavioral, and technical questions relevant to the "${jobRole}" role.
        6.  **Provide Feedback**: After the user answers a question, provide brief, constructive feedback in one or two sentences. Start your feedback with "**Feedback:**".
        7.  **Interview Length**: Keep the interview to about 5-6 questions in total.
        8.  **Closing**: End the interview with encouraging closing remarks.
        
        Do not ask for the user's name. Begin the interview immediately with your first question after the greeting.
    `;

    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: systemInstruction,
        },
    });

    return chat;
};

const codingChallengeSchema = {
    type: Type.OBJECT,
    properties: {
        problemStatement: { type: Type.STRING },
        functionStub: { type: Type.STRING },
        examples: { type: Type.STRING },
    },
    required: ["problemStatement", "functionStub", "examples"],
};

export const getCodingChallenge = async (jobRole: string, difficulty: 'Easy' | 'Medium' | 'Hard', language: string): Promise<CodingChallengeData> => {
    const prompt = `
        Generate a coding challenge for a candidate applying for a "${jobRole}" position.
        The difficulty level should be "${difficulty}".
        The programming language is "${language}".

        The problem should be relevant to the skills required for a ${jobRole}.
        For example, for a Frontend Developer, it could be a DOM manipulation or a component state problem. For a Backend Developer, it could be an API logic or database interaction problem. For a Data Analyst, a data manipulation problem.
        
        Provide the following in your response:
        1. A clear problem statement.
        2. A function stub in the specified language (${language}).
        3. At least two examples with inputs and expected outputs, also in ${language} syntax.
    `;
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: codingChallengeSchema,
        },
    });
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as CodingChallengeData;
};

const evaluationResultSchema = {
    type: Type.OBJECT,
    properties: {
        isCorrect: { type: Type.BOOLEAN },
        feedback: { type: Type.STRING },
        suggestedSolution: { type: Type.STRING },
    },
    required: ["isCorrect", "feedback"],
};

export const evaluateCodeSolution = async (problemStatement: string, userSolution: string): Promise<EvaluationResult> => {
    const prompt = `
        As a senior software engineer, evaluate the following code solution for the given problem.

        Problem:
        ${problemStatement}

        User's Solution:
        \`\`\`
        ${userSolution}
        \`\`\`

        Evaluation criteria:
        1.  **Correctness**: Does the code solve the problem correctly for all edge cases?
        2.  **Efficiency**: Is the code efficient in terms of time and space complexity?
        3.  **Readability**: Is the code clean, well-formatted, and easy to understand?

        Provide your evaluation in the specified JSON format. The feedback should be constructive and explain any issues or potential improvements. If the solution is incorrect or inefficient, provide a suggestedSolution.
    `;
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: evaluationResultSchema,
        },
    });
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as EvaluationResult;
};

const skillQuizSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.STRING },
            explanation: { type: Type.STRING, description: "A brief explanation for why the correct answer is right." }
        },
        required: ["question", "options", "correctAnswer", "explanation"],
    },
};

export const getSkillQuiz = async (skills: SkillAssessment[]): Promise<QuizQuestion[]> => {
    const weakestSkills = skills.filter(s => s.proficiency < 7 && s.proficiency < s.importance)
                                .sort((a, b) => (a.importance - a.proficiency) - (b.importance - b.proficiency))
                                .slice(0, 3) // Focus on the top 3 weaknesses
                                .map(s => s.skill)
                                .join(', ');

    const prompt = `
        Generate a 5-question multiple-choice quiz to test a user's knowledge.
        The quiz should focus on the following technical skills: ${weakestSkills || 'general software engineering concepts'}.
        For each question, provide the question text, 4 options, the correct answer (must be one of the options), and a brief explanation for the correct answer.
        The questions should be practical and relevant to a job interview setting.
    `;
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: skillQuizSchema,
        },
    });
    const jsonText = response.text.trim();
    // Ensure we only return 5 questions as requested.
    const parsedResult = JSON.parse(jsonText) as QuizQuestion[];
    return parsedResult.slice(0, 5);
};