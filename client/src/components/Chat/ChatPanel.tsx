import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { Message, Conversation, AI_PROVIDERS } from '@/types';
import { Rocket, Github, Eye } from 'lucide-react';

interface ChatPanelProps {
  activeProjectId: string | null;
  activeConversationId: string | null;
  onConversationChange: (conversationId: string | null) => void;
  isWebSocketConnected: boolean;
  sendMessage: (type: string, data: any) => boolean;
  subscribe: (messageType: string, handler: (data: any) => void) => () => void;
}

export default function ChatPanel({ 
  activeProjectId, 
  activeConversationId, 
  onConversationChange,
  isWebSocketConnected,
  sendMessage,
  subscribe
}: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState('openai');
  const [selectedModel, setSelectedModel] = useState('gpt-4o');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch conversations for active project
  const { data: conversations } = useQuery<Conversation[]>({
    queryKey: ['/api/projects', activeProjectId, 'conversations'],
    enabled: !!activeProjectId,
  });

  // Fetch messages for active conversation
  const { data: fetchedMessages } = useQuery<Message[]>({
    queryKey: ['/api/conversations', activeConversationId, 'messages'],
    enabled: !!activeConversationId,
  });

  // Create conversation mutation
  const createConversation = useMutation({
    mutationFn: async (data: { projectId: string; title?: string }) => {
      const response = await apiRequest('POST', `/api/projects/${data.projectId}/conversations`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', activeProjectId, 'conversations'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create conversation",
        variant: "destructive",
      });
    },
  });

  // Update messages when fetched messages change
  useEffect(() => {
    if (fetchedMessages) {
      setMessages(fetchedMessages);
    }
  }, [fetchedMessages]);

  // Subscribe to WebSocket messages
  useEffect(() => {
    const unsubscribeMessageCreated = subscribe('message_created', (data: Message) => {
      setMessages(prev => [...prev, data]);
    });

    const unsubscribeAiResponse = subscribe('ai_response', (data: Message) => {
      setMessages(prev => [...prev, data]);
      setIsGenerating(false);
    });

    const unsubscribeError = subscribe('error', (data: { message: string }) => {
      setIsGenerating(false);
      toast({
        title: "Error",
        description: data.message,
        variant: "destructive",
      });
    });

    return () => {
      unsubscribeMessageCreated();
      unsubscribeAiResponse();
      unsubscribeError();
    };
  }, [subscribe, toast]);

  const handleSendMessage = async (content: string) => {
    if (!activeProjectId || !isWebSocketConnected) {
      toast({
        title: "Connection Error",
        description: "Please ensure you have an active project and connection",
        variant: "destructive",
      });
      return;
    }

    let conversationId = activeConversationId;

    // Create conversation if none exists
    if (!conversationId) {
      try {
        const conversation = await createConversation.mutateAsync({
          projectId: activeProjectId,
          title: content.slice(0, 50) + (content.length > 50 ? '...' : ''),
        });
        conversationId = conversation.id;
        onConversationChange(conversationId);
      } catch (error) {
        return;
      }
    }

    // Send message via WebSocket
    setIsGenerating(true);
    const success = sendMessage('chat_message', {
      conversationId,
      content,
      provider: selectedProvider,
      model: selectedModel,
    });

    if (!success) {
      setIsGenerating(false);
      toast({
        title: "Connection Error",
        description: "Failed to send message. Please check your connection.",
        variant: "destructive",
      });
    }
  };

  const handleDeployPreview = () => {
    // TODO: Implement deploy preview functionality
    toast({
      title: "Feature Coming Soon",
      description: "Deploy preview functionality will be available soon.",
    });
  };

  const handlePushToGitHub = () => {
    // TODO: Implement GitHub push functionality
    toast({
      title: "Feature Coming Soon",
      description: "GitHub integration will be available soon.",
    });
  };

  const currentProvider = AI_PROVIDERS.find(p => p.id === selectedProvider);
  const activeConversation = conversations?.find(c => c.id === activeConversationId);

  return (
    <div className="flex-1 flex flex-col">
      {/* Chat Header */}
      <header className="bg-dark-panel border-b border-dark-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {activeConversation?.title || 'New Conversation'}
            </h2>
            <p className="text-sm text-gray-400">
              {activeProjectId ? 'Building with Rocket AI assistant' : 'Select a project to get started'}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              onClick={handleDeployPreview}
              className="px-3 py-1.5 bg-accent-green text-white text-sm rounded-lg font-medium hover:bg-accent-green/80 transition-colors"
              disabled={!activeProjectId}
            >
              <Rocket className="w-4 h-4 mr-2" />
              Deploy Preview
            </Button>
            <Button
              onClick={handlePushToGitHub}
              className="px-3 py-1.5 bg-dark-border text-white text-sm rounded-lg font-medium hover:bg-gray-600 transition-colors"
              disabled={!activeProjectId}
            >
              <Github className="w-4 h-4 mr-2" />
              Push to GitHub
            </Button>
          </div>
        </div>

        {/* AI Provider Selector */}
        <div className="flex items-center space-x-4 mt-4">
          <Select value={selectedProvider} onValueChange={setSelectedProvider}>
            <SelectTrigger className="w-48 bg-code-bg border-dark-border text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {AI_PROVIDERS.map((provider) => (
                <SelectItem key={provider.id} value={provider.id}>
                  <div className="flex items-center space-x-2">
                    <span>{provider.icon}</span>
                    <span>{provider.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {currentProvider && (
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger className="w-48 bg-code-bg border-dark-border text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currentProvider.models.map((model) => (
                  <SelectItem key={model} value={model}>
                    {model}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </header>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-r from-accent-blue to-accent-green rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Rocket className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Ready to Build!</h3>
            <p className="text-gray-400 max-w-md mx-auto">
              Start a conversation with Rocket to build, debug, or enhance your code. 
              Ask anything from project scaffolding to complex implementations.
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))
        )}

        {/* Typing Indicator */}
        {isGenerating && (
          <div className="flex justify-start">
            <div className="max-w-4xl">
              <div className="bg-dark-panel rounded-2xl rounded-bl-md px-4 py-3 border border-dark-border">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="w-6 h-6 bg-gradient-to-r from-accent-blue to-accent-green rounded-full flex items-center justify-center">
                    <Rocket className="w-3 h-3 text-white animate-spin" />
                  </div>
                  <span className="text-sm font-medium text-white">Rocket is thinking...</span>
                  <span className="px-2 py-0.5 bg-accent-blue/20 text-accent-blue text-xs rounded-full">
                    {selectedProvider}
                  </span>
                </div>
                <div className="typing-indicator">
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                  <div className="typing-dot"></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chat Input */}
      <ChatInput 
        onSendMessage={handleSendMessage}
        disabled={!activeProjectId || !isWebSocketConnected || isGenerating}
        isConnected={isWebSocketConnected}
      />
    </div>
  );
}
