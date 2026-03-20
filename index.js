import fs from "fs";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });

const input = process.argv[2];

if (!input) {
  console.log("❌ Please provide input text or file path");
  process.exit(1);
}

let text = "";

if (fs.existsSync(input)) {
  text = fs.readFileSync(input, "utf-8");
} else {
  text = input;
}

async function run() {
  try {
    const prompt = `
Extract the following from the text:

1. One sentence summary
2. Three key points
3. Sentiment (positive, neutral, negative)

Return strictly in JSON format:
{
  "summary": "...",
  "key_points": ["...", "...", "..."],
  "sentiment": "..."
}

Text:
"""${text}"""
`;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    let parsed;

    try {
      parsed = JSON.parse(response);
    } catch {
      console.log("⚠️ Invalid JSON from AI");
      console.log(response);
      return;
    }

    console.log("\n===== RESULT =====\n");

    console.log("Summary:");
    console.log(parsed.summary);

    console.log("\nKey Points:");
    parsed.key_points.forEach((p, i) => {
      console.log(`${i + 1}. ${p}`);
    });

    console.log("\nSentiment:");
    console.log(parsed.sentiment);

  } catch (err) {
    console.log("❌ Error:", err.message);
  }
}

run();