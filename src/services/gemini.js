// src/services/gemini.js
import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

export async function generateQuizQuestions(course, topic, subtopic, description) {
  if (!API_KEY) {
    throw new Error("REACT_APP_GEMINI_API_KEY not found in environment variables");
  }

  console.log("🎯 Generating 10 quiz questions with Gemini AI:", { course, topic, subtopic });

  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      temperature: 0.8,
      topP: 0.95,
      topK: 64,
      maxOutputTokens: 25000,
    }
  });

  const prompt = `Create a comprehensive quiz with exactly 10 multiple choice questions about "${subtopic}" in the context of "${topic}" for a "${course}" course.

Topic details: ${description}

Generate exactly 10 questions with these specifications:
- 3 easy questions (basic concepts)
- 4 medium questions (application/analysis)
- 3 hard questions (synthesis/evaluation)
- Cover different aspects of ${subtopic}
- Mix theoretical and practical questions

Return in this EXACT JSON format:
{
  "questions": [
    {
      "question": "Your question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answerIndex": 0,
      "reason": "Detailed explanation for the correct answer"
    }
  ]
}

CRITICAL: Return exactly 10 questions, no markdown, no extra text, only valid JSON.`;

  console.log("📤 Sending request to Gemini API for 10 questions...");

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  console.log("📥 Raw Gemini response length:", text.length);

  // Clean the response text
  let cleanedText = text.trim();

  // Remove markdown code fences if present
  if (cleanedText.startsWith("```json")) {
    cleanedText = cleanedText.replace(/^```json\s*/, "");
  }
  if (cleanedText.startsWith("```")) {
    cleanedText = cleanedText.replace(/^```\s*/, "");
  }
  if (cleanedText.endsWith("```")) {
    cleanedText = cleanedText.replace(/\s*```$/, "");
  }

  // Parse JSON
  const data = JSON.parse(cleanedText);

  // Validate response structure
  if (!data.questions || !Array.isArray(data.questions)) {
    throw new Error("Invalid response structure: missing questions array");
  }

  if (data.questions.length === 0) {
    throw new Error("No questions received from AI");
  }

  if (data.questions.length !== 10) {
    console.warn(`⚠️ Expected 10 questions, got ${data.questions.length}`);
  }

  // Validate and process each question
  const validQuestions = data.questions.map((q, index) => {
    if (!q.question || !Array.isArray(q.options) || q.options.length !== 4) {
      throw new Error(`Invalid question ${index + 1}: missing required fields`);
    }

    let answerIndex = q.answerIndex;
    if (typeof answerIndex === "string") {
      answerIndex = parseInt(answerIndex);
    }
    if (typeof answerIndex !== "number" || answerIndex < 0 || answerIndex >= 4) {
      throw new Error(`Invalid answerIndex for question ${index + 1}`);
    }

    return {
      question: q.question.trim(),
      options: q.options.map(opt => String(opt).trim()),
      answerIndex: answerIndex,
      reason: q.reason || "This is the correct answer."
    };
  });

  console.log(`✅ Successfully processed ${validQuestions.length} questions`);
  return { questions: validQuestions };
}
