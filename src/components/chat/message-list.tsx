"use client";

import React, { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { useChatStore } from "@/store/chat-store";
import { MessageBubble } from "./message-bubble";
import type { Source } from "@/types";

interface MessageListProps {
  onSourceClick?: (source: Source) => void;
}

export function MessageList({ onSourceClick }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const { messages, isSending, streamingContent } = useChatStore();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  const lastMessage = messages[messages.length - 1];
  const isLastMessageStreaming =
    lastMessage?.role === "assistant" && isSending;

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-6">
      <div className="max-w-3xl mx-auto py-6 space-y-6">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isStreaming={
              isLastMessageStreaming && message.id === lastMessage.id
            }
            streamingContent={streamingContent}
            onSourceClick={onSourceClick}
          />
        ))}

        {/* Typing indicator */}
        {isSending && !streamingContent && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3"
          >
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
            <div className="bg-card border shadow-sm rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex items-center gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                      delay: i * 0.15,
                      ease: "easeInOut",
                    }}
                    className="w-2 h-2 rounded-full bg-emerald-500"
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
