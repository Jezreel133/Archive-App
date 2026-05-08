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
    const formData = await req.formData()
    const audioFile = formData.get('audio')

    if (!audioFile) {
      throw new Error("Missing 'audio' file in request")
    }

    // Convert file to base64
    const arrayBuffer = await audioFile.arrayBuffer()
    const uint8Array = new Uint8Array(arrayBuffer)
    let binary = ''
    for (let i = 0; i < uint8Array.length; i++) {
      binary += String.fromCharCode(uint8Array[i])
    }
    const base64Audio = btoa(binary)

    const apiKey = Deno.env.get('GEMINI_API_KEY')
    if (!apiKey) {
      throw new Error("Missing GEMINI_API_KEY environment variable")
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" })

    // We pass the base64 audio as inline data to Gemini
    // Gemini supports audio/mp4, audio/mpeg, audio/mp3, audio/wav, etc.
    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: "audio/mp4", // Should work for m4a
          data: base64Audio
        }
      },
      { text: "Transcribe this audio. Output exactly what is spoken. If no speech is detected, output nothing." }
    ])

    let responseText = ""
    try {
      responseText = result.response.text().trim()
    } catch (e) {
      console.error("Gemini failed to generate text", e)
      // Sometimes it returns no text if it's silent
      responseText = ""
    }

    return new Response(
      JSON.stringify({ text: responseText }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    )
  } catch (error) {
    console.error("Edge function error:", error.message)
    return new Response(
      JSON.stringify({ error: `Server Error: ${error.message}` }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 },
    )
  }
})
