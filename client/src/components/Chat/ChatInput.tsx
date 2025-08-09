import { useState, useRef, KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Paperclip, Code, Wifi, WifiOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
  isConnected?: boolean;
}

export default function ChatInput({ onSendMessage, disabled = false, isConnected = true }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [tokenCount, setTokenCount] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  // Rough token estimation (approximately 4 characters per token)
  const estimateTokens = (text: string) => {
    return Math.ceil(text.length / 4);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessage(value);
    setTokenCount(estimateTokens(value));

    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = Math.min(textareaRef.current.scrollHeight, 120);
      textareaRef.current.style.height = scrollHeight + 'px';
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      if (e.metaKey || e.ctrlKey) {
        // Cmd/Ctrl + Enter to send
        e.preventDefault();
        handleSend();
      }
      // Regular Enter just adds a new line (default behavior)
    }

    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      // Cmd/Ctrl + K for shortcuts
      e.preventDefault();
      showShortcuts();
    }
  };

  const handleSend = () => {
    if (!message.trim()) return;
    
    if (!isConnected) {
      toast({
        title: "Connection Error",
        description: "WebSocket connection lost. Please wait for reconnection.",
        variant: "destructive",
      });
      return;
    }

    if (disabled) {
      toast({
        title: "Please Wait",
        description: "Please select a project and wait for the previous request to complete.",
        variant: "default",
      });
      return;
    }

    onSendMessage(message.trim());
    setMessage('');
    setTokenCount(0);
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleAttachFile = () => {
    toast({
      title: "Feature Coming Soon",
      description: "File attachment will be available soon.",
    });
  };

  const handleInsertCode = () => {
    const codeTemplate = "```javascript\n// Your code here\n```";
    const textarea = textareaRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newMessage = message.slice(0, start) + codeTemplate + message.slice(end);
      setMessage(newMessage);
      setTokenCount(estimateTokens(newMessage));
      
      // Focus and set cursor position
      setTimeout(() => {
        textarea.focus();
        const newCursorPos = start + codeTemplate.indexOf('// Your code here');
        textarea.setSelectionRange(newCursorPos, newCursorPos);
      }, 0);
    }
  };

  const showShortcuts = () => {
    toast({
      title: "Keyboard Shortcuts",
      description: "⌘+Enter: Send message • ⌘+K: Show shortcuts • ⌘+R: Run code • ⌘+P: Toggle preview",
    });
  };

  return (
    <div className="border-t border-dark-border p-4">
      <div className="flex items-end space-x-3">
        <div className="flex-1">
          <div className="relative">
            <Textarea
              ref={textareaRef}
              placeholder="Ask Rocket to build, fix, or enhance your code..."
              className="w-full bg-code-bg border-dark-border rounded-xl px-4 py-3 text-white placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-accent-blue focus:border-transparent min-h-[48px] max-h-[120px]"
              value={message}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              disabled={disabled}
            />
            <div className="absolute bottom-3 right-3 flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleAttachFile}
                className="text-gray-400 hover:text-white h-6 w-6 p-0"
                disabled={disabled}
              >
                <Paperclip className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleInsertCode}
                className="text-gray-400 hover:text-white h-6 w-6 p-0"
                disabled={disabled}
              >
                <Code className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center space-x-3 text-xs text-gray-400">
              <span>⌘ + Enter to send</span>
              <span>|</span>
              <span>⌘ + K for shortcuts</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-400">{tokenCount} tokens</span>
              <div className="flex items-center space-x-1">
                {isConnected ? (
                  <Wifi className="w-3 h-3 text-accent-green" />
                ) : (
                  <WifiOff className="w-3 h-3 text-accent-red" />
                )}
                <div className={`w-2 h-2 rounded-full ${
                  isConnected ? 'bg-accent-green' : 'bg-accent-red'
                }`} />
              </div>
            </div>
          </div>
        </div>
        
        <Button
          onClick={handleSend}
          className="bg-accent-blue text-white p-3 rounded-xl hover:bg-accent-blue/80 transition-colors flex-shrink-0"
          disabled={disabled || !message.trim() || !isConnected}
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
