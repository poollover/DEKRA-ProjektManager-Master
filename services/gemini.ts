import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Difficulty, Question, QuestionType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: { type: Type.STRING, enum: [QuestionType.MULTIPLE_CHOICE, QuestionType.FLASHCARD, QuestionType.SCENARIO] },
          topic: { type: Type.STRING },
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctAnswer: { type: Type.STRING },
          explanation: { type: Type.STRING },
          difficulty: { type: Type.STRING, enum: [Difficulty.EASY, Difficulty.MEDIUM, Difficulty.EXPERT] },
        },
        required: ["id", "type", "topic", "question", "explanation", "difficulty"],
      },
    },
  },
};

export const generateSessionContent = async (difficulty: Difficulty): Promise<Question[]> => {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    Erstelle eine Übungseinheit für die DEKRA Projektmanagement Fachfrau/Fachmann Zertifizierung.
    
    Generiere 5 Fragen/Aufgaben basierend auf dem Schwierigkeitsgrad: ${difficulty}.
    Themenbereiche: Projektphasen, Stakeholder, Risiken, Planung, Qualität, Dokumentation, Kommunikation.
    
    Mische die Typen:
    - Multiple Choice (Standard 4 Optionen)
    - Flashcard (Lernkarte: Frage + Erklärung, keine Optionen nötig, correctAnswer kann leer sein)
    - Scenario (Kurzes Fallbeispiel + beste Handlungsoption)
    
    Die Antwortsprache muss Deutsch sein.
    Für 'correctAnswer' bei Multiple Choice und Scenario gib bitte den genauen Text der richtigen Antwortoption an.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: "Du bist ein erfahrener Trainer für DEKRA Projektmanagement Zertifizierungen. Du erstellst präzise, didaktisch wertvolle Prüfungsfragen."
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const parsed = JSON.parse(text);
    return parsed.questions || [];
  } catch (error) {
    console.error("Failed to generate content:", error);
    // Fallback static content in case of error (or implement a retry logic)
    return [
      {
        id: "fallback-1",
        type: QuestionType.FLASHCARD,
        topic: "Grundlagen",
        question: "Was ist das 'Magische Dreieck' im Projektmanagement?",
        explanation: "Das magische Dreieck beschreibt die Zielkonkurrenz zwischen Zeit, Kosten und Qualität (bzw. Leistung/Umfang).",
        difficulty: difficulty,
        options: []
      }
    ];
  }
};
