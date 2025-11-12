import { GoogleGenAI, Type } from "@google/genai";
import type { QuestionData, EvaluationData } from '../types';

// FIX: Per coding guidelines, API key must be sourced exclusively from process.env.API_KEY without fallbacks.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const getQuestionAndVocab = async (): Promise<QuestionData> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Generate a random IELTS speaking part 1 or part 3 question. Also, provide 10 related vocabulary words or phrases with their Vietnamese translations. Return the response as a valid JSON object with the keys 'question' (string) and 'vocabulary' (an array of 10 objects with 'english' and 'vietnamese' string keys).`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING },
                        vocabulary: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    english: { type: Type.STRING },
                                    vietnamese: { type: Type.STRING },
                                },
                                required: ['english', 'vietnamese'],
                            },
                        },
                    },
                    required: ['question', 'vocabulary'],
                },
            },
        });

        // FIX: Trim whitespace from the response before parsing as JSON.
        const jsonString = response.text.trim();
        const data = JSON.parse(jsonString);
        return data as QuestionData;
    } catch (error) {
        console.error("Error fetching question and vocab:", error);
        throw new Error("Failed to generate a new question. Please try again.");
    }
};

export const evaluateAnswer = async (question: string, answer: string): Promise<EvaluationData> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: `As an expert IELTS examiner, evaluate the following answer for the given question.
            Question: "${question}"
            Student's Answer: "${answer}"
            Provide an estimated band score, constructive feedback on grammar, vocabulary, fluency, and coherence, and a rewritten Band 7+ sample answer that incorporates the student's original ideas but improves the language and structure.
            Return a valid JSON object with keys 'score' (number, e.g., 6.5), 'feedback' (string), and 'sampleAnswer' (string).`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        score: { type: Type.NUMBER },
                        feedback: { type: Type.STRING },
                        sampleAnswer: { type: Type.STRING },
                    },
                    required: ['score', 'feedback', 'sampleAnswer'],
                },
            },
        });

        // FIX: Trim whitespace from the response before parsing as JSON.
        const jsonString = response.text.trim();
        const data = JSON.parse(jsonString);
        return data as EvaluationData;
    } catch (error) {
        console.error("Error evaluating answer:", error);
        throw new Error("Failed to evaluate the answer. Please try again.");
    }
};
