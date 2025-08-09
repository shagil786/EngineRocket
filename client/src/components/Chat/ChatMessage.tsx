import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Message } from '@/types';
import { User, Rocket, Copy, Check, Play, Eye, TestTube } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ChatMessageProps {
  message: Message;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied!",
        description: "Code copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const parseCodeBlocks = (content: string) => {
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: content.slice(lastIndex, match.index)
        });
      }

      // Add code block
      parts.push({
        type: 'code',
        language: match[1] || 'text',
        content: match[2].trim()
      });

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < content.length) {
      parts.push({
        type: 'text',
        content: content.slice(lastIndex)
      });
    }

    return parts.length > 0 ? parts : [{ type: 'text', content }];
  };

  const handleGenerateCode = () => {
    toast({
      title: "Feature Coming Soon",
      description: "Code generation will be available soon.",
    });
  };

  const handleShowPreview = () => {
    toast({
      title: "Feature Coming Soon",
      description: "Live preview will be available soon.",
    });
  };

  const handleRunTests = () => {
    toast({
      title: "Feature Coming Soon",
      description: "Test execution will be available soon.",
    });
  };

  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-3xl">
          <div className="bg-accent-blue rounded-2xl rounded-br-md px-4 py-3">
            <p className="text-white whitespace-pre-wrap">{message.content}</p>
          </div>
          <div className="flex items-center justify-end mt-2 space-x-2 text-xs text-gray-400">
            <span>{formatTimestamp(message.createdAt)}</span>
            <User className="w-3 h-3" />
          </div>
        </div>
      </div>
    );
  }

  // AI Assistant message
  const contentParts = parseCodeBlocks(message.content);

  return (
    <div className="flex justify-start">
      <div className="max-w-4xl">
        <div className="bg-dark-panel rounded-2xl rounded-bl-md px-4 py-3 border border-dark-border">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-6 h-6 bg-gradient-to-r from-accent-blue to-accent-green rounded-full flex items-center justify-center">
              <Rocket className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-medium text-white">Rocket</span>
            {message.aiProvider && (
              <span className="px-2 py-0.5 bg-accent-blue/20 text-accent-blue text-xs rounded-full">
                {message.aiProvider}
              </span>
            )}
          </div>
          
          <div className="prose prose-invert max-w-none">
            {contentParts.map((part, index) => {
              if (part.type === 'text') {
                return (
                  <div key={index} className="text-gray-200 whitespace-pre-wrap mb-4">
                    {part.content.split('\n').map((line, lineIndex) => {
                      // Handle bullet points and other markdown-like formatting
                      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
                        return (
                          <div key={lineIndex} className="flex items-start space-x-2 mb-1">
                            <span className="text-accent-blue mt-1">•</span>
                            <span>{line.trim().slice(2)}</span>
                          </div>
                        );
                      }
                      return <div key={lineIndex} className={line.trim() ? "mb-1" : "mb-2"}>{line}</div>;
                    })}
                  </div>
                );
              } else {
                return (
                  <div key={index} className="code-block mb-4">
                    <div className="code-block-header">
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          <div className="w-3 h-3 bg-accent-red rounded-full"></div>
                          <div className="w-3 h-3 bg-accent-amber rounded-full"></div>
                          <div className="w-3 h-3 bg-accent-green rounded-full"></div>
                        </div>
                        <span className="font-mono">{part.language}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(part.content)}
                        className="h-6 px-2 text-gray-400 hover:text-white"
                      >
                        {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </Button>
                    </div>
                    <div className="code-block-content">
                      <pre className="text-sm text-gray-300 font-mono leading-relaxed">
                        <code>{part.content}</code>
                      </pre>
                    </div>
                  </div>
                );
              }
            })}

            {/* Action buttons for AI responses */}
            <div className="flex items-center space-x-3 mt-4">
              <Button
                onClick={handleGenerateCode}
                className="px-4 py-2 bg-accent-green text-white text-sm rounded-lg font-medium hover:bg-accent-green/80 transition-colors flex items-center space-x-2"
              >
                <Play className="w-4 h-4" />
                <span>Generate Code</span>
              </Button>
              <Button
                onClick={handleShowPreview}
                className="px-4 py-2 bg-dark-border text-white text-sm rounded-lg font-medium hover:bg-gray-600 transition-colors flex items-center space-x-2"
              >
                <Eye className="w-4 h-4" />
                <span>Show Preview</span>
              </Button>
              <Button
                onClick={handleRunTests}
                className="px-4 py-2 bg-dark-border text-white text-sm rounded-lg font-medium hover:bg-gray-600 transition-colors flex items-center space-x-2"
              >
                <TestTube className="w-4 h-4" />
                <span>Run Tests</span>
              </Button>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-start mt-2 space-x-2 text-xs text-gray-400">
          <Rocket className="w-3 h-3" />
          <span>{formatTimestamp(message.createdAt)}</span>
          {message.tokens && (
            <span className="px-2 py-0.5 bg-accent-green/20 text-accent-green rounded-full">
              {message.tokens} tokens
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
