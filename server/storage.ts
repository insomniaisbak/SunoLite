import { type Track, type InsertTrack } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getTrack(id: string): Promise<Track | undefined>;
  createTrack(track: InsertTrack): Promise<Track>;
  updateTrack(id: string, updates: Partial<Track>): Promise<Track | undefined>;
  getAllTracks(): Promise<Track[]>;
}

export class MemStorage implements IStorage {
  private tracks: Map<string, Track>;

  constructor() {
    this.tracks = new Map();
  }

  async getTrack(id: string): Promise<Track | undefined> {
    return this.tracks.get(id);
  }

  async createTrack(insertTrack: InsertTrack): Promise<Track> {
    const id = randomUUID();
    const track: Track = { 
      ...insertTrack, 
      id, 
      audioUrl: null,
      status: "pending"
    };
    this.tracks.set(id, track);
    return track;
  }

  async updateTrack(id: string, updates: Partial<Track>): Promise<Track | undefined> {
    const existingTrack = this.tracks.get(id);
    if (!existingTrack) return undefined;
    
    const updatedTrack = { ...existingTrack, ...updates };
    this.tracks.set(id, updatedTrack);
    return updatedTrack;
  }

  async getAllTracks(): Promise<Track[]> {
    return Array.from(this.tracks.values());
  }
}

export const storage = new MemStorage();
