"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Paperclip,
  Square,
  FileText,
  X,
  PanelRightOpen,
  PanelRightClose,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useChatStore } from "@/store/chat-store";
import { useAppStore } from "@/store/app-store";
import { MessageList } from "./message-list";
import { WelcomeScreen } from "./welcome-screen";
import { SourcePanel } from "./source-panel";
import type { Source } from "@/types";

export function ChatView() {
  const [input, setInput] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<
    { name: string; size: number }[]
  >([]);
  const [sourcePanelOpen, setSourcePanelOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const {
    messages,
    currentConversation,
    isSending,
    streamingContent,
    sources,
    sendMessage,
    clearMessages,
  } = useChatStore();
  const { currentWorkspaceId } = useAppStore();

  const hasMessages = messages.length > 0;

  // Auto-resize textarea
  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  }, []);

  useEffect(() => {
    adjustHeight();
  }, [input, adjustHeight]);

  const handleSend = async () => {
    if (!input.trim() && attachedFiles.length === 0) return;
    if (isSending) return;

    const message = input.trim();
    setInput("");
    setAttachedFiles([]);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      await sendMessage(message || "Analyze the attached files", currentWorkspaceId || "ws-1");
    } catch {
      // error handled in store
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (text: string) => {
    setInput(text);
    textareaRef.current?.focus();
  };

  const handleSourceClick = (source: Source) => {
    setSourcePanelOpen(true);
  };

  const handleNewChat = () => {
    clearMessages();
    setSourcePanelOpen(false);
  };

  return (
    <div className="flex h-full">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar for chat */}
        {currentConversation && (
          <div className="flex items-center justify-between px-4 md:px-6 py-3 border-b bg-background/50 backdrop-blur-sm">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="text-sm font-medium truncate">
                {currentConversation.title}
              </span>
              {sources.length > 0 && (
                <Badge
                  variant="secondary"
                  className="text-[10px] h-5 px-1.5 shrink-0"
                >
                  {sources.length} sources
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setSourcePanelOpen(!sourcePanelOpen)}
                disabled={sources.length === 0}
              >
                {sourcePanelOpen ? (
                  <PanelRightClose className="h-4 w-4" />
                ) : (
                  <PanelRightOpen className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={handleNewChat}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 5v14" />
                  <path d="M5 12h14" />
                </svg>
              </Button>
            </div>
          </div>
        )}

        {/* Messages */}
        <AnimatePresence mode="wait">
          {!hasMessages && !isSending ? (
            <WelcomeScreen onSuggestionClick={handleSuggestionClick} />
          ) : (
            <MessageList onSourceClick={handleSourceClick} />
          )}
        </AnimatePresence>

        {/* Input Area */}
        <div className="border-t bg-background/80 backdrop-blur-xl p-4">
          <div className="max-w-3xl mx-auto">
            {/* Attached Files */}
            <AnimatePresence>
              {attachedFiles.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex flex-wrap gap-2 mb-3"
                >
                  {attachedFiles.map((file) => (
                    <div
                      key={file.name}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted border text-xs"
                    >
                      <Paperclip className="h-3 w-3 text-muted-foreground" />
                      <span className="font-medium truncate max-w-[150px]">
                        {file.name}
                      </span>
                      <span className="text-muted-foreground">
                        {(file.size / 1024).toFixed(0)}KB
                      </span>
                      <button
                        onClick={() =>
                          setAttachedFiles((prev) =>
                            prev.filter((f) => f.name !== file.name)
                          )
                        }
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-end gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 shrink-0 rounded-xl text-muted-foreground hover:text-emerald-600 hover:bg-emerald-500/10"
                onClick={() => {
                  const input = document.createElement("input");
                  input.type = "file";
                  input.multiple = true;
                  input.accept = ".pdf,.docx,.xlsx,.txt,.md";
                  input.onchange = (e) => {
                    const files = (e.target as HTMLInputElement).files;
                    if (files) {
                      const newFiles = Array.from(files).map((f) => ({
                        name: f.name,
                        size: f.size,
                      }));
                      setAttachedFiles((prev) => [...prev, ...newFiles]);
                    }
                  };
                  input.click();
                }}
              >
                <Paperclip className="h-5 w-5" />
              </Button>

              <div className="flex-1 relative">
                <Textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask a question about your documents..."
                  className="min-h-[44px] max-h-[200px] resize-none rounded-xl border bg-muted/50 focus-visible:ring-1 pr-12 pb-11 text-sm leading-relaxed"
                  rows={1}
                />
                <div className="absolute bottom-1.5 right-1.5 flex items-center gap-1">
                  <span className="text-[10px] text-muted-foreground/50 hidden sm:inline">
                    Shift+Enter for new line
                  </span>
                  <Button
                    size="icon"
                    onClick={handleSend}
                    disabled={isSending || (!input.trim() && attachedFiles.length === 0)}
                    className="h-8 w-8 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20 disabled:opacity-50 transition-all duration-200"
                  >
                    {isSending ? (
                      <Square className="h-3.5 w-3.5" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-center text-muted-foreground/50 mt-2">
              Kossonou RAG can make mistakes. Verify important information from sources.
            </p>
          </div>
        </div>
      </div>

      {/* Source Panel */}
      <SourcePanel
        sources={sources}
        isOpen={sourcePanelOpen}
        onClose={() => setSourcePanelOpen(false)}
        onSourceClick={handleSourceClick}
      />
    </div>
  );
}
