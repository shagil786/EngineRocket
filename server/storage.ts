import {
  users,
  projects,
  files,
  conversations,
  messages,
  aiConfigurations,
  apiKeys,
  type User,
  type UpsertUser,
  type Project,
  type InsertProject,
  type File,
  type InsertFile,
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type AiConfiguration,
  type InsertAiConfiguration,
  type ApiKey,
  type InsertApiKey,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Project operations
  getProjects(userId: string): Promise<Project[]>;
  getProject(id: string, userId: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, userId: string, updates: Partial<InsertProject>): Promise<Project>;
  deleteProject(id: string, userId: string): Promise<void>;
  setActiveProject(userId: string, projectId: string): Promise<void>;
  
  // File operations
  getFiles(projectId: string): Promise<File[]>;
  getFile(id: string): Promise<File | undefined>;
  createFile(file: InsertFile): Promise<File>;
  updateFile(id: string, updates: Partial<InsertFile>): Promise<File>;
  deleteFile(id: string): Promise<void>;
  
  // Conversation operations
  getConversations(projectId: string): Promise<Conversation[]>;
  getConversation(id: string): Promise<Conversation | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  deleteConversation(id: string): Promise<void>;
  
  // Message operations
  getMessages(conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  
  // API Key operations
  getApiKeys(userId: string): Promise<ApiKey[]>;
  getApiKey(id: string, userId: string): Promise<ApiKey | undefined>;
  createApiKey(apiKey: InsertApiKey): Promise<ApiKey>;
  deleteApiKey(id: string, userId: string): Promise<void>;
  
  // AI Configuration operations
  getAiConfigurations(userId: string): Promise<(AiConfiguration & { apiKey: ApiKey })[]>;
  getDefaultAiConfiguration(userId: string): Promise<AiConfiguration | undefined>;
  createAiConfiguration(config: InsertAiConfiguration): Promise<AiConfiguration>;
  updateAiConfiguration(id: string, userId: string, updates: Partial<InsertAiConfiguration>): Promise<AiConfiguration>;
  deleteAiConfiguration(id: string, userId: string): Promise<void>;
  setDefaultAiConfiguration(id: string, userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Project operations
  async getProjects(userId: string): Promise<Project[]> {
    return await db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.updatedAt));
  }

  async getProject(id: string, userId: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(and(eq(projects.id, id), eq(projects.userId, userId)));
    return project;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async updateProject(id: string, userId: string, updates: Partial<InsertProject>): Promise<Project> {
    const [project] = await db
      .update(projects)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .returning();
    return project;
  }

  async deleteProject(id: string, userId: string): Promise<void> {
    await db.delete(projects).where(and(eq(projects.id, id), eq(projects.userId, userId)));
  }

  async setActiveProject(userId: string, projectId: string): Promise<void> {
    // First, set all projects to inactive
    await db.update(projects).set({ isActive: false }).where(eq(projects.userId, userId));
    // Then set the specified project to active
    await db.update(projects).set({ isActive: true }).where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
  }

  // File operations
  async getFiles(projectId: string): Promise<File[]> {
    return await db.select().from(files).where(eq(files.projectId, projectId)).orderBy(files.path);
  }

  async getFile(id: string): Promise<File | undefined> {
    const [file] = await db.select().from(files).where(eq(files.id, id));
    return file;
  }

  async createFile(file: InsertFile): Promise<File> {
    const [newFile] = await db.insert(files).values(file).returning();
    return newFile;
  }

  async updateFile(id: string, updates: Partial<InsertFile>): Promise<File> {
    const [file] = await db
      .update(files)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(files.id, id))
      .returning();
    return file;
  }

  async deleteFile(id: string): Promise<void> {
    await db.delete(files).where(eq(files.id, id));
  }

  // Conversation operations
  async getConversations(projectId: string): Promise<Conversation[]> {
    return await db.select().from(conversations).where(eq(conversations.projectId, projectId)).orderBy(desc(conversations.updatedAt));
  }

  async getConversation(id: string): Promise<Conversation | undefined> {
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conversation;
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const [newConversation] = await db.insert(conversations).values(conversation).returning();
    return newConversation;
  }

  async deleteConversation(id: string): Promise<void> {
    await db.delete(conversations).where(eq(conversations.id, id));
  }

  // Message operations
  async getMessages(conversationId: string): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  // API Key operations
  async getApiKeys(userId: string): Promise<ApiKey[]> {
    return await db.select().from(apiKeys).where(eq(apiKeys.userId, userId)).orderBy(desc(apiKeys.createdAt));
  }

  async getApiKey(id: string, userId: string): Promise<ApiKey | undefined> {
    const [key] = await db.select().from(apiKeys).where(and(eq(apiKeys.id, id), eq(apiKeys.userId, userId)));
    return key;
  }

  async createApiKey(apiKey: InsertApiKey): Promise<ApiKey> {
    const [newKey] = await db.insert(apiKeys).values(apiKey).returning();
    return newKey;
  }

  async deleteApiKey(id: string, userId: string): Promise<void> {
    await db.delete(apiKeys).where(and(eq(apiKeys.id, id), eq(apiKeys.userId, userId)));
  }

  // AI Configuration operations
  async getAiConfigurations(userId: string): Promise<(AiConfiguration & { apiKey: ApiKey })[]> {
    const result = await db
      .select()
      .from(aiConfigurations)
      .innerJoin(apiKeys, eq(aiConfigurations.apiKeyId, apiKeys.id))
      .where(eq(aiConfigurations.userId, userId))
      .orderBy(desc(aiConfigurations.createdAt));

    return result.map(row => ({
      ...row.ai_configurations,
      apiKey: row.api_keys
    }));
  }

  async getDefaultAiConfiguration(userId: string): Promise<AiConfiguration | undefined> {
    const [config] = await db.select().from(aiConfigurations).where(and(eq(aiConfigurations.userId, userId), eq(aiConfigurations.isDefault, true)));
    return config;
  }

  async createAiConfiguration(config: InsertAiConfiguration): Promise<AiConfiguration> {
    // If setting as default, unset current default
    if (config.isDefault) {
      await db
        .update(aiConfigurations)
        .set({ isDefault: false })
        .where(and(eq(aiConfigurations.userId, config.userId), eq(aiConfigurations.isDefault, true)));
    }

    const [newConfig] = await db.insert(aiConfigurations).values(config).returning();
    return newConfig;
  }

  async updateAiConfiguration(id: string, userId: string, updates: Partial<InsertAiConfiguration>): Promise<AiConfiguration> {
    const [config] = await db
      .update(aiConfigurations)
      .set(updates)
      .where(and(eq(aiConfigurations.id, id), eq(aiConfigurations.userId, userId)))
      .returning();
    return config;
  }

  async deleteAiConfiguration(id: string, userId: string): Promise<void> {
    await db.delete(aiConfigurations).where(and(eq(aiConfigurations.id, id), eq(aiConfigurations.userId, userId)));
  }

  async setDefaultAiConfiguration(id: string, userId: string): Promise<void> {
    // First unset current default
    await db
      .update(aiConfigurations)
      .set({ isDefault: false })
      .where(and(eq(aiConfigurations.userId, userId), eq(aiConfigurations.isDefault, true)));

    // Set new default
    await db
      .update(aiConfigurations)
      .set({ isDefault: true })
      .where(and(eq(aiConfigurations.id, id), eq(aiConfigurations.userId, userId)));
  }
}

export const storage = new DatabaseStorage();
