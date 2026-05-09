"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  FileText,
  Upload,
  MessageSquare,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface WelcomeScreenProps {
  onSuggestionClick: (text: string) => void;
}

const suggestions = [
  {
    icon: FileText,
    title: "Ask about your documents",
    description: "Get instant answers from your uploaded files",
    prompt: "What information can you find in my documents?",
  },
  {
    icon: Search,
    title: "Search specific topics",
    description: "Find relevant information across all sources",
    prompt: "Search for information about project requirements",
  },
  {
    icon: Upload,
    title: "Upload and analyze",
    description: "Upload new documents for AI analysis",
    prompt: "How do I upload a new document for analysis?",
  },
  {
    icon: MessageSquare,
    title: "Summarize content",
    description: "Get quick summaries of long documents",
    prompt: "Can you summarize the key points from my documents?",
  },
];

export function WelcomeScreen({ onSuggestionClick }: WelcomeScreenProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="text-center max-w-2xl mx-auto mb-10"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
          className="flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-xl shadow-emerald-500/25 mx-auto mb-6"
        >
          <Sparkles className="h-10 w-10 text-white" />
        </motion.div>

        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3 bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
          Welcome to Kossonou RAG
        </h1>
        <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-lg mx-auto">
          Your AI-powered document intelligence assistant. Ask questions, get
          answers backed by your documents.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl w-full"
      >
        {suggestions.map((suggestion, index) => {
          const Icon = suggestion.icon;
          return (
            <motion.div
              key={suggestion.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
            >
              <Card
                className="group cursor-pointer border bg-card/50 hover:bg-card hover:border-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/5 transition-all duration-300"
                onClick={() => onSuggestionClick(suggestion.prompt)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500/15 transition-colors shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold mb-0.5">
                        {suggestion.title}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {suggestion.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="mt-8"
      >
        <p className="text-xs text-muted-foreground text-center">
          Powered by advanced RAG technology • Your data stays private and secure
        </p>
      </motion.div>
    </div>
  );
}
