import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useProjectFiles, useCreateFile, useDeleteFile } from '@/hooks/useProjects';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';
import { SUPPORTED_LANGUAGES } from '@/types';
import { File, Folder, Plus, MoreVertical, Trash, Edit } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';

const createFileSchema = z.object({
  name: z.string().min(1, 'File name is required'),
  language: z.string().min(1, 'Language is required'),
});

interface FileExplorerProps {
  projectId: string;
  onFileSelect: (fileId: string) => void;
}

export default function FileExplorer({ projectId, onFileSelect }: FileExplorerProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  
  const { toast } = useToast();
  const { data: files, isLoading } = useProjectFiles(projectId);
  const createFile = useCreateFile();
  const deleteFile = useDeleteFile();

  const form = useForm<z.infer<typeof createFileSchema>>({
    resolver: zodResolver(createFileSchema),
    defaultValues: {
      name: '',
      language: 'javascript',
    },
  });

  const handleCreateFile = async (values: z.infer<typeof createFileSchema>) => {
    try {
      const languageConfig = SUPPORTED_LANGUAGES.find(l => l.id === values.language);
      const fileName = values.name.endsWith(languageConfig?.extension || '') 
        ? values.name 
        : values.name + (languageConfig?.extension || '.txt');

      const defaultContent = getDefaultContent(values.language);

      const file = await createFile.mutateAsync({
        projectId,
        name: fileName,
        path: fileName,
        content: defaultContent,
        language: values.language,
      });

      onFileSelect(file.id);
      setSelectedFileId(file.id);
      setIsCreateDialogOpen(false);
      form.reset();

      toast({
        title: "File Created",
        description: `${fileName} has been created successfully`,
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
        description: "Failed to create file",
        variant: "destructive",
      });
    }
  };

  const handleDeleteFile = async (fileId: string, fileName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm(`Are you sure you want to delete "${fileName}"?`)) {
      return;
    }

    try {
      await deleteFile.mutateAsync({ id: fileId, projectId });
      
      if (selectedFileId === fileId) {
        setSelectedFileId(null);
      }

      toast({
        title: "File Deleted",
        description: `${fileName} has been deleted`,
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
        description: "Failed to delete file",
        variant: "destructive",
      });
    }
  };

  const handleFileClick = (fileId: string) => {
    setSelectedFileId(fileId);
    onFileSelect(fileId);
  };

  const getDefaultContent = (language: string): string => {
    const templates: Record<string, string> = {
      javascript: '// Welcome to your new JavaScript file\nconsole.log("Hello, World!");',
      typescript: '// Welcome to your new TypeScript file\nconst greeting: string = "Hello, World!";\nconsole.log(greeting);',
      jsx: 'import React from "react";\n\nexport default function Component() {\n  return (\n    <div>\n      <h1>Hello, React!</h1>\n    </div>\n  );\n}',
      tsx: 'import React from "react";\n\ninterface Props {\n  title?: string;\n}\n\nexport default function Component({ title = "Hello, React!" }: Props) {\n  return (\n    <div>\n      <h1>{title}</h1>\n    </div>\n  );\n}',
      python: '# Welcome to your new Python file\nprint("Hello, World!")',
      html: '<!DOCTYPE html>\n<html lang="en">\n<head>\n    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <title>Document</title>\n</head>\n<body>\n    <h1>Hello, World!</h1>\n</body>\n</html>',
      css: '/* Welcome to your new CSS file */\nbody {\n  font-family: system-ui, sans-serif;\n  margin: 0;\n  padding: 20px;\n}\n\nh1 {\n  color: #333;\n  text-align: center;\n}',
      json: '{\n  "name": "example",\n  "version": "1.0.0",\n  "description": "Example JSON file"\n}',
      markdown: '# Welcome to Markdown\n\nThis is your new markdown file.\n\n## Features\n\n- Easy to write\n- Easy to read\n- Great for documentation\n\n```javascript\nconsole.log("Hello, World!");\n```',
      bash: '#!/bin/bash\n\n# Welcome to your new bash script\necho "Hello, World!"',
    };

    return templates[language] || `// Welcome to your new ${language} file\n`;
  };

  const getFileIcon = (language: string) => {
    const languageConfig = SUPPORTED_LANGUAGES.find(l => l.id === language);
    return languageConfig?.icon || '📄';
  };

  const groupFilesByType = (files: any[]) => {
    const grouped = files.reduce((acc, file) => {
      const extension = file.name.split('.').pop() || 'other';
      if (!acc[extension]) acc[extension] = [];
      acc[extension].push(file);
      return acc;
    }, {});

    return grouped;
  };

  if (isLoading) {
    return (
      <div className="text-center py-4">
        <div className="w-6 h-6 border-2 border-accent-blue border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs text-gray-400">Loading files...</p>
      </div>
    );
  }

  if (!files || files.length === 0) {
    return (
      <div className="text-center py-8">
        <Folder className="w-12 h-12 text-gray-500 mx-auto mb-3" />
        <p className="text-sm text-gray-400 mb-3">No files in this project</p>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="border-dark-border">
              <Plus className="w-4 h-4 mr-2" />
              Create File
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-dark-panel border-dark-border">
            <DialogHeader>
              <DialogTitle className="text-white">Create New File</DialogTitle>
              <DialogDescription className="text-gray-400">
                Add a new file to your project
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleCreateFile)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">File Name</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          className="bg-code-bg border-dark-border text-white"
                          placeholder="e.g., component.jsx, utils.ts, styles.css"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Language</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="bg-code-bg border-dark-border text-white">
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
                      </FormControl>
                    </FormItem>
                  )}
                />
                <div className="flex gap-2 pt-4">
                  <Button 
                    type="submit" 
                    className="bg-accent-blue hover:bg-accent-blue/80"
                    disabled={createFile.isPending}
                  >
                    {createFile.isPending ? 'Creating...' : 'Create File'}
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
    );
  }

  const groupedFiles = groupFilesByType(files);

  return (
    <div className="space-y-1">
      {/* Create file button */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-gray-500 uppercase tracking-wide">Files</span>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-gray-400 hover:text-white">
              <Plus className="w-3 h-3" />
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-dark-panel border-dark-border">
            <DialogHeader>
              <DialogTitle className="text-white">Create New File</DialogTitle>
              <DialogDescription className="text-gray-400">
                Add a new file to your project
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleCreateFile)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">File Name</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          className="bg-code-bg border-dark-border text-white"
                          placeholder="e.g., component.jsx, utils.ts, styles.css"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Language</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="bg-code-bg border-dark-border text-white">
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
                      </FormControl>
                    </FormItem>
                  )}
                />
                <div className="flex gap-2 pt-4">
                  <Button 
                    type="submit" 
                    className="bg-accent-blue hover:bg-accent-blue/80"
                    disabled={createFile.isPending}
                  >
                    {createFile.isPending ? 'Creating...' : 'Create File'}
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

      {/* File list */}
      <div className="space-y-1 text-sm">
        {files.map((file) => {
          const isActive = selectedFileId === file.id;
          
          return (
            <div
              key={file.id}
              className={`group file-tree-item ${isActive ? 'active' : ''}`}
              onClick={() => handleFileClick(file.id)}
            >
              <span className="file-icon">{getFileIcon(file.language)}</span>
              <span className={`flex-1 truncate ${isActive ? 'text-accent-blue' : 'text-white'}`}>
                {file.name}
              </span>
              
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
                    onClick={(e) => handleDeleteFile(file.id, file.name, e)}
                  >
                    <Trash className="w-4 h-4 mr-2" />
                    Delete File
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        })}
      </div>
    </div>
  );
}
