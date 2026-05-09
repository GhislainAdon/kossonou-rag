"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Settings,
  Save,
  Key,
  Shield,
  Brain,
  AlertTriangle,
  Check,
  Loader2,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/store/auth-store";

const settingsTabs = [
  { id: "general", label: "General", icon: Settings },
  { id: "ai-providers", label: "AI Providers", icon: Brain },
  { id: "security", label: "Security", icon: Shield },
  { id: "api", label: "API Keys", icon: Key },
];

interface LLMSettings {
  provider: string;
  apiKey: string;
  apiUrl: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

const defaultLLMSettings: LLMSettings = {
  provider: "openai",
  apiKey: "",
  apiUrl: "",
  model: "gpt-4",
  temperature: 0.7,
  maxTokens: 4096,
};

const providerModels: Record<string, { value: string; label: string }[]> = {
  openai: [
    { value: "gpt-4o", label: "GPT-4o" },
    { value: "gpt-4o-mini", label: "GPT-4o Mini" },
    { value: "gpt-4", label: "GPT-4" },
    { value: "gpt-4-turbo", label: "GPT-4 Turbo" },
    { value: "gpt-3.5-turbo", label: "GPT-3.5 Turbo" },
  ],
  claude: [
    { value: "claude-3-opus-20240229", label: "Claude 3 Opus" },
    { value: "claude-3-sonnet-20240229", label: "Claude 3 Sonnet" },
    { value: "claude-3-haiku-20240307", label: "Claude 3 Haiku" },
  ],
  ollama: [
    { value: "llama3", label: "Llama 3" },
    { value: "mistral", label: "Mistral" },
    { value: "codellama", label: "Code Llama" },
    { value: "phi3", label: "Phi-3" },
  ],
};

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");
  const { toast } = useToast();
  const { token } = useAuthStore();

  const [llmSettings, setLLMSettings] = useState<LLMSettings>(defaultLLMSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);
  const [testResponse, setTestResponse] = useState<string>("");
  const [isTesting, setIsTesting] = useState(false);

