import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import pdf from "pdf-parse";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/api/analyze", upload.single("resume"), async (req, res) => {
  try {
    const buffer = req.file.buffer;

    // Extract text from PDF
    const data = await pdf(buffer);
    const resumeText = data.text;

    // Send to AI
    const aiResponse = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: `
Analyze this resume and return JSON format:

{
  "summary": "",
  "skills": [],
  "suggestions": [],
  "score": number
}

Resume:
${resumeText}
          `,
        },
      ],
    });

    const result = aiResponse.choices[0].message.content;

    res.json({ result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error analyzing resume" });
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));