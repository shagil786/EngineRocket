import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertProjectSchema, insertFileSchema, insertConversationSchema, insertMessageSchema, insertAiConfigurationSchema, insertApiKeySchema } from "@shared/schema";
import { encryptApiKey, decryptApiKey } from "./utils/encryption";
import { aiProviders } from "./services/aiProviders";
import { executeCode } from "./services/codeExecution";
import { githubService } from "./services/githubIntegration";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Project routes
  app.get('/api/projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projects = await storage.getProjects(userId);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.post('/api/projects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const projectData = insertProjectSchema.parse({ ...req.body, userId });
      const project = await storage.createProject(projectData);
      res.json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  app.put('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const updates = req.body;
      const project = await storage.updateProject(id, userId, updates);
      res.json(project);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  app.delete('/api/projects/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      await storage.deleteProject(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  app.post('/api/projects/:id/activate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      await storage.setActiveProject(userId, id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error activating project:", error);
      res.status(500).json({ message: "Failed to activate project" });
    }
  });

  // File routes
  app.get('/api/projects/:projectId/files', isAuthenticated, async (req: any, res) => {
    try {
      const { projectId } = req.params;
      const files = await storage.getFiles(projectId);
      res.json(files);
    } catch (error) {
      console.error("Error fetching files:", error);
      res.status(500).json({ message: "Failed to fetch files" });
    }
  });

  app.post('/api/projects/:projectId/files', isAuthenticated, async (req: any, res) => {
    try {
      const { projectId } = req.params;
      const fileData = insertFileSchema.parse({ ...req.body, projectId });
      const file = await storage.createFile(fileData);
      res.json(file);
    } catch (error) {
      console.error("Error creating file:", error);
      res.status(500).json({ message: "Failed to create file" });
    }
  });

  app.put('/api/files/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const file = await storage.updateFile(id, updates);
      res.json(file);
    } catch (error) {
      console.error("Error updating file:", error);
      res.status(500).json({ message: "Failed to update file" });
    }
  });

  app.delete('/api/files/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteFile(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting file:", error);
      res.status(500).json({ message: "Failed to delete file" });
    }
  });

  // Conversation routes
  app.get('/api/projects/:projectId/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const { projectId } = req.params;
      const conversations = await storage.getConversations(projectId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.post('/api/projects/:projectId/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const { projectId } = req.params;
      const conversationData = insertConversationSchema.parse({ ...req.body, projectId });
      const conversation = await storage.createConversation(conversationData);
      res.json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  // Message routes
  app.get('/api/conversations/:conversationId/messages', isAuthenticated, async (req: any, res) => {
    try {
      const { conversationId } = req.params;
      const messages = await storage.getMessages(conversationId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // API Key routes
  app.get('/api/ai/keys', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const keys = await storage.getApiKeys(userId);
      // Return keys without decrypted values for security
      const safeKeys = keys.map(key => ({
        ...key,
        encryptedKey: '***' // Hide encrypted key in response
      }));
      res.json(safeKeys);
    } catch (error) {
      console.error("Error fetching API keys:", error);
      res.status(500).json({ message: "Failed to fetch API keys" });
    }
  });

  app.post('/api/ai/keys', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { name, provider, apiKey } = req.body;
      
      // Validate input
      const keyData = insertApiKeySchema.parse({
        userId,
        name,
        provider,
        encryptedKey: encryptApiKey(apiKey) // Encrypt the API key
      });
      
      const newKey = await storage.createApiKey(keyData);
      
      // Return without the encrypted key
      res.json({
        ...newKey,
        encryptedKey: '***'
      });
    } catch (error) {
      console.error("Error creating API key:", error);
      res.status(500).json({ message: "Failed to create API key" });
    }
  });

  app.delete('/api/ai/keys/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      await storage.deleteApiKey(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting API key:", error);
      res.status(500).json({ message: "Failed to delete API key" });
    }
  });

  // AI Configuration routes
  app.get('/api/ai/configurations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const configurations = await storage.getAiConfigurations(userId);
      res.json(configurations);
    } catch (error) {
      console.error("Error fetching AI configurations:", error);
      res.status(500).json({ message: "Failed to fetch AI configurations" });
    }
  });

  app.post('/api/ai/configurations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const configData = insertAiConfigurationSchema.parse({ ...req.body, userId });
      const configuration = await storage.createAiConfiguration(configData);
      res.json(configuration);
    } catch (error) {
      console.error("Error creating AI configuration:", error);
      res.status(500).json({ message: "Failed to create AI configuration" });
    }
  });

  app.delete('/api/ai/configurations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      await storage.deleteAiConfiguration(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting AI configuration:", error);
      res.status(500).json({ message: "Failed to delete AI configuration" });
    }
  });

  app.post('/api/ai/configurations/:id/default', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      await storage.setDefaultAiConfiguration(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error setting default AI configuration:", error);
      res.status(500).json({ message: "Failed to set default configuration" });
    }
  });

  // Code execution route
  app.post('/api/execute', isAuthenticated, async (req: any, res) => {
    try {
      const { code, language } = req.body;
      const result = await executeCode(code, language);
      res.json(result);
    } catch (error) {
      console.error("Error executing code:", error);
      res.status(500).json({ message: "Failed to execute code" });
    }
  });

  // GitHub integration routes
  app.post('/api/github/deploy', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { projectId, repositoryName } = req.body;
      const result = await githubService.deployProject(projectId, repositoryName, userId);
      res.json(result);
    } catch (error) {
      console.error("Error deploying to GitHub:", error);
      res.status(500).json({ message: "Failed to deploy to GitHub" });
    }
  });

  // Create HTTP server
  const httpServer = createServer(app);

  // Setup WebSocket for real-time communication
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket, req: any) => {
    console.log('New WebSocket connection');

    ws.on('message', async (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());
        
        switch (message.type) {
          case 'chat_message':
            // Handle AI chat message
            const { conversationId, content, provider, model } = message.data;
            
            // Save user message
            const userMessage = await storage.createMessage({
              conversationId,
              role: 'user',
              content,
            });

            // Send user message confirmation
            ws.send(JSON.stringify({
              type: 'message_created',
              data: userMessage
            }));

            // Get AI response
            const aiResponse = await aiProviders.generateResponse(content, provider, model);
            
            // Save AI message
            const aiMessage = await storage.createMessage({
              conversationId,
              role: 'assistant',
              content: aiResponse.content,
              aiProvider: provider,
              aiModel: model,
              tokens: aiResponse.tokens,
            });

            // Send AI response
            ws.send(JSON.stringify({
              type: 'ai_response',
              data: aiMessage
            }));
            break;

          case 'code_update':
            // Handle real-time code updates
            const { fileId, newContent } = message.data;
            await storage.updateFile(fileId, { content: newContent });
            
            // Broadcast to other clients
            wss.clients.forEach((client) => {
              if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                  type: 'code_updated',
                  data: { fileId, content: newContent }
                }));
              }
            });
            break;

          default:
            console.log('Unknown message type:', message.type);
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({
          type: 'error',
          data: { message: 'Failed to process message' }
        }));
      }
    });

    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });
  });

  return httpServer;
}
