"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Settings,
  Save,
  Key,
  Shield,
  Brain,
  AlertTriangle,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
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

const settingsTabs = [
  { id: "general", label: "General", icon: Settings },
  { id: "ai-models", label: "AI Models", icon: Brain },
  { id: "security", label: "Security", icon: Shield },
  { id: "api", label: "API Keys", icon: Key },
];

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: "Settings saved",
      description: "Your settings have been updated successfully.",
    });
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6">
        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted/50 rounded-xl w-fit">
          {settingsTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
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
          {activeTab === "ai-models" && <AIModelsSettings />}
          {activeTab === "security" && <SecuritySettings />}
          {activeTab === "api" && <APIKeysSettings />}
        </motion.div>

        {/* Save Button */}
        <div className="flex justify-end pb-6">
          <Button
            onClick={handleSave}
            className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
}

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

function AIModelsSettings() {
  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">LLM Configuration</CardTitle>
          <CardDescription className="text-xs">
            Configure the large language model settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">LLM Provider</Label>
            <Select defaultValue="openai">
              <SelectTrigger className="h-10 bg-muted/50 border-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">OpenAI</SelectItem>
                <SelectItem value="anthropic">Anthropic</SelectItem>
                <SelectItem value="google">Google AI</SelectItem>
                <SelectItem value="ollama">Ollama (Local)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Model Name</Label>
            <Select defaultValue="gpt-4">
              <SelectTrigger className="h-10 bg-muted/50 border-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gpt-4">GPT-4</SelectItem>
                <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                <SelectItem value="claude-3">Claude 3 Opus</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Temperature</Label>
              <Input
                type="number"
                defaultValue="0.7"
                min="0"
                max="2"
                step="0.1"
                className="h-10 bg-muted/50 border-0"
              />
              <p className="text-[11px] text-muted-foreground">
                Higher = more creative (0-2)
              </p>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Max Tokens</Label>
              <Input
                type="number"
                defaultValue="4096"
                min="256"
                max="128000"
                step="256"
                className="h-10 bg-muted/50 border-0"
              />
              <p className="text-[11px] text-muted-foreground">
                Maximum response length
              </p>
            </div>
          </div>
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
