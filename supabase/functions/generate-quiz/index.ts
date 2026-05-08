import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { GoogleGenerativeAI } from "npm:@google/generative-ai"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { title, content } = await req.json()

    if (!title || !content) {
      throw new Error("Missing 'title' or 'content' in request body")
    }

    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) {
      throw new Error("Missing GEMINI_API_KEY environment variable")
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" })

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
    `

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()
    
    // Clean up potential markdown formatting if the model still outputs it
    const jsonString = responseText.replace(/```json/g, '').replace(/```/g, '').trim()
    const quizData = JSON.parse(jsonString)

    return new Response(
      JSON.stringify(quizData),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
    )
  }
})
