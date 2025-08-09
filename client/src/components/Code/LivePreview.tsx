import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, RefreshCw, ExternalLink, AlertTriangle } from 'lucide-react';

interface LivePreviewProps {
  code: string;
  language: string;
  isMaximized?: boolean;
}

export default function LivePreview({ code, language, isMaximized = false }: LivePreviewProps) {
  const [previewContent, setPreviewContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hotReloadEnabled, setHotReloadEnabled] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const generatePreview = () => {
    setIsLoading(true);
    setError(null);

    try {
      let preview = '';

      switch (language) {
        case 'html':
          preview = generateHTMLPreview(code);
          break;
        case 'javascript':
        case 'jsx':
          preview = generateJSXPreview(code);
          break;
        case 'typescript':
        case 'tsx':
          preview = generateTSXPreview(code);
          break;
        case 'css':
          preview = generateCSSPreview(code);
          break;
        case 'markdown':
          preview = generateMarkdownPreview(code);
          break;
        default:
          preview = generateCodePreview(code, language);
      }

      setPreviewContent(preview);
      setIsLoading(false);
    } catch (err: any) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  // Auto-refresh preview with debouncing
  useEffect(() => {
    if (hotReloadEnabled && code) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      timeoutRef.current = setTimeout(() => {
        generatePreview();
      }, 1000); // 1 second debounce
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [code, language, hotReloadEnabled]);

  // Initial preview generation
  useEffect(() => {
    generatePreview();
  }, []);

  const generateHTMLPreview = (htmlCode: string): string => {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Preview</title>
        <style>
          body { 
            font-family: system-ui, -apple-system, sans-serif; 
            margin: 0; 
            padding: 20px;
            background: #fff;
            color: #333;
          }
        </style>
      </head>
      <body>
        ${htmlCode}
      </body>
      </html>
    `;
  };

  const generateJSXPreview = (jsCode: string): string => {
    // Simple JSX-like preview (would need proper transpilation in production)
    const htmlContent = jsCode
      .replace(/className=/g, 'class=')
      .replace(/\/>/g, '>')
      .replace(/<(\w+)([^>]*?)\/>/g, '<$1$2></$1>');

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>React Preview</title>
        <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
        <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
        <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
        <style>
          body { 
            font-family: system-ui, -apple-system, sans-serif; 
            margin: 0; 
            padding: 20px;
            background: #fff;
            color: #333;
          }
        </style>
      </head>
      <body>
        <div id="root"></div>
        <script type="text/babel">
          ${jsCode}
        </script>
      </body>
      </html>
    `;
  };

  const generateTSXPreview = (tsCode: string): string => {
    // TypeScript preview (simplified)
    return generateJSXPreview(tsCode);
  };

  const generateCSSPreview = (cssCode: string): string => {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>CSS Preview</title>
        <style>
          ${cssCode}
          
          /* Demo content styles */
          .preview-demo {
            padding: 20px;
            font-family: system-ui, -apple-system, sans-serif;
          }
          .demo-section {
            margin: 20px 0;
            padding: 20px;
            border: 1px solid #ddd;
            border-radius: 8px;
          }
        </style>
      </head>
      <body>
        <div class="preview-demo">
          <h1>CSS Preview</h1>
          <div class="demo-section">
            <h2>Heading 2</h2>
            <p>This is a paragraph to demonstrate your CSS styles.</p>
            <button>Button</button>
          </div>
          <div class="demo-section">
            <ul>
              <li>List item 1</li>
              <li>List item 2</li>
              <li>List item 3</li>
            </ul>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const generateMarkdownPreview = (mdCode: string): string => {
    // Simple markdown parsing (would use a proper markdown parser in production)
    let htmlContent = mdCode
      .replace(/^# (.*)/gm, '<h1>$1</h1>')
      .replace(/^## (.*)/gm, '<h2>$1</h2>')
      .replace(/^### (.*)/gm, '<h3>$1</h3>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/^(?!<[h|p|u|o|c])/gm, '<p>')
      .replace(/$/gm, '</p>');

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Markdown Preview</title>
        <style>
          body { 
            font-family: system-ui, -apple-system, sans-serif; 
            margin: 0; 
            padding: 20px;
            max-width: 800px;
            line-height: 1.6;
            background: #fff;
            color: #333;
          }
          h1, h2, h3 { color: #2563eb; }
          code { 
            background: #f3f4f6; 
            padding: 2px 4px; 
            border-radius: 4px;
            font-family: monospace;
          }
        </style>
      </head>
      <body>
        ${htmlContent}
      </body>
      </html>
    `;
  };

  const generateCodePreview = (code: string, lang: string): string => {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Code Preview</title>
        <style>
          body { 
            font-family: 'JetBrains Mono', monospace; 
            margin: 0; 
            padding: 20px;
            background: #0f0f23;
            color: #e5e7eb;
          }
          pre {
            background: #1e1e2e;
            padding: 16px;
            border-radius: 8px;
            overflow: auto;
            border: 1px solid #374151;
          }
          .header {
            color: #9ca3af;
            font-size: 14px;
            margin-bottom: 10px;
          }
        </style>
      </head>
      <body>
        <div class="header">${lang.toUpperCase()} Code</div>
        <pre><code>${code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>
      </body>
      </html>
    `;
  };

  const handleRefresh = () => {
    generatePreview();
  };

  const openInNewWindow = () => {
    const newWindow = window.open('', '_blank');
    if (newWindow && previewContent) {
      newWindow.document.write(previewContent);
      newWindow.document.close();
    }
  };

  if (isLoading) {
    return (
      <div className="h-full bg-code-bg flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-accent-blue animate-spin mx-auto mb-3" />
          <p className="text-gray-400">Generating preview...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full bg-code-bg p-4">
        <Alert className="bg-accent-red/10 border-accent-red/20">
          <AlertTriangle className="w-4 h-4 text-accent-red" />
          <AlertDescription className="text-accent-red">
            Preview Error: {error}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="h-full bg-code-bg flex flex-col">
      {/* Preview Controls */}
      <div className="bg-code-bg px-4 py-2 border-b border-dark-border">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-300">Live Preview</span>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${hotReloadEnabled ? 'bg-accent-green animate-pulse' : 'bg-gray-500'}`} />
              <span className="text-xs text-gray-400">
                {hotReloadEnabled ? 'Hot reload enabled' : 'Hot reload disabled'}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setHotReloadEnabled(!hotReloadEnabled)}
              className="text-gray-400 hover:text-white h-6 px-2"
            >
              <RefreshCw className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              className="text-gray-400 hover:text-white h-6 px-2"
            >
              Refresh
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={openInNewWindow}
              className="text-gray-400 hover:text-white h-6 px-2"
            >
              <ExternalLink className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>

      {/* Preview Content */}
      <div className="flex-1 bg-white">
        <iframe
          ref={iframeRef}
          srcDoc={previewContent}
          className="live-preview-frame"
          title="Live Preview"
          sandbox="allow-scripts allow-same-origin"
        />
      </div>
    </div>
  );
}
