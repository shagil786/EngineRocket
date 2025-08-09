import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Rocket, Code, Zap, Github, Brain, Sparkles } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-dark-bg text-white">
      {/* Hero Section */}
      <div className="container mx-auto px-6 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <div className="flex items-center justify-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-accent-blue to-accent-green rounded-2xl flex items-center justify-center mr-4">
              <Rocket className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-accent-blue to-accent-green bg-clip-text text-transparent">
                Rocket
              </h1>
              <p className="text-xl text-gray-400 mt-2">AI Full-Stack Engineer</p>
            </div>
          </div>

          <p className="text-xl text-gray-300 mb-8 leading-relaxed">
            A pragmatic, product-minded full-stack engineer with 10+ years of experience.
            From requirements to deployment, Rocket handles your entire development workflow.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button 
              size="lg" 
              className="bg-accent-blue hover:bg-accent-blue/80 text-white px-8 py-3"
              onClick={() => window.location.href = '/api/login'}
            >
              Get Started
              <Rocket className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="border-dark-border text-white hover:bg-dark-border px-8 py-3"
            >
              View Demo
              <Sparkles className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card className="bg-dark-panel border-dark-border">
            <CardHeader>
              <div className="w-12 h-12 bg-accent-blue/20 rounded-lg flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-accent-blue" />
              </div>
              <CardTitle className="text-white">Multi-Provider AI</CardTitle>
              <CardDescription className="text-gray-400">
                Choose from OpenAI, Anthropic, Qwen, DeepSeek, Kimi, and GLM models
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-dark-panel border-dark-border">
            <CardHeader>
              <div className="w-12 h-12 bg-accent-green/20 rounded-lg flex items-center justify-center mb-4">
                <Code className="w-6 h-6 text-accent-green" />
              </div>
              <CardTitle className="text-white">Real-time Code Execution</CardTitle>
              <CardDescription className="text-gray-400">
                Execute and test your code instantly with live preview capabilities
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-dark-panel border-dark-border">
            <CardHeader>
              <div className="w-12 h-12 bg-accent-amber/20 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-accent-amber" />
              </div>
              <CardTitle className="text-white">Lightning Fast</CardTitle>
              <CardDescription className="text-gray-400">
                Hot reload, real-time collaboration, and instant deployment previews
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-dark-panel border-dark-border">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
                <Github className="w-6 h-6 text-purple-400" />
              </div>
              <CardTitle className="text-white">GitHub Integration</CardTitle>
              <CardDescription className="text-gray-400">
                Deploy directly to GitHub with automated CI/CD workflows
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-dark-panel border-dark-border">
            <CardHeader>
              <div className="w-12 h-12 bg-accent-green/20 rounded-lg flex items-center justify-center mb-4">
                <Rocket className="w-6 h-6 text-accent-green" />
              </div>
              <CardTitle className="text-white">End-to-End Workflow</CardTitle>
              <CardDescription className="text-gray-400">
                From idea to production: requirements → code → tests → deploy
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-dark-panel border-dark-border">
            <CardHeader>
              <div className="w-12 h-12 bg-accent-blue/20 rounded-lg flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-accent-blue" />
              </div>
              <CardTitle className="text-white">Best Practices</CardTitle>
              <CardDescription className="text-gray-400">
                Clean code, proper tests, documentation, and production-ready output
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Tech Stack */}
        <div className="mt-24 text-center">
          <h2 className="text-3xl font-bold text-white mb-8">Powered by Modern Tech Stack</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 max-w-4xl mx-auto">
            {[
              'React', 'TypeScript', 'Node.js', 'PostgreSQL', 
              'Docker', 'GitHub Actions', 'Vercel', 'Tailwind CSS'
            ].map((tech) => (
              <div key={tech} className="text-center">
                <div className="w-16 h-16 bg-dark-panel border border-dark-border rounded-lg flex items-center justify-center mx-auto mb-2">
                  <span className="text-2xl">⚡</span>
                </div>
                <p className="text-sm text-gray-400">{tech}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-24 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Ship?</h2>
          <p className="text-xl text-gray-400 mb-8">
            Join thousands of developers building with Rocket AI
          </p>
          <Button 
            size="lg" 
            className="bg-gradient-to-r from-accent-blue to-accent-green hover:opacity-90 text-white px-12 py-4 text-lg"
            onClick={() => window.location.href = '/api/login'}
          >
            Start Building Now
            <Rocket className="ml-2 w-6 h-6" />
          </Button>
        </div>
      </div>
    </div>
  );
}
