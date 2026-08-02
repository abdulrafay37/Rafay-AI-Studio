import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI ({
 apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});
//Chat response 
export async function sendMessage(prompt) {
  try {
    const response =await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:",error);
    return "Sorry, something went wrong. Please try again later.";
  }
}
//Generated Chat title 
export async function generateChatTitle(prompt) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
Generate a short chat title (maximum 4 words).

Rules:
- Return ONLY the title.
- No quotes.
- No punctuation.
- Capitalize each word.
- Make it descriptive.

User Message:
${prompt}
      `,
    });
    return response.text.trim();
  } catch(error) {
    console.error("title Error:",error);
    return prompt.substring(0,30);
  }
}