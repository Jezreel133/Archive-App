// Note: Ensure VITE_GROK_API_KEY is defined in your .env.local file

export const generateQuizFromNote = async (title, content) => {
  const API_KEY = import.meta.env.VITE_GROK_API_KEY;

  if (!API_KEY) {
    console.error("Grok API key is missing. Please add VITE_GROK_API_KEY to your .env.local.");
    throw new Error("Missing Grok API Key");
  }

  const prompt = `
    You are an AI Quiz Generator. Based on the following note, generate a quiz.
    Note Title: "${title}"
    Note Content: "${content}"
    
    The quiz must have 5 questions. Mix "multiple_choice" and "identification" types.
    For "multiple_choice", provide 4 options and the exact correct answer.
    For "identification", provide the exact correct answer (short string).
    
    Format the output as a clean, valid JSON array ONLY. Do not include markdown formatting, markdown blocks, or backticks around the JSON.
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
    const response = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that strictly outputs JSON only."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "grok-4.3",
        stream: false,
        temperature: 0
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Grok API error:", response.status, errorText);
      throw new Error(`Grok API Error: ${response.status} ${errorText}`);
    }

    const result = await response.json();
    const responseText = result.choices[0].message.content;
    
    // Clean up potential markdown formatting if the model still outputs it
    const jsonString = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error generating quiz with Grok:", error);
    throw error;
  }
};
