import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProjectFiles, useUpdateFile, useExecuteCode } from '@/hooks/useProjects';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';
import MonacoEditor from './MonacoEditor';
import LivePreview from './LivePreview';
import { SUPPORTED_LANGUAGES } from '@/types';
import { Play, Square, RotateCcw, Maximize2, Copy, Save } from 'lucide-react';

interface CodePreviewPanelProps {
  activeProjectId: string | null;
  activeFileId: string | null;
  onFileChange: (fileId: string) => void;
  sendMessage: (type: string, data: any) => boolean;
  subscribe: (messageType: string, handler: (data: any) => void) => () => void;
}

export default function CodePreviewPanel({ 
  activeProjectId, 
  activeFileId, 
  onFileChange,
  sendMessage,
  subscribe
}: CodePreviewPanelProps) {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<any>(null);
  const [isPreviewMaximized, setIsPreviewMaximized] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  
  const { toast } = useToast();
  const { data: files } = useProjectFiles(activeProjectId);
  const updateFile = useUpdateFile();
  const executeCode = useExecuteCode();

  const activeFile = files?.find(f => f.id === activeFileId);

  // Update code when active file changes
  useEffect(() => {
    if (activeFile) {
      setCode(activeFile.content);
      setLanguage(activeFile.language);
      setUnsavedChanges(false);
    } else {
      setCode('// Select a file to start editing\nconsole.log("Hello, Rocket!");');
      setLanguage('javascript');
    }
  }, [activeFile]);

  // Subscribe to real-time code updates
  useEffect(() => {
    const unsubscribe = subscribe('code_updated', (data: { fileId: string; content: string }) => {
      if (data.fileId === activeFileId) {
        setCode(data.content);
        setUnsavedChanges(false);
      }
    });

    return unsubscribe;
  }, [subscribe, activeFileId]);

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    setUnsavedChanges(true);

    // Send real-time updates via WebSocket
    if (activeFileId) {
      sendMessage('code_update', {
        fileId: activeFileId,
        newContent: newCode
      });
    }
  };

  const handleSaveFile = async () => {
    if (!activeFile || !activeProjectId) return;

    try {
      await updateFile.mutateAsync({
        id: activeFile.id,
        projectId: activeProjectId,
        content: code
      });
      setUnsavedChanges(false);
      toast({
        title: "File Saved",
        description: `${activeFile.name} has been saved successfully`,
      });
    } catch (error) {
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
        description: "Failed to save file",
        variant: "destructive",
      });
    }
  };

  const handleExecuteCode = async () => {
    if (!code.trim()) return;

    setIsExecuting(true);
    try {
      const result = await executeCode.mutateAsync({
        code,
        language
      });
      setExecutionResult(result);
      toast({
        title: "Code Executed",
        description: `Execution completed in ${result.executionTime}ms`,
      });
    } catch (error) {
      toast({
        title: "Execution Error",
        description: "Failed to execute code",
        variant: "destructive",
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleFormatCode = () => {
    // TODO: Implement code formatting
    toast({
      title: "Feature Coming Soon",
      description: "Code formatting will be available soon.",
    });
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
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

  const currentLanguage = SUPPORTED_LANGUAGES.find(l => l.id === language);

  return (
    <div className="w-1/2 bg-dark-panel border-l border-dark-border flex flex-col">
      {/* Preview Header */}
      <div className="bg-code-bg border-b border-dark-border px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-accent-red rounded-full"></div>
              <div className="w-3 h-3 bg-accent-amber rounded-full"></div>
              <div className="w-3 h-3 bg-accent-green rounded-full"></div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-300 font-mono">
                {activeFile ? activeFile.name : 'untitled.js'}
              </span>
              {unsavedChanges && (
                <div className="w-2 h-2 bg-accent-amber rounded-full" title="Unsaved changes" />
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Language Selector */}
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-32 h-8 bg-dark-panel border-dark-border text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <SelectItem key={lang.id} value={lang.id}>
                    <div className="flex items-center space-x-2">
                      <span>{lang.icon}</span>
                      <span>{lang.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              onClick={handleSaveFile}
              className="px-3 py-1 bg-dark-border text-gray-300 text-xs rounded-lg hover:bg-gray-600 transition-colors h-8"
              disabled={!unsavedChanges || !activeFile}
            >
              <Save className="w-3 h-3 mr-1" />
              Save
            </Button>

            <Button
              onClick={handleExecuteCode}
              className="px-3 py-1 bg-accent-green text-white text-xs rounded-lg hover:bg-accent-green/80 transition-colors h-8"
              disabled={isExecuting}
            >
              {isExecuting ? (
                <Square className="w-3 h-3 mr-1" />
              ) : (
                <Play className="w-3 h-3 mr-1" />
              )}
              {isExecuting ? 'Stop' : 'Run'}
            </Button>

            <Button
              onClick={handleFormatCode}
              className="px-3 py-1 bg-dark-border text-gray-300 text-xs rounded-lg hover:bg-gray-600 transition-colors h-8"
            >
              <RotateCcw className="w-3 h-3 mr-1" />
              Format
            </Button>

            <Button
              onClick={handleCopyCode}
              className="px-3 py-1 bg-dark-border text-gray-300 text-xs rounded-lg hover:bg-gray-600 transition-colors h-8"
            >
              <Copy className="w-3 h-3 mr-1" />
              Copy
            </Button>

            <Button
              onClick={() => setIsPreviewMaximized(!isPreviewMaximized)}
              className="text-gray-400 hover:text-white transition-colors h-8 w-8 p-0"
            >
              <Maximize2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Editor and Preview */}
      <div className="flex-1 overflow-hidden">
        <Tabs defaultValue="editor" className="h-full flex flex-col">
          <TabsList className="bg-dark-panel border-b border-dark-border justify-start rounded-none p-0 h-auto">
            <TabsTrigger 
              value="editor" 
              className="px-4 py-2 rounded-none data-[state=active]:bg-code-bg data-[state=active]:border-b-2 data-[state=active]:border-accent-blue"
            >
              Editor
            </TabsTrigger>
            <TabsTrigger 
              value="preview" 
              className="px-4 py-2 rounded-none data-[state=active]:bg-code-bg data-[state=active]:border-b-2 data-[state=active]:border-accent-blue"
            >
              Preview
            </TabsTrigger>
            <TabsTrigger 
              value="output" 
              className="px-4 py-2 rounded-none data-[state=active]:bg-code-bg data-[state=active]:border-b-2 data-[state=active]:border-accent-blue"
            >
              Output
            </TabsTrigger>
          </TabsList>

          <TabsContent value="editor" className="flex-1 m-0">
            <MonacoEditor
              value={code}
              language={language}
              onChange={handleCodeChange}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                wordWrap: 'on',
                automaticLayout: true,
                scrollBeyondLastLine: false,
                renderWhitespace: 'selection',
                folding: true,
                lightbulb: { enabled: true },
                quickSuggestions: true,
                suggestOnTriggerCharacters: true,
              }}
            />
          </TabsContent>

          <TabsContent value="preview" className="flex-1 m-0">
            <LivePreview 
              code={code} 
              language={language}
              isMaximized={isPreviewMaximized}
            />
          </TabsContent>

          <TabsContent value="output" className="flex-1 m-0 bg-code-bg">
            <div className="h-full overflow-y-auto p-4">
              {executionResult ? (
                <div>
                  <div className="flex items-center justify-between mb-4 text-sm">
                    <span className="text-gray-300">Execution Result</span>
                    <div className="flex items-center space-x-4 text-xs text-gray-400">
                      <span>Exit Code: {executionResult.exitCode}</span>
                      <span>Time: {executionResult.executionTime}ms</span>
                    </div>
                  </div>
                  
                  {executionResult.output && (
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-accent-green mb-2">Output:</h4>
                      <pre className="bg-dark-panel border border-dark-border rounded-lg p-3 text-sm text-gray-300 font-mono overflow-x-auto">
                        {executionResult.output}
                      </pre>
                    </div>
                  )}
                  
                  {executionResult.error && (
                    <div>
                      <h4 className="text-sm font-medium text-accent-red mb-2">Error:</h4>
                      <pre className="bg-dark-panel border border-accent-red/20 rounded-lg p-3 text-sm text-accent-red font-mono overflow-x-auto">
                        {executionResult.error}
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Play className="w-12 h-12 text-gray-500 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">Run your code to see the output here</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
