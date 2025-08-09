import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { AiConfiguration, ApiKey } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Key, Bot, Trash2, Star, Settings } from "lucide-react";

// Predefined AI providers with common models
const AI_PROVIDERS = {
  openai: {
    name: "OpenAI",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"],
    baseUrl: "https://api.openai.com/v1"
  },
  anthropic: {
    name: "Anthropic",
    models: ["claude-sonnet-4-20250514", "claude-3-7-sonnet-20250219", "claude-3-5-haiku-20241022"],
    baseUrl: "https://api.anthropic.com"
  },
  qwen: {
    name: "Qwen",
    models: ["qwen-plus", "qwen-turbo", "qwen-max", "qwen2.5-72b-instruct"],
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1"
  },
  deepseek: {
    name: "DeepSeek",
    models: ["deepseek-chat", "deepseek-coder", "deepseek-reasoner"],
    baseUrl: "https://api.deepseek.com/v1"
  },
  kimi: {
    name: "Kimi (Moonshot)",
    models: ["moonshot-v1-8k", "moonshot-v1-32k", "moonshot-v1-128k"],
    baseUrl: "https://api.moonshot.cn/v1"
  },
  glm: {
    name: "GLM (Zhipu AI)",
    models: ["glm-4", "glm-4-plus", "glm-4-air", "glm-4-flash"],
    baseUrl: "https://open.bigmodel.cn/api/paas/v4"
  },
  custom: {
    name: "Custom Provider",
    models: [],
    baseUrl: ""
  }
};

const apiKeySchema = z.object({
  name: z.string().min(1, "Name is required"),
  provider: z.string().min(1, "Provider is required"),
  apiKey: z.string().min(1, "API key is required"),
});

const aiConfigSchema = z.object({
  name: z.string().min(1, "Configuration name is required"),
  provider: z.string().min(1, "Provider is required"),
  model: z.string().min(1, "Model is required"),
  apiKeyId: z.string().min(1, "API key is required"),
  baseUrl: z.string().optional(),
  maxTokens: z.number().min(1).max(32000).default(4096),
  temperature: z.string().default("0.7"),
  isDefault: z.boolean().default(false),
});

type ApiKeyForm = z.infer<typeof apiKeySchema>;
type AiConfigForm = z.infer<typeof aiConfigSchema>;

