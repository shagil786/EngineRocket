import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/useAuth';
import { useProjects, useCreateProject, useActivateProject } from '@/hooks/useProjects';
import { AI_PROVIDERS } from '@/types';
import ProjectManager from '@/components/Projects/ProjectManager';
import FileExplorer from '@/components/Projects/FileExplorer';
import { Rocket, Plus, Settings, User } from 'lucide-react';
import { Link } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';

const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  description: z.string().optional(),
});

interface SidebarProps {
  activeProjectId: string | null;
  onProjectSelect: (projectId: string) => void;
  onFileSelect: (fileId: string) => void;
  onConversationSelect: (conversationId: string) => void;
}

export default function Sidebar({ 
  activeProjectId, 
  onProjectSelect, 
  onFileSelect, 
  onConversationSelect 
}: SidebarProps) {
  const { user } = useAuth();
  const { data: projects } = useProjects();
  const createProject = useCreateProject();
  const activateProject = useActivateProject();
  
  const [selectedProvider, setSelectedProvider] = useState('openai');
  const [selectedModel, setSelectedModel] = useState('gpt-4o');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const form = useForm<z.infer<typeof createProjectSchema>>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const handleCreateProject = async (values: z.infer<typeof createProjectSchema>) => {
    try {
      const project = await createProject.mutateAsync(values);
      await activateProject.mutateAsync(project.id);
      onProjectSelect(project.id);
      setIsCreateDialogOpen(false);
      form.reset();
    } catch (error) {
      console.error('Failed to create project:', error);
    }
  };

  const currentProvider = AI_PROVIDERS.find(p => p.id === selectedProvider);
  const activeProject = projects?.find(p => p.id === activeProjectId);

  return (
    <aside className="w-64 bg-dark-panel border-r border-dark-border flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-dark-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-accent-blue to-accent-green rounded-lg flex items-center justify-center">
            <Rocket className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">Rocket</h1>
            <p className="text-xs text-gray-400">AI Full-Stack Engineer</p>
          </div>
        </div>
      </div>

      {/* AI Model Selector */}
      <div className="p-4 border-b border-dark-border">
        <label className="block text-sm font-medium text-gray-300 mb-2">AI Model</label>
        <Select value={selectedProvider} onValueChange={setSelectedProvider}>
          <SelectTrigger className="w-full bg-code-bg border-dark-border text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {AI_PROVIDERS.map((provider) => (
              <SelectItem key={provider.id} value={provider.id}>
                <div className="flex items-center space-x-2">
                  <span>{provider.icon}</span>
                  <span>{provider.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        {currentProvider && (
          <Select value={selectedModel} onValueChange={setSelectedModel}>
            <SelectTrigger className="w-full bg-code-bg border-dark-border text-white mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {currentProvider.models.map((model) => (
                <SelectItem key={model} value={model}>
                  {model}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Project Management */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-300">Projects</h3>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                  <Plus className="w-4 h-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-dark-panel border-dark-border">
                <DialogHeader>
                  <DialogTitle className="text-white">Create New Project</DialogTitle>
                  <DialogDescription className="text-gray-400">
                    Start a new project with Rocket AI assistant
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleCreateProject)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-300">Project Name</FormLabel>
                          <FormControl>
                            <Input {...field} className="bg-code-bg border-dark-border text-white" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gray-300">Description (Optional)</FormLabel>
                          <FormControl>
                            <Textarea {...field} className="bg-code-bg border-dark-border text-white" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <div className="flex gap-2 pt-4">
                      <Button 
                        type="submit" 
                        className="bg-accent-blue hover:bg-accent-blue/80"
                        disabled={createProject.isPending}
                      >
                        {createProject.isPending ? 'Creating...' : 'Create Project'}
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setIsCreateDialogOpen(false)}
                        className="border-dark-border"
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
          
          <ProjectManager 
            projects={projects || []}
            activeProjectId={activeProjectId}
            onProjectSelect={onProjectSelect}
          />
        </div>

        {/* File Explorer */}
        {activeProject && (
          <div className="p-4 border-t border-dark-border">
            <h3 className="text-sm font-medium text-gray-300 mb-3">Files</h3>
            <FileExplorer 
              projectId={activeProject.id}
              onFileSelect={onFileSelect}
            />
          </div>
        )}
      </div>

      {/* User Profile */}
      <div className="p-4 border-t border-dark-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
            {user?.firstName ? (
              <span className="text-white text-sm font-medium">
                {user.firstName.charAt(0)}{user.lastName?.charAt(0) || ''}
              </span>
            ) : (
              <User className="w-4 h-4 text-white" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : user?.email || 'User'}
            </p>
            <p className="text-xs text-gray-400 truncate">Pro Plan</p>
          </div>
          <div className="flex items-center gap-1">
            <Link href="/settings/ai">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-gray-400 hover:text-white"
                title="AI Settings"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-gray-400 hover:text-white"
              onClick={() => window.location.href = '/api/logout'}
              title="Logout"
            >
              <User className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
