# Overview

Rocket is an AI Full-Stack Engineer application that provides a comprehensive development environment with integrated AI assistance. The platform allows users to create and manage coding projects, interact with AI assistants through chat, and execute code in a web-based IDE. It combines project management, real-time collaboration via WebSockets, and multi-provider AI integration to streamline the development workflow from requirements gathering to deployment.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Radix UI primitives with shadcn/ui design system
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query for server state and React hooks for local state
- **Code Editor**: Monaco Editor integration for syntax highlighting and code editing
- **Routing**: Wouter for lightweight client-side routing

## Backend Architecture
- **Runtime**: Node.js with Express.js web framework
- **Language**: TypeScript with ES modules
- **Authentication**: Replit OpenID Connect (OIDC) with Passport.js
- **Session Management**: Express sessions with PostgreSQL storage
- **Real-time Communication**: WebSocket server for live updates and AI streaming
- **API Design**: RESTful endpoints with standardized error handling

## Database Design
- **Primary Database**: PostgreSQL with Drizzle ORM
- **Connection**: Neon serverless PostgreSQL with connection pooling
- **Schema**: Relational design with users, projects, files, conversations, messages, and AI configurations
- **Migrations**: Drizzle Kit for schema management and migrations

## AI Integration
- **Multi-Provider Support**: OpenAI, Anthropic Claude, Qwen, DeepSeek, Kimi (Moonshot), GLM 4.5, and custom providers
- **Flexible Model Integration**: Users can add any AI model by providing API keys and configuration
- **Default Models**: GPT-4o for OpenAI, Claude Sonnet 4 for Anthropic
- **Secure API Key Storage**: Encrypted storage of user-provided API keys with AES-256-GCM encryption
- **Custom Provider Support**: Support for custom AI providers with configurable base URLs and models
- **Per-User Configuration**: Individual AI model configurations with customizable parameters (temperature, max tokens)
- **Streaming**: Real-time response streaming via WebSockets
- **AI Settings Interface**: Comprehensive settings page for managing API keys and AI configurations

## Code Execution
- **Languages**: JavaScript, TypeScript, Python, and Bash
- **Environment**: Sandboxed execution in temporary directories
- **Security**: Process isolation with timeout limits
- **Results**: Structured output with execution time and error handling

## File Management
- **Storage**: Database-stored file content with metadata
- **Languages**: Support for multiple programming languages with syntax detection
- **Structure**: Hierarchical project organization with file trees
- **Live Preview**: Real-time code preview for web technologies

# External Dependencies

## Authentication Services
- **Replit Auth**: Primary authentication provider using OpenID Connect
- **Session Storage**: PostgreSQL-backed session management

## Database Services
- **Neon**: Serverless PostgreSQL hosting with WebSocket support
- **Connection Pooling**: @neondatabase/serverless for optimized connections

## AI Services
- **OpenAI API**: GPT models for code generation and assistance
- **Anthropic API**: Claude models for advanced reasoning tasks
- **Custom Providers**: Extensible architecture for additional AI services

## Development Tools
- **GitHub Integration**: Repository creation and deployment workflows
- **Monaco Editor**: VSCode-like editing experience in browser
- **Replit Tooling**: Development environment integration and error handling

## Third-Party Libraries
- **Radix UI**: Accessible component primitives
- **TanStack Query**: Server state management and caching
- **Drizzle ORM**: Type-safe database operations
- **WebSocket**: Real-time bidirectional communication
- **Zod**: Runtime type validation and schema parsing