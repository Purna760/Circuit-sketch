import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import { storage } from "./storage";
import { insertComponentTemplateSchema } from "@shared/schema";
import { put } from "@vercel/blob";

// Check if we're using Vercel Blob storage (production) or local storage (development)
const useVercelBlob = !!process.env.BLOB_READ_WRITE_TOKEN;

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), "uploads");

const storageConfig = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, "component-" + uniqueSuffix + ext);
  },
});

// Use memory storage when using Vercel Blob, disk storage otherwise
const upload = multer({
  storage: useVercelBlob ? multer.memoryStorage() : storageConfig,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files statically
  app.use("/uploads", express.static(uploadDir));

  // Upload component image
  app.post("/api/upload", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      let imageUrl: string;
      let filename: string;

      if (useVercelBlob) {
        // Upload to Vercel Blob storage
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const ext = path.extname(req.file.originalname);
        filename = "component-" + uniqueSuffix + ext;

        const blob = await put(filename, req.file.buffer, {
          access: "public",
          contentType: req.file.mimetype,
        });

        imageUrl = blob.url;
      } else {
        // Use local file system
        filename = req.file.filename;
        imageUrl = `/uploads/${req.file.filename}`;
      }
      
      res.json({ 
        url: imageUrl,
        filename: filename,
        originalName: req.file.originalname
      });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "Failed to upload file" });
    }
  });

  // Get all component templates
  app.get("/api/templates", async (req, res) => {
    try {
      const templates = await storage.getComponentTemplates();
      res.json(templates);
    } catch (error) {
      console.error("Get templates error:", error);
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });

  // Create component template
  app.post("/api/templates", async (req, res) => {
    try {
      const validatedData = insertComponentTemplateSchema.parse(req.body);
      const template = await storage.createComponentTemplate(validatedData);
      res.json(template);
    } catch (error) {
      console.error("Create template error:", error);
      res.status(400).json({ error: "Invalid template data" });
    }
  });

  // Delete component template
  app.delete("/api/templates/:id", async (req, res) => {
    try {
      const success = await storage.deleteComponentTemplate(req.params.id);
      if (success) {
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Template not found" });
      }
    } catch (error) {
      console.error("Delete template error:", error);
      res.status(500).json({ error: "Failed to delete template" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
