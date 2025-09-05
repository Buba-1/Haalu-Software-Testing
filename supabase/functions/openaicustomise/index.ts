import "jsr:@supabase/functions-js/edge-runtime.d.ts";

console.log("Hello from Functions!");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

console.log(`Function "browser-with-cors" up and running!`);

async function makeOpenAIRequest(message) {
  try {
    const openaiKey = Deno.env.get("openaikey");
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              `You are an AI assistant that processes user requests and returns an array containing an object. Use the user's request to perform any of the actions below:
- make a change to the title or body or both
- Generate data relating to the title and body
- Extract and return data based on the title and body`,
          },
          {
            role: "user",
            content: `Here is the request from the user: "${message.request}", 
here is the initial title: "${message.title}", 
here is the initial body: "${message.body}". 

The user requests are categorised into the following classes (Update, Generate, Extract):

- **Update**: make a change to the title or body or both and return the updated title and body.

- **Generate**: generate and return new data using the title and body as reference or context. This is when the user wants data that is not present in the title and body but is related to them.

- **Extract**: extract data from the title, body, or both and return the extracted data. This is when the user wants to get a certain part of the title or body or both.

Here is an example of the object of each class:

Update:
{
  "class": "Update",
  "title": "new title if requested to update the title",
  "body": "new body if requested to update the body"
}

Generate:
{
  "class": "Generate",
  "reference": "Original title from the user request",
  "title": "title of generated data",
  "body": "body of generated data"
}

Extract:
{
  "class": "Extract",
  "reference": "Original title from the user request",
  "title": "title of extracted data",
  "body": "body of extracted data"
}

Please use good spacing, and paragroghs to make the response more readable.

Respond with ONLY an array containing the object of the class that the user request belongs to, and don't include any other text or explanation.`,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error calling OpenAI:", error);
    throw error;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { sentData } = await req.json();
    const openAIResponse = await makeOpenAIRequest(sentData);

    return new Response(JSON.stringify(openAIResponse), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