export default function AISettings() {
  const { toast } = useToast();
  const [apiKeyDialogOpen, setApiKeyDialogOpen] = useState(false);
  const [configDialogOpen, setConfigDialogOpen] = useState(false);

  // Fetch API keys and configurations
  const { data: apiKeys = [], isLoading: keysLoading } = useQuery<ApiKey[]>({
    queryKey: ["/api/ai/keys"],
  });

  const { data: configs = [], isLoading: configsLoading } = useQuery<(AiConfiguration & { apiKey: ApiKey })[]>({
    queryKey: ["/api/ai/configurations"],
  });

  // API Key form
  const apiKeyForm = useForm<ApiKeyForm>({
    resolver: zodResolver(apiKeySchema),
    defaultValues: {
      name: "",
      provider: "",
      apiKey: "",
    },
  });

  // AI Configuration form
  const configForm = useForm<AiConfigForm>({
    resolver: zodResolver(aiConfigSchema),
    defaultValues: {
      name: "",
      provider: "",
      model: "",
      apiKeyId: "",
      baseUrl: "",
      maxTokens: 4096,
      temperature: "0.7",
      isDefault: false,
    },
  });

  // Mutations
  const createApiKeyMutation = useMutation({
    mutationFn: (data: ApiKeyForm) => apiRequest("/api/ai/keys", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/keys"] });
      setApiKeyDialogOpen(false);
      apiKeyForm.reset();
      toast({ title: "API key added successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to add API key", description: error.message, variant: "destructive" });
    },
  });

  const createConfigMutation = useMutation({
    mutationFn: (data: AiConfigForm) => apiRequest("/api/ai/configurations", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/configurations"] });
      setConfigDialogOpen(false);
      configForm.reset();
      toast({ title: "AI configuration created successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to create configuration", description: error.message, variant: "destructive" });
    },
  });

  const deleteApiKeyMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/ai/keys/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/keys"] });
      queryClient.invalidateQueries({ queryKey: ["/api/ai/configurations"] });
      toast({ title: "API key deleted successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to delete API key", description: error.message, variant: "destructive" });
    },
  });

  const deleteConfigMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/ai/configurations/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/configurations"] });
      toast({ title: "Configuration deleted successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to delete configuration", description: error.message, variant: "destructive" });
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/ai/configurations/${id}/default`, "POST"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/configurations"] });
      toast({ title: "Default configuration updated" });
    },
    onError: (error) => {
      toast({ title: "Failed to update default", description: error.message, variant: "destructive" });
    },
  });

  const selectedProvider = configForm.watch("provider");
  const selectedModels = selectedProvider ? AI_PROVIDERS[selectedProvider as keyof typeof AI_PROVIDERS]?.models || [] : [];

  return (
    <div className="container max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI Model Settings</h1>
          <p className="text-muted-foreground">
            Configure AI providers and models for your development assistant
          </p>
        </div>
      </div>

      <Tabs defaultValue="configurations" className="space-y-6">
        <TabsList>
          <TabsTrigger value="configurations" className="flex items-center gap-2">
            <Bot className="h-4 w-4" />
            AI Configurations
          </TabsTrigger>
          <TabsTrigger value="api-keys" className="flex items-center gap-2">
            <Key className="h-4 w-4" />
            API Keys
          </TabsTrigger>
        </TabsList>

        <TabsContent value="configurations" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">AI Model Configurations</h2>
            <Dialog open={configDialogOpen} onOpenChange={setConfigDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add AI Model
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Add AI Model Configuration</DialogTitle>
                  <DialogDescription>
                    Configure a new AI model for your development assistant
                  </DialogDescription>
                </DialogHeader>
                <Form {...configForm}>
                  <form onSubmit={configForm.handleSubmit((data) => createConfigMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={configForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Configuration Name</FormLabel>
                          <FormControl>
                            <Input placeholder="My GPT-4 Config" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={configForm.control}
                      name="provider"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>AI Provider</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select provider" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(AI_PROVIDERS).map(([key, provider]) => (
                                <SelectItem key={key} value={key}>
                                  {provider.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={configForm.control}
                      name="model"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Model</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select model" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {selectedModels.map((model) => (
                                <SelectItem key={model} value={model}>
                                  {model}
                                </SelectItem>
                              ))}
                              {selectedProvider === "custom" && (
                                <SelectItem value="custom-model">Custom Model</SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {selectedProvider === "custom" && (
                      <>
                        <FormField
                          control={configForm.control}
                          name="model"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Custom Model Name</FormLabel>
                              <FormControl>
                                <Input placeholder="custom-model-name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={configForm.control}
                          name="baseUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>API Base URL</FormLabel>
                              <FormControl>
                                <Input placeholder="https://api.example.com/v1" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </>
                    )}

                    <FormField
                      control={configForm.control}
                      name="apiKeyId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>API Key</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select API key" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {apiKeys
                                .filter(key => !selectedProvider || key.provider === selectedProvider)
                                .map((key) => (
                                <SelectItem key={key.id} value={key.id}>
                                  {key.name} ({AI_PROVIDERS[key.provider as keyof typeof AI_PROVIDERS]?.name})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={configForm.control}
                        name="maxTokens"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Max Tokens</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="4096" 
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={configForm.control}
                        name="temperature"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Temperature</FormLabel>
                            <FormControl>
                              <Input placeholder="0.7" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={configForm.control}
                      name="isDefault"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                          <div className="space-y-0.5">
                            <FormLabel>Set as Default</FormLabel>
                            <div className="text-sm text-muted-foreground">
                              Use this configuration as the default for new chats
                            </div>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <Button type="submit" className="w-full" disabled={createConfigMutation.isPending}>
                      {createConfigMutation.isPending ? "Creating..." : "Create Configuration"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {configsLoading ? (
              <div className="text-center py-8">Loading configurations...</div>
            ) : configs.length === 0 ? (
              <Card className="text-center py-8">
                <CardContent>
                  <Bot className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No AI configurations yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Add your first AI model configuration to start using the development assistant
                  </p>
                </CardContent>
              </Card>
            ) : (
              configs.map((config) => (
                <Card key={config.id} className="relative">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {config.name}
                          {config.isDefault && (
                            <Badge variant="secondary" className="flex items-center gap-1">
                              <Star className="h-3 w-3" />
                              Default
                            </Badge>
                          )}
                        </CardTitle>
                        <CardDescription>
                          {AI_PROVIDERS[config.provider as keyof typeof AI_PROVIDERS]?.name} • {config.model}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!config.isDefault && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDefaultMutation.mutate(config.id)}
                          disabled={setDefaultMutation.isPending}
                        >
                          Set Default
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteConfigMutation.mutate(config.id)}
                        disabled={deleteConfigMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Max Tokens:</span> {config.maxTokens}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Temperature:</span> {config.temperature}
                      </div>
                      <div>
                        <span className="text-muted-foreground">API Key:</span> {config.apiKey.name}
                      </div>
                      <div>
                        <span className="text-muted-foreground">Status:</span> 
                        <Badge variant={config.isActive ? "default" : "secondary"} className="ml-1">
                          {config.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="api-keys" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">API Keys</h2>
            <Dialog open={apiKeyDialogOpen} onOpenChange={setApiKeyDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add API Key
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Add API Key</DialogTitle>
                  <DialogDescription>
                    Add an API key for an AI provider
                  </DialogDescription>
                </DialogHeader>
                <Form {...apiKeyForm}>
                  <form onSubmit={apiKeyForm.handleSubmit((data) => createApiKeyMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={apiKeyForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Key Name</FormLabel>
                          <FormControl>
                            <Input placeholder="My OpenAI Key" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={apiKeyForm.control}
                      name="provider"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Provider</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select provider" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(AI_PROVIDERS).filter(([key]) => key !== 'custom').map(([key, provider]) => (
                                <SelectItem key={key} value={key}>
                                  {provider.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={apiKeyForm.control}
                      name="apiKey"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>API Key</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="sk-..." 
                              className="min-h-20" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button type="submit" className="w-full" disabled={createApiKeyMutation.isPending}>
                      {createApiKeyMutation.isPending ? "Adding..." : "Add API Key"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {keysLoading ? (
              <div className="text-center py-8">Loading API keys...</div>
            ) : apiKeys.length === 0 ? (
              <Card className="text-center py-8">
                <CardContent>
                  <Key className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No API keys yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Add API keys for AI providers to start creating configurations
                  </p>
                </CardContent>
              </Card>
            ) : (
              apiKeys.map((key) => (
                <Card key={key.id}>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>{key.name}</CardTitle>
                      <CardDescription>
                        {AI_PROVIDERS[key.provider as keyof typeof AI_PROVIDERS]?.name}
                      </CardDescription>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteApiKeyMutation.mutate(key.id)}
                      disabled={deleteApiKeyMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm text-muted-foreground">
                      Added on {key.createdAt ? new Date(key.createdAt).toLocaleDateString() : 'Unknown'}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}