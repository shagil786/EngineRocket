import { useState } from 'react';
import Sidebar from './Sidebar';
import ChatPanel from '@/components/Chat/ChatPanel';
import CodePreviewPanel from '@/components/Code/CodePreviewPanel';
import { useWebSocket } from '@/hooks/useWebSocket';

export default function AppLayout() {
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  
  const { isConnected, sendMessage, subscribe } = useWebSocket();

  return (
    <div className="flex h-screen overflow-hidden bg-dark-bg">
      {/* Sidebar */}
      <Sidebar 
        activeProjectId={activeProjectId}
        onProjectSelect={setActiveProjectId}
        onFileSelect={setActiveFileId}
        onConversationSelect={setActiveConversationId}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex">
        {/* Chat Panel */}
        <ChatPanel 
          activeProjectId={activeProjectId}
          activeConversationId={activeConversationId}
          onConversationChange={setActiveConversationId}
          isWebSocketConnected={isConnected}
          sendMessage={sendMessage}
          subscribe={subscribe}
        />

        {/* Code Preview Panel */}
        <CodePreviewPanel 
          activeProjectId={activeProjectId}
          activeFileId={activeFileId}
          onFileChange={setActiveFileId}
          sendMessage={sendMessage}
          subscribe={subscribe}
        />
      </div>

      {/* Connection status indicator */}
      <div className="fixed bottom-4 right-4 z-50">
        <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium ${
          isConnected 
            ? 'bg-accent-green/20 text-accent-green border border-accent-green/30' 
            : 'bg-accent-red/20 text-accent-red border border-accent-red/30'
        }`}>
          <div className={`w-2 h-2 rounded-full ${
            isConnected ? 'bg-accent-green animate-pulse' : 'bg-accent-red'
          }`} />
          <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>
    </div>
  );
}
