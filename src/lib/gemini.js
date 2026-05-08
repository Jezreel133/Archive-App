import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize the Gemini API client
// Note: Ensure VITE_GEMINI_API_KEY is defined in your .env.local file

export const generateQuizFromNote = async (title, content) => {
  const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

  if (!API_KEY) {
    console.error("Gemini API key is missing. Please add VITE_GEMINI_API_KEY to your .env.local.");
    throw new Error("Missing Gemini API Key");
  }

  const genAI = new GoogleGenerativeAI(API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

  const prompt = `
    You are an AI Quiz Generator. Based on the following note, generate a quiz.
    Note Title: "${title}"
    Note Content: "${content}"
    
    The quiz must have 5 questions. Mix "multiple_choice" and "identification" types.
    For "multiple_choice", provide 4 options and the exact correct answer.
    For "identification", provide the exact correct answer (short string).
    
    Format the output as a clean, valid JSON array ONLY. Do not include markdown formatting or backticks around the JSON.
    Example of output format:
    [
      {
        "type": "multiple_choice",
        "questionText": "What is the capital of France?",
        "options": ["London", "Berlin", "Paris", "Madrid"],
        "correctAnswer": "Paris"
      },
      {
        "type": "identification",
        "questionText": "Who painted the Mona Lisa?",
        "correctAnswer": "Leonardo da Vinci"
      }
    ]
  `;

  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Clean up potential markdown formatting if the model still outputs it
    const jsonString = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw error;
  }
};
