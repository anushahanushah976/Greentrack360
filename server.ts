import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "GreenTrack 360" });
  });

  // Server-side Gemini AI Forestry & Carbon Offset Assistant
  app.post("/api/assistant", async (req, res) => {
    try {
      const { message, history = [], context } = req.body as {
        message?: string;
        history?: Array<{ role: "user" | "model"; text: string }>;
        context?: {
          totalTrees?: number;
          totalOffsetKg?: number;
          selectedSite?: string;
          language?: string;
        };
      };

      if (!message || typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "Please enter a question for the assistant." });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured in environment secrets. Please set GEMINI_API_KEY in Settings > Secrets.",
        });
      }

      const systemInstruction = [
        "You are the GreenTrack 360 Forestry & Carbon Offset Specialist.",
        "Your role is to recommend ecologically appropriate native tree species for specific regions/climates, explain verified carbon sequestration calculations accurately, and help individuals or ESG teams interpret IoT soil moisture and NDVI canopy metrics.",
        "Keep answers clear, structured, practical, and concise (under 180 words unless detailed species tables are requested).",
        "Always note biodiversity and native-ecosystem considerations (avoiding monoculture plantations).",
        context?.language === "hi"
          ? "The user currently has the interface set to Hindi. Respond helpfully in Hindi (Devanagari script) unless the user asks in English."
          : "Respond in clear, accessible English.",
        context
          ? `User portfolio context: ${context.totalTrees ?? 0} tracked trees, ${context.totalOffsetKg ?? 0} kg CO2 offset${context.selectedSite ? `, currently inspecting site: ${context.selectedSite}` : ""}.`
          : "",
      ]
        .filter(Boolean)
        .join(" ");

      const contents = [
        ...history.slice(-8).map((turn) => ({
          role: turn.role,
          parts: [{ text: turn.text }],
        })),
        {
          role: "user" as const,
          parts: [{ text: message.trim() }],
        },
      ];

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        return res.status(502).json({ error: "Empty response received from Gemini model." });
      }

      return res.json({ reply });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to reach Gemini assistant.";
      console.error("Assistant API error:", errorMessage);
      return res.status(500).json({ error: errorMessage });
    }
  });

  // Server-side Gemini Multimodal Vision endpoint for Individual Plant & Tree Scanning
  app.post("/api/scan-tree", async (req, res) => {
    try {
      const { imageBase64, mimeType, notes } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        notes?: string;
      };

      if (!imageBase64 || typeof imageBase64 !== "string") {
        return res.status(400).json({ error: "Please provide a plant or tree image to scan." });
      }

      const cleanedBase64 = imageBase64.includes(",")
        ? imageBase64.split(",")[1] ?? ""
        : imageBase64;

      if (!cleanedBase64) {
        return res.status(400).json({ error: "Uploaded image data is empty." });
      }

      const allowedMimes = ["image/jpeg", "image/png", "image/webp"];
      const safeMime = mimeType && allowedMimes.includes(mimeType) ? mimeType : "image/jpeg";

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured in environment secrets. Please set GEMINI_API_KEY in Settings > Secrets.",
        });
      }

      const prompt = [
        "Analyze this photograph of an individual plant or tree for a forestry & carbon monitoring platform (GreenTrack 360).",
        "Identify the most likely species (or closest botanical genus/group), assess foliage vigor and health score from 0 to 100, estimate approximate height in cm and annual CO2 absorption in kg/year once established, and provide concise ecological observations and care recommendations.",
        "Classify healthStatus strictly as one of: 'healthy' (score >= 75), 'needs_care' (score 50-74), or 'at_risk' (score < 50).",
        notes ? `Field notes provided by planter: ${notes}` : "",
      ]
        .filter(Boolean)
        .join(" ");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMime,
                data: cleanedBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isTreeOrPlant: {
                type: Type.BOOLEAN,
                description: "True if the image clearly shows a tree, sapling, or botanical plant.",
              },
              commonName: { type: Type.STRING, description: "Common name of the identified plant or tree." },
              scientificName: { type: Type.STRING, description: "Botanical scientific name or genus." },
              plantType: {
                type: Type.STRING,
                description: "Growth stage or form, e.g., Sapling, Young Tree, Mature Tree, or Perennial Plant.",
              },
              healthScore: { type: Type.INTEGER, description: "Estimated botanical vigor score from 0 to 100." },
              healthStatus: {
                type: Type.STRING,
                description: "Strictly 'healthy', 'needs_care', or 'at_risk'.",
              },
              estimatedHeightCm: { type: Type.INTEGER, description: "Approximate visible height in centimeters." },
              estimatedAnnualCo2Kg: {
                type: Type.NUMBER,
                description: "Estimated annual CO2 sequestration in kg/year for this species at active growth.",
              },
              observations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "2 to 3 concise visual observations about leaves, bark, soil, or canopy.",
              },
              careRecommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "2 to 3 actionable watering, mulching, or care recommendations.",
              },
            },
            required: [
              "isTreeOrPlant",
              "commonName",
              "scientificName",
              "plantType",
              "healthScore",
              "healthStatus",
              "estimatedHeightCm",
              "estimatedAnnualCo2Kg",
              "observations",
              "careRecommendations",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        return res.status(502).json({ error: "Empty analysis returned by Gemini Vision model." });
      }

      const parsed = JSON.parse(rawText);
      if (!["healthy", "needs_care", "at_risk"].includes(parsed.healthStatus)) {
        parsed.healthStatus =
          parsed.healthScore >= 75 ? "healthy" : parsed.healthScore >= 50 ? "needs_care" : "at_risk";
      }
      return res.json({ scan: parsed });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to analyze plant or tree photo.";
      console.error("Scan API error:", errorMessage);
      return res.status(500).json({ error: errorMessage });
    }
  });

  // Ensure JSON/body-parser errors (e.g. 413 Payload Too Large) always return clean JSON
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = (err as { status?: number })?.status || 500;
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    res.status(status).json({ error: message });
  });

  // Mount Vite middleware in development or serve built dist/ in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GreenTrack 360 server listening on http://localhost:${PORT}`);
  });
}

startServer();
