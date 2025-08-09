import { Button } from '@/components/ui/button';
import { useActivateProject, useDeleteProject } from '@/hooks/useProjects';
import { Project } from '@/types';
import { Folder, FolderOpen, MoreVertical, Trash } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface ProjectManagerProps {
  projects: Project[];
  activeProjectId: string | null;
  onProjectSelect: (projectId: string) => void;
}

export default function ProjectManager({ projects, activeProjectId, onProjectSelect }: ProjectManagerProps) {
  const activateProject = useActivateProject();
  const deleteProject = useDeleteProject();

  const handleProjectClick = async (project: Project) => {
    if (project.id !== activeProjectId) {
      await activateProject.mutateAsync(project.id);
      onProjectSelect(project.id);
    }
  };

  const handleDeleteProject = async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this project?')) {
      await deleteProject.mutateAsync(projectId);
    }
  };

  if (!projects.length) {
    return (
      <div className="text-center py-8">
        <Folder className="w-12 h-12 text-gray-500 mx-auto mb-3" />
        <p className="text-sm text-gray-400">No projects yet</p>
        <p className="text-xs text-gray-500 mt-1">Create your first project to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {projects.map((project) => {
        const isActive = project.id === activeProjectId;
        
        return (
          <div
            key={project.id}
            className={`group p-3 rounded-lg cursor-pointer transition-colors relative ${
              isActive
                ? 'bg-accent-blue/10 border border-accent-blue/20'
                : 'hover:bg-dark-border/50'
            }`}
            onClick={() => handleProjectClick(project)}
          >
            <div className="flex items-center space-x-2">
              {isActive ? (
                <FolderOpen className="w-4 h-4 text-accent-blue flex-shrink-0" />
              ) : (
                <Folder className="w-4 h-4 text-gray-400 flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${
                  isActive ? 'text-white' : 'text-white'
                }`}>
                  {project.name}
                </p>
                {project.description && (
                  <p className="text-xs text-gray-400 mt-1 truncate">
                    {project.description}
                  </p>
                )}
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="w-3 h-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-dark-panel border-dark-border">
                  <DropdownMenuItem
                    className="text-accent-red hover:bg-accent-red/10"
                    onClick={(e) => handleDeleteProject(project.id, e)}
                  >
                    <Trash className="w-4 h-4 mr-2" />
                    Delete Project
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            
            <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
              <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
              {isActive && (
                <span className="px-2 py-0.5 bg-accent-blue/20 text-accent-blue rounded-full text-xs">
                  Active
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
