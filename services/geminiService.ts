import { GoogleGenAI } from "@google/genai";
import { Category } from "../types";

const apiKey = process.env.API_KEY || ''; // Ensure this is available in your env or passed safely
const ai = new GoogleGenAI({ apiKey });

export const classifyLink = async (title: string, description: string): Promise<Category> => {
  if (!apiKey) {
    console.warn("No API Key found. Defaulting to 'Other'.");
    return Category.Other;
  }

  const prompt = `
    You are a website classifier. 
    Analyze the following website information:
    Title: "${title}"
    Description: "${description}"

    Classify this website into exactly one of the following categories:
    [Coding, Writing, Design, Productivity, Marketing, Other].

    Rules:
    - If it's related to programming, development, documentation, or AI for code: Coding.
    - If it's related to copywriting, notes, blogs, or AI for text: Writing.
    - If it's related to UI/UX, images, video, or art: Design.
    - If it's related to task management, calendars, or office tools: Productivity.
    - If it's related to SEO, ads, or analytics: Marketing.
    - If unsure, use Other.

    Return ONLY the category name as a plain string. No Markdown, no explanation.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    const text = response.text?.trim();
    
    // Validate that the returned text is a valid category
    const validCategories = Object.values(Category) as string[];
    
    if (text && validCategories.includes(text)) {
      return text as Category;
    }

    // Heuristic fallback if model returns something weird
    return Category.Other;

  } catch (error) {
    console.error("Gemini classification failed:", error);
    return Category.Other;
  }
};
