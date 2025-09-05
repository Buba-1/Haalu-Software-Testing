import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "@env";

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const openaiCreate = async (words) => {
  try {
    // Call Supabase Edge Function with input data
    const { data, error } = await supabase.functions.invoke("openaicreate", {
      body: { name: words },
    });

    if (error) {
      console.error("Function error:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error sending data:", error);
    return { error: error.message };
  }
};

export const voiceCustomize = async (obj) => {
  try {
    // Call Supabase Edge Function with input data
    const { data, error } = await supabase.functions.invoke("openaicustomise", {
      body: { sentData: obj },
    });

    if (error) {
      console.error("Function error:", error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Error sending data:", error);
    return { error: error.message };
  }
}

