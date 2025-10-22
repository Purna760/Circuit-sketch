import { z } from "zod";

// Component schema for circuit diagram components
export const componentSchema = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string(),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  rotation: z.number().default(0),
});

export const insertComponentSchema = componentSchema.omit({ id: true });

export type Component = z.infer<typeof componentSchema>;
export type InsertComponent = z.infer<typeof insertComponentSchema>;

// Point schema for connection vertices
export const pointSchema = z.object({
  x: z.number(),
  y: z.number(),
});

export type Point = z.infer<typeof pointSchema>;

// Connection/Line schema for wires between components
export const connectionSchema = z.object({
  id: z.string(),
  points: z.array(pointSchema).min(2),
  color: z.string(),
});

export const insertConnectionSchema = connectionSchema.omit({ id: true });

export type Connection = z.infer<typeof connectionSchema>;
export type InsertConnection = z.infer<typeof insertConnectionSchema>;

// Component template schema (for uploaded component types in the library)
export const componentTemplateSchema = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string(),
});

export const insertComponentTemplateSchema = componentTemplateSchema.omit({ id: true });

export type ComponentTemplate = z.infer<typeof componentTemplateSchema>;
export type InsertComponentTemplate = z.infer<typeof insertComponentTemplateSchema>;

// Wire color presets
export const wireColors = [
  { name: "Red", hex: "#ef4444" },
  { name: "Black", hex: "#18181b" },
  { name: "Blue", hex: "#3b82f6" },
  { name: "Green", hex: "#22c55e" },
  { name: "Yellow", hex: "#eab308" },
  { name: "White", hex: "#f8f9fa" },
  { name: "Orange", hex: "#f97316" },
  { name: "Brown", hex: "#92400e" },
];
