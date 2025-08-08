import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTrackSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Generate music endpoint
  app.post("/api/generate-music", async (req, res) => {
    try {
      const validatedData = insertTrackSchema.parse(req.body);
      
      // Create track record
      const track = await storage.createTrack(validatedData);
      
      // Start music generation in background
      generateMusicAsync(track.id, validatedData.prompt);
      
      res.json({ trackId: track.id, status: 'pending' });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data", details: error.errors });
      } else {
        console.error("Error creating track:", error);
        res.status(500).json({ error: "Failed to start music generation" });
      }
    }
  });

  // Get track status endpoint
  app.get("/api/track/:id", async (req, res) => {
    try {
      const track = await storage.getTrack(req.params.id);
      if (!track) {
        return res.status(404).json({ error: "Track not found" });
      }
      res.json(track);
    } catch (error) {
      console.error("Error fetching track:", error);
      res.status(500).json({ error: "Failed to fetch track" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Enhanced prompt processing for better music generation
function enhancePrompt(userPrompt: string): string {
  // Add musical structure and quality hints for better results
  const enhancements = [
    "high quality audio",
    "full arrangement",
    "professional mix"
  ];
  
  // Check if prompt already includes tempo/style hints
  const hasStyle = /\b(fast|slow|upbeat|chill|ambient|energetic|calm)\b/i.test(userPrompt);
  const hasTempo = /\b(\d+\s*bpm|allegro|andante|largo|presto)\b/i.test(userPrompt);
  
  let enhancedPrompt = userPrompt;
  
  // Add basic structure if missing
  if (!hasStyle && !hasTempo) {
    enhancedPrompt += ", medium tempo";
  }
  
  // Add quality enhancement
  return `${enhancedPrompt}, ${enhancements.join(", ")}`;
}

// Background music generation function
async function generateMusicAsync(trackId: string, prompt: string) {
  try {
    const apiToken = process.env.REPLICATE_API_TOKEN;
    if (!apiToken) {
      throw new Error("REPLICATE_API_TOKEN not configured");
    }

    // Call Replicate API
    const response = await fetch("https://api.replicate.com/v1/predictions", {
      method: "POST",
      headers: {
        "Authorization": `Token ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        version: "671ac645ce5e552cc63a54a2bbff63fcf798043055d2dac5fc9e36a837eedcfb", // MusicGen model version
        input: {
          prompt: enhancePrompt(prompt),
          duration: 30, // Increased duration for full songs
          model_version: "melody", // Best quality model
          temperature: 1.0, // Creative randomness
          top_k: 250, // Token sampling diversity
          top_p: 0, // Nucleus sampling disabled
          classifier_free_guidance: 3, // Enhanced prompt adherence
          continuation: false,
          continuation_start: 0,
          continuation_end: 0
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Replicate API error: ${response.status}`);
    }

    const prediction = await response.json();
    
    // Poll for completion
    let completed = false;
    let attempts = 0;
    const maxAttempts = 120; // 10 minutes max wait for high-quality generation

    while (!completed && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
      
      const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${prediction.id}`, {
        headers: {
          "Authorization": `Token ${apiToken}`,
        }
      });

      if (statusResponse.ok) {
        const status = await statusResponse.json();
        
        if (status.status === "succeeded") {
          // Update track with audio URL
          await storage.updateTrack(trackId, {
            audioUrl: status.output,
            status: "completed"
          });
          completed = true;
        } else if (status.status === "failed") {
          await storage.updateTrack(trackId, {
            status: "failed"
          });
          completed = true;
        }
      }
      
      attempts++;
    }

    if (!completed) {
      await storage.updateTrack(trackId, {
        status: "failed"
      });
    }

  } catch (error) {
    console.error(`Music generation failed for track ${trackId}:`, error);
    await storage.updateTrack(trackId, {
      status: "failed"
    });
  }
}
