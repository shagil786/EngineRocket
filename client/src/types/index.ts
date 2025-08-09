export interface AIProvider {
  id: string;
  name: string;
  models: string[];
  icon?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  aiProvider?: string;
  aiModel?: string;
  tokens?: number;
}

export interface ProjectFile {
  id: string;
  name: string;
  path: string;
  content: string;
  language: string;
  isActive?: boolean;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  files: ProjectFile[];
  conversations: Conversation[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Conversation {
  id: string;
  title?: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ExecutionResult {
  output: string;
  error?: string;
  exitCode: number;
  executionTime: number;
}

export interface WebSocketMessage {
  type: 'chat_message' | 'code_update' | 'message_created' | 'ai_response' | 'code_updated' | 'error';
  data: any;
}

export const AI_PROVIDERS: AIProvider[] = [
  {
    id: 'openai',
    name: 'GPT-4 (OpenAI)',
    models: ['gpt-4o', 'gpt-4', 'gpt-3.5-turbo'],
    icon: '🤖'
  },
  {
    id: 'anthropic',
    name: 'Claude (Anthropic)',
    models: ['claude-sonnet-4-20250514', 'claude-3-7-sonnet-20250219', 'claude-3-5-sonnet-20241022'],
    icon: '🧠'
  },
  {
    id: 'qwen',
    name: 'Qwen-2.5',
    models: ['qwen-2.5-72b', 'qwen-2.5-32b'],
    icon: '🔮'
  },
  {
    id: 'deepseek',
    name: 'DeepSeek-V2',
    models: ['deepseek-v2', 'deepseek-coder'],
    icon: '🌊'
  },
  {
    id: 'kimi',
    name: 'Kimi',
    models: ['kimi-chat'],
    icon: '✨'
  },
  {
    id: 'glm',
    name: 'GLM-4.5',
    models: ['glm-4.5', 'glm-4'],
    icon: '🚀'
  }
];

export const SUPPORTED_LANGUAGES = [
  { id: 'javascript', name: 'JavaScript', extension: '.js', icon: '📄' },
  { id: 'typescript', name: 'TypeScript', extension: '.ts', icon: '📘' },
  { id: 'jsx', name: 'React JSX', extension: '.jsx', icon: '⚛️' },
  { id: 'tsx', name: 'React TSX', extension: '.tsx', icon: '⚛️' },
  { id: 'python', name: 'Python', extension: '.py', icon: '🐍' },
  { id: 'html', name: 'HTML', extension: '.html', icon: '🌐' },
  { id: 'css', name: 'CSS', extension: '.css', icon: '🎨' },
  { id: 'json', name: 'JSON', extension: '.json', icon: '📋' },
  { id: 'markdown', name: 'Markdown', extension: '.md', icon: '📝' },
  { id: 'bash', name: 'Bash', extension: '.sh', icon: '💻' }
];
