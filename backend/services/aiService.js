const Groq = require("groq-sdk");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { all } = require('../db/database');
const path = require('path');

// ─── AI INITIALIZATION HELPERS ──────────────────────────────────────────────
function getGroqClient() {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === "") return null;
  return new Groq({ apiKey });
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "") return null;
  return new GoogleGenerativeAI(apiKey);
}

/**
 * SMART AI WRAPPER: Fixed fall-through logic
 */
async function callAI(prompt, systemPrompt = "") {
  const groqClient = getGroqClient();
  const geminiClient = getGeminiClient();

  let errors = [];

  // 1. Try Groq (Llama 3.3 - Newest stable)
  if (groqClient) {
    const groqModels = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"];
    for (const modelName of groqModels) {
      try {
        console.log(`🚀 Using Groq AI (${modelName})...`);
        const chatCompletion = await groqClient.chat.completions.create({
          messages: [
            { role: "system", content: systemPrompt || "You are a professional career assistant." },
            { role: "user", content: prompt }
          ],
          model: modelName,
        });
        return chatCompletion.choices[0].message.content;
      } catch (e) {
        console.warn(`⚠️ Groq ${modelName} Failed:`, e.message);
        if (modelName === groqModels[groqModels.length - 1]) {
          errors.push(`Groq: ${e.message}`);
        }
      }
    }
  } else {
    errors.push("Groq: Key missing in .env");
  }

  // 2. Try Gemini
  if (geminiClient) {
    try {
      console.log("🤖 Using Gemini AI...");
      const model = geminiClient.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (e) {
      console.error("❌ Gemini Error:", e.message);
      errors.push(`Gemini: ${e.message}`);
    }
  } else {
    errors.push("Gemini: Key missing in .env");
  }

  // If we reach here, both failed or were missing
  throw new Error(`AI Failed. Details: ${errors.join(" | ")}`);
}

/**
 * AI RESUME PARSER
 */
async function parseResumeSkills(text) {
  try {
    const prompt = `Extract technical skills from this resume. Return ONLY a JSON array of strings: ${text}`;
    const responseText = await callAI(prompt, "You are an expert resume parser. Output ONLY JSON.");
    const jsonMatch = responseText.match(/\[.*\]/s);
    if (!jsonMatch) throw new Error("No JSON found");
    const skillNames = JSON.parse(jsonMatch[0]);
    const allDbSkills = all('SELECT id, name FROM skills');
    const skillMap = {};
    allDbSkills.forEach(s => skillMap[s.name.toLowerCase()] = { id: s.id, name: s.name });
    return skillNames.map(n => skillMap[n.toLowerCase()]).filter(s => s);
  } catch (e) {
    console.error("❌ Parse Error:", e);
    return fallbackParser(text);
  }
}

/**
 * AI RESUME POLISHER
 */
async function polishResume(text) {
  try {
    const prompt = `Improve this resume content with action verbs and KPIs. Return only improved text: ${text}`;
    return await callAI(prompt, "You are a professional resume polisher.");
  } catch (e) {
    console.error("❌ Polish Error:", e);
    return fallbackPolisher(text, e.message);
  }
}

/**
 * AI ANALYTICS INSIGHTS
 */
async function generateAnalyticsInsights(analyticsData) {
  try {
    const prompt = `Generate 3 business insights from this JSON data: ${JSON.stringify(analyticsData)}. Return ONLY a JSON array of 3 strings.`;
    const responseText = await callAI(prompt, "You are a senior data analyst. Output ONLY JSON array.");
    const jsonMatch = responseText.match(/\[.*\]/s);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : ["AI insight failed to parse."];
  } catch (e) {
    return ["AI insight failed. Check API quota."];
  }
}

/**
 * EXPLAINABLE AI ENGINE
 */
async function explainMatch(userSkills, jobSkills) {
  try {
    const prompt = `Explain why user matches this job. User: ${userSkills.join(", ")}, Job: ${jobSkills.join(", ")}. 3 bullet points.`;
    return await callAI(prompt, "You are an explainable AI assistant.");
  } catch (e) {
    return `Explanation unavailable: ${e.message}`;
  }
}

// ─── FALLBACKS ──────────────────────────────────────────────────────────────
function fallbackParser(text) {
  const normalized = text.toLowerCase();
  const keywords = { 'javascript': 'JavaScript', 'react': 'React', 'node': 'Node.js', 'python': 'Python' };
  const extracted = [];
  Object.keys(keywords).forEach(k => { if(normalized.includes(k)) extracted.push(keywords[k]); });
  const allDbSkills = all('SELECT id, name FROM skills');
  return extracted.map(name => {
    const s = allDbSkills.find(db => db.name === name);
    return s ? { id: s.id, name: s.name } : null;
  }).filter(s => s);
}

function fallbackPolisher(text, err = "") {
  return text + `\n\n[AI Error: ${err || "Check API Key"}]`;
}

async function getWorldwideTrends() {
  try {
    const prompt = `Generate a JSON array of 3 objects representing real current global tech job market trends. 
    Each object must have: region (string, e.g. "APAC"), skill (string, e.g. "Full Stack"), growth (string, e.g. "+120%"), demand (string, "High" or "Critical"). 
    Return ONLY the JSON array.`;
    const responseText = await callAI(prompt, "You are a global market research AI.");
    const jsonMatch = responseText.match(/\[.*\]/s);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : [
      { region: 'Global', skill: 'AI Engineering', growth: '+300%', demand: 'Critical' },
      { region: 'USA', skill: 'Cybersecurity', growth: '+150%', demand: 'High' },
      { region: 'India', skill: 'Cloud Architecture', growth: '+180%', demand: 'Critical' }
    ];
  } catch (e) {
    return [
      { region: 'Global', skill: 'Generative AI', growth: '+310%', demand: 'Critical' },
      { region: 'India', skill: 'Cloud Native', growth: '+140%', demand: 'High' },
      { region: 'Europe', skill: 'Cybersecurity', growth: '+110%', demand: 'Critical' }
    ];
  }
}

module.exports = { parseResumeSkills, polishResume, generateAnalyticsInsights, explainMatch, getWorldwideTrends };