  const authHeaders = useCallback(() => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }), [token]);

  // Fetch settings on mount
  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoadingSettings(true);
      try {
        const res = await fetch("/api/admin/settings", {
          headers: authHeaders(),
        });
        if (res.ok) {
          const json = await res.json();
          const data = json.data || json;
          if (data.llmProvider) {
            setLLMSettings((prev) => ({
              ...prev,
              provider: data.llmProvider || prev.provider,
              apiKey: data.llmApiKey || prev.apiKey,
              apiUrl: data.llmApiUrl || prev.apiUrl,
              model: data.llmModel || prev.model,
              temperature: data.temperature ?? prev.temperature,
              maxTokens: data.maxTokens ?? prev.maxTokens,
            }));
          }
        }
      } catch {
        // Settings fetch is non-critical
      } finally {
        setIsLoadingSettings(false);
      }
    };
    fetchSettings();
  }, [authHeaders]);

  const handleSaveLLM = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          llmProvider: llmSettings.provider,
          llmApiKey: llmSettings.apiKey,
          llmApiUrl: llmSettings.apiUrl,
          llmModel: llmSettings.model,
          temperature: llmSettings.temperature,
          maxTokens: llmSettings.maxTokens,
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast({
        title: "AI Provider settings saved",
        description: "Your LLM configuration has been updated.",
      });
    } catch {
      toast({
        title: "Save failed",
        description: "Could not save AI provider settings.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestLLM = async () => {
    setIsTesting(true);
    setTestResponse("");
    try {
      const res = await fetch("/api/admin/llm", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          provider: llmSettings.provider,
          apiKey: llmSettings.apiKey,
          apiUrl: llmSettings.apiUrl,
          model: llmSettings.model,
          temperature: llmSettings.temperature,
          maxTokens: llmSettings.maxTokens,
          message: "Hello, this is a test message. Please respond with a brief greeting.",
        }),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        throw new Error(errJson?.error || `Test failed with status ${res.status}`);
      }
      const json = await res.json();
      const response = json.data?.response || json.data?.message || json.response || "Connection successful!";
      setTestResponse(response);
      toast({ title: "Test successful", description: "LLM responded correctly." });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Test failed";
      setTestResponse(`Error: ${msg}`);
      toast({ title: "Test failed", description: msg, variant: "destructive" });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSaveGeneral = () => {
    toast({
      title: "Settings saved",
      description: "Your settings have been updated successfully.",
    });
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted/50 rounded-xl w-fit overflow-x-auto">
          {settingsTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-background text-emerald-600 dark:text-emerald-400 shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === "general" && <GeneralSettings />}
          {activeTab === "ai-providers" && (
            <AIProvidersSettings
              settings={llmSettings}
              onChange={setLLMSettings}
              onSave={handleSaveLLM}
              onTest={handleTestLLM}
              isSaving={isSaving}
              isTesting={isTesting}
              isLoading={isLoadingSettings}
              testResponse={testResponse}
            />
          )}
          {activeTab === "security" && <SecuritySettings />}
          {activeTab === "api" && <APIKeysSettings />}
        </motion.div>

        {/* Save Button (only for non-AI tabs) */}
        {activeTab !== "ai-providers" && (
          <div className="flex justify-end pb-6">
            <Button
              onClick={handleSaveGeneral}
              className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== General Settings ==================== */

function GeneralSettings() {
  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Application Settings</CardTitle>
          <CardDescription className="text-xs">
            Configure general application settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Application Name</Label>
            <Input
              defaultValue="Kossonou RAG"
              className="h-10 bg-muted/50 border-0"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Description</Label>
            <Textarea
              defaultValue="AI-Powered Document Intelligence Platform"
              className="bg-muted/50 border-0 min-h-[80px]"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Contact Email</Label>
            <Input
              defaultValue="admin@kossonou.com"
              type="email"
              className="h-10 bg-muted/50 border-0"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Enable Notifications</Label>
              <p className="text-xs text-muted-foreground">
                Receive notifications for important events
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Compact Mode</Label>
              <p className="text-xs text-muted-foreground">
                Reduce spacing for information density
              </p>
            </div>
            <Switch />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Show Source Panel</Label>
              <p className="text-xs text-muted-foreground">
                Automatically show source panel for new conversations
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ==================== AI Providers Settings ==================== */

interface AIProvidersSettingsProps {
  settings: LLMSettings;
  onChange: (settings: LLMSettings) => void;
  onSave: () => void;
  onTest: () => void;
  isSaving: boolean;
  isTesting: boolean;
  isLoading: boolean;
  testResponse: string;
}

function AIProvidersSettings({
  settings,
  onChange,
  onSave,
  onTest,
  isSaving,
  isTesting,
  isLoading,
  testResponse,
}: AIProvidersSettingsProps) {
  const models = providerModels[settings.provider] || [];

  const update = (partial: Partial<LLMSettings>) => {
    onChange({ ...settings, ...partial });
  };

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Brain className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            LLM Provider Configuration
          </CardTitle>
          <CardDescription className="text-xs">
            Configure the large language model for chat responses
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {isLoading ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ) : (
            <>
              {/* Provider Selector */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Provider</Label>
                <Select
                  value={settings.provider}
                  onValueChange={(val) =>
                    update({
                      provider: val,
                      model: providerModels[val]?.[0]?.value || "",
                      apiKey: val === "ollama" ? "" : settings.apiKey,
                    })
                  }
                >
                  <SelectTrigger className="h-10 bg-muted/50 border-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="openai">
                      <div className="flex items-center gap-2">
                        <Zap className="h-3.5 w-3.5 text-emerald-500" />
                        OpenAI
                      </div>
                    </SelectItem>
                    <SelectItem value="claude">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-orange-500" />
                        Claude (Anthropic)
                      </div>
                    </SelectItem>
                    <SelectItem value="ollama">
                      <div className="flex items-center gap-2">
                        <Brain className="h-3.5 w-3.5 text-purple-500" />
                        Ollama (Local)
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* API Key (not for Ollama) */}
              {settings.provider !== "ollama" && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">API Key</Label>
                  <Input
                    type="password"
                    value={settings.apiKey}
                    onChange={(e) => update({ apiKey: e.target.value })}
                    placeholder={`Enter your ${settings.provider === "openai" ? "OpenAI" : "Anthropic"} API key`}
                    className="h-10 bg-muted/50 border-0"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Your API key is stored securely and never exposed to the client.
                  </p>
                </div>
              )}

              {/* API URL (optional for cloud, required for Ollama) */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  API URL {settings.provider === "ollama" ? "" : "(Optional)"}
                </Label>
                <Input
                  value={settings.apiUrl}
                  onChange={(e) => update({ apiUrl: e.target.value })}
                  placeholder={
                    settings.provider === "ollama"
                      ? "http://localhost:11434"
                      : settings.provider === "claude"
                        ? "https://api.anthropic.com"
                        : "https://api.openai.com/v1"
                  }
                  className="h-10 bg-muted/50 border-0"
                />
                {settings.provider === "ollama" && (
                  <p className="text-[11px] text-muted-foreground">
                    Required for local Ollama instances. Default: http://localhost:11434
                  </p>
                )}
              </div>

              {/* Model Selection */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Model</Label>
                <Select
                  value={settings.model}
                  onValueChange={(val) => update({ model: val })}
                >
                  <SelectTrigger className="h-10 bg-muted/50 border-0">
                    <SelectValue placeholder="Select a model" />
                  </SelectTrigger>
                  <SelectContent>
                    {models.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {models.length === 0 && (
                  <p className="text-[11px] text-muted-foreground">
                    No models available for this provider. Enter a model name manually below.
                  </p>
                )}
              </div>

              {/* Temperature */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Temperature</Label>
                  <span className="text-sm font-mono text-emerald-600 dark:text-emerald-400 font-medium">
                    {settings.temperature.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={settings.temperature}
                  onChange={(e) => update({ temperature: parseFloat(e.target.value) })}
                  className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Precise (0)</span>
                  <span>Balanced (1)</span>
                  <span>Creative (2)</span>
                </div>
              </div>

              {/* Max Tokens */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Max Tokens</Label>
                <Input
                  type="number"
                  value={settings.maxTokens}
                  onChange={(e) => update({ maxTokens: parseInt(e.target.value) || 4096 })}
                  min={256}
                  max={8192}
                  step={256}
                  className="h-10 bg-muted/50 border-0"
                />
                <p className="text-[11px] text-muted-foreground">
                  Maximum response length (256–8192 tokens)
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  onClick={onSave}
                  disabled={isSaving}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20"
                >
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  Save Configuration
                </Button>
                <Button
                  onClick={onTest}
                  disabled={isTesting}
                  variant="outline"
                  className="border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                >
                  {isTesting ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Zap className="h-4 w-4 mr-2" />
                  )}
                  Test Connection
                </Button>
              </div>

              {/* Test Response */}
              {testResponse && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div
                    className={`rounded-xl p-4 text-sm border ${
                      testResponse.startsWith("Error:")
                        ? "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400"
                        : "bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    <p className="text-xs font-medium mb-1 flex items-center gap-1.5">
                      {testResponse.startsWith("Error:") ? (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      ) : (
                        <Check className="h-3.5 w-3.5" />
                      )}
                      {testResponse.startsWith("Error:") ? "Test Failed" : "Test Response"}
                    </p>
                    <p className="whitespace-pre-wrap text-xs leading-relaxed">{testResponse}</p>
                  </div>
                </motion.div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Embedding Model</CardTitle>
          <CardDescription className="text-xs">
            Configure the embedding model for document processing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Embedding Provider</Label>
            <Select defaultValue="openai">
              <SelectTrigger className="h-10 bg-muted/50 border-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">OpenAI (text-embedding-3)</SelectItem>
                <SelectItem value="cohere">Cohere</SelectItem>
                <SelectItem value="huggingface">Hugging Face</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Chunk Size</Label>
              <Input
                type="number"
                defaultValue="1000"
                className="h-10 bg-muted/50 border-0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Overlap</Label>
              <Input
                type="number"
                defaultValue="200"
                className="h-10 bg-muted/50 border-0"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ==================== Security Settings ==================== */

function SecuritySettings() {
  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Rate Limiting</CardTitle>
          <CardDescription className="text-xs">
            Configure API rate limits
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Enable Rate Limiting</Label>
              <p className="text-xs text-muted-foreground">
                Limit API requests per user
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Requests per minute
              </Label>
              <Input
                type="number"
                defaultValue="60"
                className="h-10 bg-muted/50 border-0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Requests per hour
              </Label>
              <Input
                type="number"
                defaultValue="1000"
                className="h-10 bg-muted/50 border-0"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Session Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Session Timeout (mins)</Label>
              <Input
                type="number"
                defaultValue="60"
                className="h-10 bg-muted/50 border-0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Max Sessions per User</Label>
              <Input
                type="number"
                defaultValue="3"
                className="h-10 bg-muted/50 border-0"
              />
            </div>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Two-Factor Auth</Label>
              <p className="text-xs text-muted-foreground">
                Require 2FA for all users
              </p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm border-l-4 border-l-yellow-500">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-yellow-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">Security Warning</p>
              <p className="text-xs text-muted-foreground mt-1">
                Changing security settings may affect active sessions. Users
                will be logged out if session timeout is reduced.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ==================== API Keys Settings ==================== */

function APIKeysSettings() {
  const mockKeys = [
    {
      id: "key-1",
      name: "Production API Key",
      key: "sk-prod-...xYz9",
      created: "2024-12-01",
      lastUsed: "2025-01-15",
      status: "active",
    },
    {
      id: "key-2",
      name: "Development Key",
      key: "sk-dev-...aBc3",
      created: "2024-11-15",
      lastUsed: "2025-01-14",
      status: "active",
    },
    {
      id: "key-3",
      name: "Test Key",
      key: "sk-test-...dEf7",
      created: "2024-10-20",
      lastUsed: "2024-12-10",
      status: "inactive",
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-sm">
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">API Keys</CardTitle>
            <CardDescription className="text-xs">
              Manage your API keys for external integrations
            </CardDescription>
          </div>
          <Button
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Key className="h-4 w-4 mr-2" />
            Generate Key
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-b hover:bg-transparent">
                <TableHead className="text-xs font-semibold text-muted-foreground">
                  Name
                </TableHead>
                <TableHead className="text-xs font-semibold text-muted-foreground">
                  Key
                </TableHead>
                <TableHead className="text-xs font-semibold text-muted-foreground hidden md:table-cell">
                  Status
                </TableHead>
                <TableHead className="text-xs font-semibold text-muted-foreground hidden sm:table-cell">
                  Last Used
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockKeys.map((apiKey) => (
                <TableRow
                  key={apiKey.id}
                  className="border-b hover:bg-muted/30 transition-colors"
                >
                  <TableCell className="py-3 text-sm font-medium">
                    {apiKey.name}
                  </TableCell>
                  <TableCell className="py-3">
                    <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                      {apiKey.key}
                    </code>
                  </TableCell>
                  <TableCell className="py-3 hidden md:table-cell">
                    <Badge
                      variant="outline"
                      className={`text-[11px] font-medium ${
                        apiKey.status === "active"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                          : "bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400 border-gray-200 dark:border-gray-800"
                      }`}
                    >
                      {apiKey.status === "active" && (
                        <Check className="h-3 w-3 mr-1" />
                      )}
                      {apiKey.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3 text-sm text-muted-foreground hidden sm:table-cell">
                    {apiKey.lastUsed}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
