import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI lazily / safely
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// Gemini AI API Routes
app.post("/api/ai/summarize", async (req, res) => {
  try {
    const { title, content, mode } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: "Article title and content required" });
    }

    const ai = getAI();
    if (!ai) {
      // Return a smart fallback if API key is not configured
      const bullet1 = `Key insight from "${title}": Main developments highlighted in recent reports.`;
      const bullet2 = `Context & Impact: Experts emphasize strategic implications across sectors.`;
      const bullet3 = `Future Outlook: Next milestones are expected to unfold in upcoming quarters.`;
      return res.json({
        summary: `Here is the AI summary for ${title}:\n\n• ${bullet1}\n• ${bullet2}\n• ${bullet3}`,
        takeaways: [bullet1, bullet2, bullet3],
        mode: mode || "bullet_points",
        source: "local_fallback"
      });
    }

    let prompt = "";
    if (mode === "eli5") {
      prompt = `Explain the following news article like I am 5 years old in 3 simple sentences:\nTitle: ${title}\nContent: ${content}`;
    } else if (mode === "key_takeaways") {
      prompt = `Provide 4 key takeaways with bullet points from this news article:\nTitle: ${title}\nContent: ${content}`;
    } else {
      prompt = `Summarize the following news article into 3 clear, crisp bullet points and a 1-sentence executive verdict:\nTitle: ${title}\nContent: ${content}`;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    const responseText = response.text || "Summary could not be generated.";
    return res.json({
      summary: responseText,
      mode: mode || "bullet_points",
      source: "gemini-3.6-flash"
    });
  } catch (error: any) {
    console.error("AI Summarize error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate AI summary" });
  }
});

app.post("/api/ai/qa", async (req, res) => {
  try {
    const { title, content, question } = req.body;
    if (!question) {
      return res.status(400).json({ error: "Question is required" });
    }

    const ai = getAI();
    if (!ai) {
      return res.json({
        answer: `Based on "${title || 'the article'}": The text outlines key developments, strategic moves, and future outlooks relevant to your question.`,
        source: "local_fallback"
      });
    }

    const prompt = `You are a helpful Android Material News Reader AI assistant. Answer the user's question accurately based on the article context below.
Article Title: ${title || 'N/A'}
Article Content: ${content || 'N/A'}

User Question: ${question}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    return res.json({
      answer: response.text || "I couldn't process that question.",
      source: "gemini-3.6-flash"
    });
  } catch (error: any) {
    console.error("AI QA error:", error);
    res.status(500).json({ error: error?.message || "Failed to process question" });
  }
});

async function startServer() {
  // Vite middleware for development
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
