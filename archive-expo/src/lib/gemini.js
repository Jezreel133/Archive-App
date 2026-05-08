import { supabase } from './supabase';

export const generateQuizFromNote = async (title, content) => {
  try {
    const { data, error } = await supabase.functions.invoke('generate-quiz', {
      body: { title, content }
    });

    if (error) {
      console.error("Supabase Edge Function error:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error generating quiz via Edge Function:", error);
    throw error;
  }
};
