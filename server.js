import express from "express";
import cors from "cors";
import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // set in env
});

// Simple helper to map tone string to style text
function buildToneInstruction(tone) {
  switch (tone) {
    case "formal":
      return "Use a formal, professional tone.";
    case "casual":
      return "Use a casual, conversational tone.";
    case "friendly":
      return "Use a warm and friendly tone.";
    case "funny":
      return "Use a light, slightly humorous tone (but still natural).";
    case "neutral":
    default:
      return "Use a neutral, everyday tone.";
  }
}

app.post("/api/generate-sentence", async (req, res) => {
  try {
    const { word, tone } = req.body;

    if (!word || typeof word !== "string") {
      return res.status(400).json({ error: "Missing or invalid 'word'." });
    }

    const toneInstruction = buildToneInstruction((tone || "").toLowerCase());

    const input = `
You are helping an English learner.

Task:
- Write exactly ONE natural English sentence using the word "${word}".
- ${toneInstruction}
- Make it clear and simple, around B1–B2 level.
- Do NOT explain the word.
- Do NOT add quotes or extra commentary, just the sentence.
    `.trim();

    const response = await client.responses.create({
      model: "gpt-4o-mini", // or gpt-5.1-mini if available in your project
      input,
      max_output_tokens: 60 //,
    //   text: { format: "plain" },
    });

    // Using SDK's convenience: output_text
    const sentence =
      response.output_text?.trim() ||
      response.output?.[0]?.content?.[0]?.text?.trim() ||
      "";

    if (!sentence) {
      return res.status(500).json({ error: "Empty response from model." });
    }

    res.json({ sentence });
  } catch (err) {
    console.error("Error generating sentence:", err);
    res.status(500).json({ error: "Failed to generate sentence." });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Sentence generator API running on port ${PORT}`);
});
