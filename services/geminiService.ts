
import { GoogleGenAI, Type } from "@google/genai";
import { CalcResult, TextMathResult } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Sends the canvas image to Gemini to recognize and solve the math expression.
 * @param imageBase64 The base64 string of the canvas image (PNG/JPEG)
 */
export const solveMathFromImage = async (imageBase64: string): Promise<CalcResult> => {
  try {
    // Remove header if present (e.g. "data:image/png;base64,")
    const base64Data = imageBase64.split(',')[1] || imageBase64;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png',
              data: base64Data
            }
          },
          {
            text: `Analyze the handwriting in this image. It contains mathematical expressions. 
            Identify the numbers and operators (+, -, ×, ÷, *, /, =).
            
            Rules:
            1. If the expression contains an equals sign "=" (e.g., "2+2=", "10/5="), solve it and return the result.
            2. If the expression is incomplete or missing "=", return the recognized text in the 'expression' field, but leave 'result' empty or null, unless it is a clear standalone equation.
            3. If the handwriting is unclear, return an error message "Unclear input, write again".
            
            Format the output strictly as JSON.`
          }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            expression: {
              type: Type.STRING,
              description: "The mathematical expression identified, e.g., '24 + 5 ='"
            },
            result: {
              type: Type.STRING,
              description: "The calculated result or solution"
            },
            error: {
              type: Type.STRING,
              description: "Error message if input is invalid or illegible",
              nullable: true
            }
          },
          required: ["expression", "result"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("No response from AI");
    }

    const data = JSON.parse(jsonText) as CalcResult;
    return data;

  } catch (err) {
    console.error("Gemini API Error:", err);
    return {
      expression: "",
      result: "",
      error: "Network Error"
    };
  }
};

/**
 * Solves a math problem from text input and provides a detailed explanation.
 * @param question The math question or formula entered by the user
 */
export const solveMathFromText = async (question: string): Promise<TextMathResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            text: `You are an expert math tutor. Solve the following math problem: "${question}".
            
            Provide three things:
            1. The final precise answer.
            2. A detailed, step-by-step explanation of how to solve it, including any formulas used. Use plain text with newlines for formatting.
            3. Identify any relevant mathematical theorems, concepts, or formulas used (e.g., Pythagorean Theorem, Calculus, Newton's Laws). 
               For each concept:
               - Provide the name of the topic/theorem.
               - Name the mathematician or founder associated with it (e.g., Pythagoras, Newton, Euler). If unknown or general, say "General Math".
               - Provide a brief 1-sentence description.
               - Provide a valid Wikipedia URL (or similar educational link) where a student can read more about it.
            
            Format the output strictly as JSON.`
          }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: "The final result of the calculation"
            },
            explanation: {
              type: Type.STRING,
              description: "Detailed step-by-step explanation"
            },
            relatedConcepts: {
              type: Type.ARRAY,
              description: "List of related educational resources, theorems, and founders",
              items: {
                type: Type.OBJECT,
                properties: {
                  topic: { type: Type.STRING, description: "Name of the theorem or concept" },
                  founder: { type: Type.STRING, description: "Mathematician or founder associated with it" },
                  description: { type: Type.STRING, description: "Brief explanation of the concept" },
                  link: { type: Type.STRING, description: "URL to learn more" }
                },
                required: ["topic", "founder", "description", "link"]
              }
            }
          },
          required: ["answer", "explanation", "relatedConcepts"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response");

    return JSON.parse(jsonText) as TextMathResult;

  } catch (err) {
    console.error("Gemini Text API Error:", err);
    return {
      answer: "Error",
      explanation: "Could not solve the problem. Please try again.",
      relatedConcepts: []
    };
  }
};
