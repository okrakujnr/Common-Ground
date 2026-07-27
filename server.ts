import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing in environment variables.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

/**
 * Endpoint: Generate Custom AI Deck
 * Creates 10 custom interactive questions based on a user's theme (e.g., "Trip to Tokyo", "Moving in together")
 */
app.post("/api/ai/custom-deck", async (req, res) => {
  try {
    const { theme, category, targetRelationship } = req.body;
    if (!theme) {
      return res.status(400).json({ error: "Theme is required" });
    }

    const ai = getGeminiClient();

    const prompt = `Create a custom 10-question interactive game deck for two people or a group on the theme: "${theme}".
Target relationship context: ${targetRelationship || "Friends/Partners/Family"}.
Game style category: ${category || "Deep Conversations"}.
Provide engaging, thought-provoking, fun, and emotionally bonding questions.
Include varied question types: 
- "choice": multiple choice options or A/B options
- "open": open-ended prompt
- "prediction": guess what the other person would choose
- "flag": Red Flag or Green Flag scenario

Return a JSON object with:
1. "title": a catchy title for the deck
2. "description": a short inviting summary
3. "questions": an array of 10 objects, each containing:
   - "id": string (e.g. "q1")
   - "text": string question/prompt
   - "type": "choice" | "open" | "prediction" | "flag"
   - "options": optional string array of 2 to 4 choices if choice/prediction type
   - "vulnerabilityLevel": number from 1 to 3
   - "discussionTip": a helpful coaching tip to dive deeper after answering`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  text: { type: Type.STRING },
                  type: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  vulnerabilityLevel: { type: Type.INTEGER },
                  discussionTip: { type: Type.STRING },
                },
                required: ["id", "text", "type", "vulnerabilityLevel"],
              },
            },
          },
          required: ["title", "description", "questions"],
        },
      },
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    res.json(data);
  } catch (error: any) {
    console.error("Error generating custom deck:", error);
    res.status(500).json({
      error: "Failed to generate custom AI deck",
      message: error.message,
    });
  }
});

/**
 * Endpoint: Generate AI Relationship Compatibility & Insight Report
 * Analyzes relationship data and game answers to produce detailed reports.
 */
app.post("/api/ai/compatibility-report", async (req, res) => {
  try {
    const { userAName, userBName, relationshipType, gameAnswersSummary } = req.body;

    const ai = getGeminiClient();

    const prompt = `You are the Deeper Intelligence AI Relationship & Compatibility Engine.
Analyze the connection between ${userAName || "User A"} and ${userBName || "User B"} (${relationshipType || "Close Friends"}).
Game & answers context: ${gameAnswersSummary || "High agreement on lifestyle choices, slight divergence on spontaneous travel vs structured planning, high emotional trust."}

Generate a comprehensive compatibility and relationship insight report.
Return JSON matching:
- "overallCompatibilityScore": integer (70 to 98)
- "breakdown": object with "friendship" (number), "teamwork" (number), "romance" (number)
- "communicationStyles": object with:
  - "userAStyle": string title (e.g. "The Empathetic Listener")
  - "userBStyle": string title (e.g. "The Analytical Strategist")
  - "synergySummary": string paragraph explaining how their communication styles interplay
- "alignmentMatrix": array of 4 objects with:
  - "dimension": string (e.g., "Core Values & Ethics", "Conflict Resolution", "Ambition & Future", "Humor & Playfulness")
  - "matchPercentage": integer (50-100)
  - "insight": string short explanation
- "conversationStarters": array of 3 personalized discussion questions based on friction or agreement points
- "bondingTip": string actionable tip to deepen their bond this week`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallCompatibilityScore: { type: Type.INTEGER },
            breakdown: {
              type: Type.OBJECT,
              properties: {
                friendship: { type: Type.INTEGER },
                teamwork: { type: Type.INTEGER },
                romance: { type: Type.INTEGER },
              },
              required: ["friendship", "teamwork", "romance"],
            },
            communicationStyles: {
              type: Type.OBJECT,
              properties: {
                userAStyle: { type: Type.STRING },
                userBStyle: { type: Type.STRING },
                synergySummary: { type: Type.STRING },
              },
              required: ["userAStyle", "userBStyle", "synergySummary"],
            },
            alignmentMatrix: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dimension: { type: Type.STRING },
                  matchPercentage: { type: Type.INTEGER },
                  insight: { type: Type.STRING },
                },
                required: ["dimension", "matchPercentage", "insight"],
              },
            },
            conversationStarters: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            bondingTip: { type: Type.STRING },
          },
          required: [
            "overallCompatibilityScore",
            "breakdown",
            "communicationStyles",
            "alignmentMatrix",
            "conversationStarters",
            "bondingTip",
          ],
        },
      },
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    res.json(data);
  } catch (error: any) {
    console.error("Error generating compatibility report:", error);
    res.status(500).json({
      error: "Failed to generate compatibility report",
      message: error.message,
    });
  }
});

/**
 * Endpoint: Transform Open-Ended Deck Questions into Reflective Yes/No Questions
 */
app.post("/api/ai/transform-deck-yes-no", async (req, res) => {
  try {
    const { questions } = req.body;
    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ error: "Questions array is required" });
    }

    const ai = getGeminiClient();

    const prompt = `You are a conversation coach. Convert the following list of open-ended discussion questions into reflective Yes/No questions.
For example:
- "What is a belief or rule you held strongly 5 years ago that you have completely changed your mind about?" -> "Are there beliefs or rules you held strongly 5 years ago that you have completely changed your mind about?"
- "What is a core memory from our student years?" -> "Do you have a core memory from our student years that you hope you never forget?"
- "How do you handle conflict when stressed?" -> "Do you have a specific way you handle conflict when stressed?"

Input Questions:
${JSON.stringify(questions)}

Return a JSON array of objects with "id" matching the original question id, "transformedText" containing the rephrased Yes/No question, and "options": ["Yes", "No"].`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              transformedText: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["id", "transformedText"],
          },
        },
      },
    });

    const jsonText = response.text || "[]";
    const data = JSON.parse(jsonText);
    res.json({ transformedQuestions: data });
  } catch (error: any) {
    console.error("Error transforming deck questions to Yes/No:", error);
    res.status(500).json({
      error: "Failed to transform deck questions",
      message: error.message,
    });
  }
});

// Setup Vite or Static File Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Common Ground (Deeper) server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
