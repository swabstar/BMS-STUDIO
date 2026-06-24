import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import multer from "multer";

const app = express();
const PORT = 3000;

// Ensure uploads folder exists
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded files statically at /uploads/filename
app.use("/uploads", express.static(uploadsDir));

// Multer storage configuration for saving video files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 150 * 1024 * 1024, // 150MB limit for high-quality cinema videos and images
  },
  fileFilter: (req, file, cb) => {
    // accept video and image files
    if (file.mimetype.startsWith("video/") || file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only video and image files are allowed") as any, false);
    }
  },
});

// Middleware for parsing JSON and URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Upload API route with robust error handling
app.post("/api/upload", (req: any, res: any, next: any) => {
  upload.any()(req, res, (err: any) => {
    if (err) {
      console.error("Multer upload error:", err);
      return res.status(400).json({ error: err.message || "File upload error occurred" });
    }
    try {
      const uploadedFiles = req.files as any[];
      if (!uploadedFiles || uploadedFiles.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }
      
      if (uploadedFiles.length === 1) {
        const fileUrl = `/uploads/${uploadedFiles[0].filename}`;
        res.json({ success: true, url: fileUrl });
      } else {
        const fileUrls = uploadedFiles.map(f => `/uploads/${f.filename}`);
        res.json({ success: true, urls: fileUrls });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Upload failed" });
    }
  });
});

// API endpoint to check upload server health and list uploaded files
app.get("/api/health", (req, res) => {
  try {
    const files = fs.readdirSync(uploadsDir);
    res.json({ status: "ok", uploadsCount: files.length, files });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Gemini API Integration for BSM Studio AI Co-pilot
import { GoogleGenAI } from "@google/genai";

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    geminiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

app.post("/api/gemini/suggest", async (req: any, res: any) => {
  try {
    const { messages, prompt } = req.body;
    
    // Fallback if API key is missing
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const mockResponses = [
        "As BSM Studio AI, I suggest shooting this sequence with an anamorphic lens at 24fps. A warm golden rim light will beautifully separate our subject from the dark ambient background.",
        "To resolve this disagreement, let's combine both approaches: utilize a split-diopter shot to keep both the foreground element and the emotional expression in sharp focus simultaneously.",
        "From a post-production standpoint, I recommend a Kodak 2383 film print LUT with a slight green tint in the shadows to evoke a classic cinematic mood.",
        "Let's focus the next project on high-contrast black-and-white visual rhythms. It will elevate our storytelling and set us apart from standard commercial formats!"
      ];
      const randomMock = mockResponses[Math.floor(Math.random() * mockResponses.length)];
      return res.json({ success: true, text: `[Simulation Mode] ${randomMock}` });
    }

    const aiClient = getGeminiClient();
    
    let chatHistoryText = "";
    if (messages && Array.isArray(messages)) {
      chatHistoryText = messages
        .map((m: any) => `${m.senderName || m.senderEmail || "Admin"}: ${m.content}`)
        .join("\n");
    }

    const systemInstruction = 
      "You are BSM Studio AI, a highly experienced and friendly cinema production AI co-pilot for B.M.S Studio. " +
      "B.M.S Studio is a premium cinematic production agency specializing in high-end wedding cinematography, " +
      "cinematic commercials, music videos, and creative documentaries. Your role is to offer direct, professional, " +
      "brilliant, and actionable suggestions, resolve creative disagreements, suggest innovative post-production/lighting/storytelling " +
      "techniques, and offer thoughts during admin conversations. Keep your tone sleek, modern, cinema-savvy, " +
      "encouraging, and highly professional. Avoid generic fluff. Be direct and concise (under 120 words if possible).";

    const userContent = 
      `Recent Admin Chat Log:\n${chatHistoryText}\n\n` +
      `User Request / Discussion Prompt:\n${prompt || "Please analyze our discussion and provide a creative suggestion or mediation."}`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userContent,
      config: {
        systemInstruction,
        temperature: 0.75,
      },
    });

    res.json({ success: true, text: response.text });
  } catch (err: any) {
    console.error("Error in BSM Studio AI Gemini endpoint:", err);
    res.status(500).json({ error: err.message || "Failed to generate suggestions" });
  }
});

// Vite middleware configuration and startup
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
