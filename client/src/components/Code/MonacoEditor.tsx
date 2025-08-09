import { useRef, useEffect } from 'react';
import * as monaco from 'monaco-editor';

interface MonacoEditorProps {
  value: string;
  language: string;
  onChange: (value: string) => void;
  theme?: string;
  options?: monaco.editor.IStandaloneEditorConstructionOptions;
}

export default function MonacoEditor({ 
  value, 
  language, 
  onChange, 
  theme = 'vs-dark',
  options = {}
}: MonacoEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const editorInstanceRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);

  useEffect(() => {
    if (editorRef.current && !editorInstanceRef.current) {
      // Configure Monaco theme
      monaco.editor.defineTheme('rocket-dark', {
        base: 'vs-dark',
        inherit: true,
        rules: [
          { token: 'comment', foreground: '6b7280' },
          { token: 'keyword', foreground: 'c084fc' },
          { token: 'string', foreground: '4ade80' },
          { token: 'number', foreground: 'fb923c' },
          { token: 'identifier', foreground: '60a5fa' },
          { token: 'type', foreground: '34d399' },
        ],
        colors: {
          'editor.background': '#0f0f23',
          'editor.foreground': '#e5e7eb',
          'editorLineNumber.foreground': '#6b7280',
          'editor.selectionBackground': '#3b82f640',
          'editor.inactiveSelectionBackground': '#3b82f620',
          'editorCursor.foreground': '#3b82f6',
          'editor.lineHighlightBackground': '#1e1e2e20',
        }
      });

      // Create editor instance
      editorInstanceRef.current = monaco.editor.create(editorRef.current, {
        value,
        language,
        theme: 'rocket-dark',
        automaticLayout: true,
        minimap: { enabled: false },
        fontSize: 14,
        lineNumbers: 'on',
        wordWrap: 'on',
        scrollBeyondLastLine: false,
        renderWhitespace: 'selection',
        folding: true,
        lightbulb: { enabled: true },
        quickSuggestions: true,
        suggestOnTriggerCharacters: true,
        tabSize: 2,
        insertSpaces: true,
        ...options
      });

      // Listen for content changes
      editorInstanceRef.current.onDidChangeModelContent(() => {
        const currentValue = editorInstanceRef.current?.getValue() || '';
        onChange(currentValue);
      });

      // Configure TypeScript compiler options
      monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
        target: monaco.languages.typescript.ScriptTarget.Latest,
        allowNonTsExtensions: true,
        moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
        module: monaco.languages.typescript.ModuleKind.CommonJS,
        noEmit: true,
        esModuleInterop: true,
        jsx: monaco.languages.typescript.JsxEmit.React,
        reactNamespace: 'React',
        allowJs: true,
        typeRoots: ['node_modules/@types']
      });

      monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
        target: monaco.languages.typescript.ScriptTarget.Latest,
        allowNonTsExtensions: true,
        moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
        module: monaco.languages.typescript.ModuleKind.CommonJS,
        noEmit: true,
        esModuleInterop: true,
        allowJs: true,
        jsx: monaco.languages.typescript.JsxEmit.React,
        reactNamespace: 'React',
        typeRoots: ['node_modules/@types']
      });

      // Add common library type definitions
      const libDefinitions = [
        // React types
        `declare module 'react' {
          export interface Component<P = {}, S = {}> {}
          export function useState<T>(initialState: T): [T, (value: T) => void];
          export function useEffect(effect: () => void | (() => void), deps?: any[]): void;
          export function useMemo<T>(factory: () => T, deps: any[]): T;
          export function useCallback<T extends (...args: any[]) => any>(callback: T, deps: any[]): T;
        }`,
        // Node.js types for server-side code
        `declare var console: {
          log(...args: any[]): void;
          error(...args: any[]): void;
          warn(...args: any[]): void;
        };`,
      ];

      libDefinitions.forEach((lib, index) => {
        monaco.languages.typescript.javascriptDefaults.addExtraLib(lib, `ts:lib-${index}.d.ts`);
        monaco.languages.typescript.typescriptDefaults.addExtraLib(lib, `ts:lib-${index}.d.ts`);
      });
    }

    return () => {
      if (editorInstanceRef.current) {
        editorInstanceRef.current.dispose();
        editorInstanceRef.current = null;
      }
    };
  }, []);

  // Update value when prop changes
  useEffect(() => {
    if (editorInstanceRef.current) {
      const currentValue = editorInstanceRef.current.getValue();
      if (currentValue !== value) {
        editorInstanceRef.current.setValue(value);
      }
    }
  }, [value]);

  // Update language when prop changes
  useEffect(() => {
    if (editorInstanceRef.current) {
      const model = editorInstanceRef.current.getModel();
      if (model) {
        monaco.editor.setModelLanguage(model, language);
      }
    }
  }, [language]);

  return (
    <div 
      ref={editorRef} 
      className="h-full w-full"
      style={{ minHeight: '400px' }}
    />
  );
}
