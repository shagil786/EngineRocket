import { Octokit } from "@octokit/rest";
import { storage } from "../storage";

interface DeploymentResult {
  repositoryUrl: string;
  deploymentUrl?: string;
  success: boolean;
  error?: string;
}

class GitHubService {
  private octokit: Octokit;

  constructor() {
    this.octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN || process.env.GITHUB_TOKEN_ENV_VAR || "",
    });
  }

  async deployProject(projectId: string, repositoryName: string, userId: string): Promise<DeploymentResult> {
    try {
      // Get project and files
      const project = await storage.getProject(projectId, userId);
      if (!project) {
        throw new Error("Project not found");
      }

      const files = await storage.getFiles(projectId);
      
      // Create repository
      const repo = await this.createRepository(repositoryName, project.description || "");
      
      // Create files in repository
      for (const file of files) {
        await this.createFile(repositoryName, file.path, file.content || "", `Add ${file.name}`);
      }

      // Create README
      const readmeContent = this.generateReadme(project.name, project.description || "");
      await this.createFile(repositoryName, "README.md", readmeContent, "Add README");

      // Create package.json if it doesn't exist
      const hasPackageJson = files.some(f => f.name === 'package.json');
      if (!hasPackageJson) {
        const packageJsonContent = this.generatePackageJson(project.name);
        await this.createFile(repositoryName, "package.json", packageJsonContent, "Add package.json");
      }

      // Create GitHub Actions workflow for deployment
      const workflowContent = this.generateGitHubActionsWorkflow();
      await this.createFile(repositoryName, ".github/workflows/deploy.yml", workflowContent, "Add deployment workflow");

      return {
        repositoryUrl: repo.data.html_url,
        deploymentUrl: `https://${repo.data.owner.login}.github.io/${repositoryName}`,
        success: true,
      };

    } catch (error: any) {
      console.error("GitHub deployment error:", error);
      return {
        repositoryUrl: "",
        success: false,
        error: error.message,
      };
    }
  }

  private async createRepository(name: string, description: string) {
    return await this.octokit.repos.createForAuthenticatedUser({
      name,
      description,
      auto_init: false,
      private: false,
    });
  }

  private async createFile(repositoryName: string, path: string, content: string, message: string) {
    const user = await this.octokit.users.getAuthenticated();
    const owner = user.data.login;

    try {
      await this.octokit.repos.createOrUpdateFileContents({
        owner,
        repo: repositoryName,
        path,
        message,
        content: Buffer.from(content).toString('base64'),
      });
    } catch (error: any) {
      if (error.status === 422) {
        // File already exists, update it
        const existingFile = await this.octokit.repos.getContent({
          owner,
          repo: repositoryName,
          path,
        });

        if ('sha' in existingFile.data) {
          await this.octokit.repos.createOrUpdateFileContents({
            owner,
            repo: repositoryName,
            path,
            message: `Update ${path}`,
            content: Buffer.from(content).toString('base64'),
            sha: existingFile.data.sha,
          });
        }
      } else {
        throw error;
      }
    }
  }

  private generateReadme(projectName: string, description: string): string {
    return `# ${projectName}

${description}

## Getting Started

This project was created with Rocket AI development assistant.

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

\`\`\`bash
npm install
\`\`\`

### Development

\`\`\`bash
npm run dev
\`\`\`

### Build

\`\`\`bash
npm run build
\`\`\`

### Deploy

This project includes GitHub Actions for automatic deployment to GitHub Pages.

## Built with Rocket 🚀

This project was generated using [Rocket](https://replit.com/@your-username/rocket), an AI-powered full-stack development assistant.
`;
  }

  private generatePackageJson(projectName: string): string {
    const packageJson = {
      name: projectName.toLowerCase().replace(/\s+/g, '-'),
      version: "1.0.0",
      description: `${projectName} - Built with Rocket AI`,
      main: "index.js",
      scripts: {
        dev: "vite",
        build: "vite build",
        preview: "vite preview",
        test: "jest"
      },
      dependencies: {
        react: "^18.2.0",
        "react-dom": "^18.2.0"
      },
      devDependencies: {
        "@types/react": "^18.2.0",
        "@types/react-dom": "^18.2.0",
        "@vitejs/plugin-react": "^4.0.0",
        typescript: "^5.0.0",
        vite: "^4.4.0"
      },
      keywords: ["react", "typescript", "vite", "rocket-ai"],
      author: "Rocket AI Assistant",
      license: "MIT"
    };

    return JSON.stringify(packageJson, null, 2);
  }

  private generateGitHubActionsWorkflow(): string {
    return `name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout 🛎️
      uses: actions/checkout@v3

    - name: Setup Node.js ⚙️
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'

    - name: Install dependencies 📦
      run: npm ci

    - name: Build 🔧
      run: npm run build

    - name: Deploy 🚀
      uses: peaceiris/actions-gh-pages@v3
      if: github.ref == 'refs/heads/main'
      with:
        github_token: \${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
`;
  }

  async createGist(files: { filename: string; content: string }[], description: string) {
    try {
      const filesObj: Record<string, { content: string }> = {};
      files.forEach(file => {
        filesObj[file.filename] = { content: file.content };
      });

      const response = await this.octokit.gists.create({
        description,
        public: true,
        files: filesObj,
      });

      return {
        success: true,
        url: response.data.html_url,
        id: response.data.id,
      };
    } catch (error: any) {
      console.error("Gist creation error:", error);
      return {
        success: false,
        error: error.message,
      };
    }
  }
}

export const githubService = new GitHubService();
