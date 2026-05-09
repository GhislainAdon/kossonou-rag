"use client";

import React, { useRef, useEffect, useState, useCallback, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { motion } from "framer-motion";
import { Copy, Check, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Message, Source } from "@/types";

interface MessageBubbleProps {
  message: Message;
  isStreaming?: boolean;
  streamingContent?: string;
  onSourceClick?: (source: Source) => void;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [text]);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleCopy}
          className="h-7 w-7 absolute top-2 right-2 opacity-0 group-hover/code:opacity-100 transition-opacity"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent className="text-xs">
        {copied ? "Copied!" : "Copy code"}
      </TooltipContent>
    </Tooltip>
  );
}

function CodeBlock({
  language,
  code,
}: {
  language: string;
  code: string;
}) {
  const [isDark] = useState(true);

  return (
    <div className="group/code relative my-3 rounded-lg overflow-hidden border bg-muted/30">
      <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/50">
        <span className="text-xs font-mono text-muted-foreground">
          {language || "code"}
        </span>
        <CopyButton text={code} />
      </div>
      <SyntaxHighlighter
        language={language || "text"}
        style={isDark ? oneDark : undefined}
        customStyle={{
          margin: 0,
          padding: "1rem",
          background: isDark ? "#1a1a2e" : undefined,
          fontSize: "0.8125rem",
          borderRadius: 0,
        }}
        showLineNumbers={code.split("\n").length > 3}
        lineNumberStyle={{
          color: "#4a5568",
          minWidth: "2.5em",
          paddingRight: "1em",
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}

export function MessageBubble({
  message,
  isStreaming,
  streamingContent,
  onSourceClick,
}: MessageBubbleProps) {
  const isUser = message.role === "user";
  const content = isStreaming ? streamingContent : message.content;

  const processedContent = useMemo(() => {
    if (!content) return "";
    return content;
  }, [content]);

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"} group`}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="shrink-0 mt-1">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 8V4H8" />
              <rect width="16" height="12" x="4" y="8" rx="2" />
              <path d="M2 14h2" />
              <path d="M20 14h2" />
              <path d="M15 13v2" />
              <path d="M9 13v2" />
            </svg>
          </div>
        </div>
      )}

      {isUser && (
        <div className="shrink-0 mt-1">
          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <span className="text-xs font-semibold text-muted-foreground">U</span>
          </div>
        </div>
      )}

      {/* Message Content */}
      <div
        className={`flex flex-col max-w-[80%] lg:max-w-[70%] ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? "bg-emerald-600 text-white rounded-br-md"
              : "bg-card border shadow-sm rounded-bl-md"
          } ${isStreaming ? "rounded-b-md" : ""}`}
        >
          {isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {processedContent}
            </p>
          ) : (
            <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-transparent prose-headings:font-semibold prose-code:text-xs prose-code:before:content-none prose-code:after:content-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code(props) {
                    const { children, className, ...rest } = props;
                    const match = /language-(\w+)/.exec(className || "");
                    const codeText = String(children).replace(/\n$/, "");

                    if (match) {
                      return <CodeBlock language={match[1]} code={codeText} />;
                    }

                    return (
                      <code
                        className="px-1.5 py-0.5 rounded-md bg-muted text-foreground text-xs font-mono"
                        {...rest}
                      >
                        {children}
                      </code>
                    );
                  },
                  p({ children }) {
                    return <p className="text-sm leading-relaxed mb-2 last:mb-0">{children}</p>;
                  },
                  ul({ children }) {
                    return <ul className="text-sm space-y-1 mb-2 list-disc pl-4">{children}</ul>;
                  },
                  ol({ children }) {
                    return <ol className="text-sm space-y-1 mb-2 list-decimal pl-4">{children}</ol>;
                  },
                  blockquote({ children }) {
                    return (
                      <blockquote className="border-l-2 border-emerald-500/40 pl-3 my-2 italic text-muted-foreground">
                        {children}
                      </blockquote>
                    );
                  },
                }}
              >
                {processedContent}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Sources */}
        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {message.sources.map((source, index) => (
              <Badge
                key={source.id}
                variant="outline"
                className="cursor-pointer hover:bg-emerald-500/10 hover:border-emerald-500/30 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors text-xs font-normal"
                onClick={() => onSourceClick?.(source)}
              >
                <FileText className="h-3 w-3 mr-1" />
                Source {index + 1}: {source.documentName}
              </Badge>
            ))}
          </div>
        )}

        {/* Timestamp */}
        <span className="text-[10px] text-muted-foreground mt-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {formatTime(message.createdAt)}
        </span>
      </div>
    </motion.div>
  );
}
