import type { ComponentTemplate, InsertComponentTemplate } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Component Templates
  getComponentTemplates(): Promise<ComponentTemplate[]>;
  getComponentTemplate(id: string): Promise<ComponentTemplate | undefined>;
  createComponentTemplate(template: InsertComponentTemplate): Promise<ComponentTemplate>;
  deleteComponentTemplate(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private componentTemplates: Map<string, ComponentTemplate>;

  constructor() {
    this.componentTemplates = new Map();
  }

  // Component Templates
  async getComponentTemplates(): Promise<ComponentTemplate[]> {
    return Array.from(this.componentTemplates.values());
  }

  async getComponentTemplate(id: string): Promise<ComponentTemplate | undefined> {
    return this.componentTemplates.get(id);
  }

  async createComponentTemplate(insertTemplate: InsertComponentTemplate): Promise<ComponentTemplate> {
    const id = randomUUID();
    const template: ComponentTemplate = { ...insertTemplate, id };
    this.componentTemplates.set(id, template);
    return template;
  }

  async deleteComponentTemplate(id: string): Promise<boolean> {
    return this.componentTemplates.delete(id);
  }
}

export const storage = new MemStorage();
