const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post("/analyze", async (req, res) => {
  try {
    const { idea } = req.body;

    if (!idea) {
      return res.status(400).json({ error: "Idea required" });
    }

    // ✅ NEW WORKING MODEL
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash"
    });

    const prompt = `
Convert this startup idea into structured plan.

Return STRICT JSON:

{
"goal":"",
"approach":"",
"steps":[],
"timeline":"",
"missing_elements":[],
"action_steps":[],
"clarity_score":0
}

Idea: ${idea}
`;

    const result = await model.generateContent(prompt);

    let text = result.response.text();

    // Clean markdown if present
    text = text.replace(/```json/g, "").replace(/```/g, "").trim();

    let json;
    try {
      json = JSON.parse(text);
    } catch (e) {
      console.log("JSON Parse Error:", text);
      return res.status(500).json({ error: "Failed to parse AI response" });
    }

    res.json({ output: json });

  } catch (err) {
    console.log("SERVER ERROR:", err);
    res.status(500).json({
      error: err.message
    });
  }
});

app.post("/improve", async (req, res) => {
  try {
    const { idea, previousPlan } = req.body;

    if (!idea) {
      return res.status(400).json({ error: "Idea required" });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
Refine and improve this startup plan. Make it more professional and actionable.

Return STRICT JSON:
{
"goal":"",
"approach":"",
"steps":[],
"timeline":"",
"missing_elements":[],
"action_steps":[],
"clarity_score":0
}

Original Idea: ${idea}
Previous Plan: ${JSON.stringify(previousPlan)}
`;

    const result = await model.generateContent(prompt);
    let text = result.response.text();
    text = text.replace(/```json/g, "").replace(/```/g, "").trim();

    let json;
    try {
      json = JSON.parse(text);
    } catch (e) {
      return res.status(500).json({ error: "Failed to parse AI response" });
    }

    res.json({ output: json });

  } catch (err) {
    console.log("IMPROVE ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});