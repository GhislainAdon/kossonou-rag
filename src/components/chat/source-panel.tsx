"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  FileText,
  ExternalLink,
  ChevronRight,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import type { Source } from "@/types";

interface SourcePanelProps {
  sources: Source[];
  isOpen: boolean;
  onClose: () => void;
  onSourceClick?: (source: Source) => void;
}

export function SourcePanel({
  sources,
  isOpen,
  onClose,
  onSourceClick,
}: SourcePanelProps) {
  if (!isOpen || sources.length === 0) return null;

  const getRelevanceColor = (score: number) => {
    if (score >= 0.8) return "text-emerald-600 dark:text-emerald-400";
    if (score >= 0.6) return "text-yellow-600 dark:text-yellow-400";
    return "text-muted-foreground";
  };

  const getRelevanceBg = (score: number) => {
    if (score >= 0.8) return "bg-emerald-500/10 border-emerald-500/20";
    if (score >= 0.6) return "bg-yellow-500/10 border-yellow-500/20";
    return "bg-muted/50 border-border";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 320, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="hidden lg:flex flex-col border-l bg-card/50 backdrop-blur-xl overflow-hidden shrink-0"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-sm font-semibold">Sources</h3>
              <Badge
                variant="secondary"
                className="text-[10px] h-5 px-1.5"
              >
                {sources.length}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-7 w-7"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-3 space-y-3">
              {sources.map((source, index) => (
                <motion.div
                  key={source.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => onSourceClick?.(source)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md ${getRelevanceBg(source.relevanceScore)}`}
                >
                  <div className="flex items-start gap-2">
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-medium truncate">
                          {source.documentName}
                        </h4>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                        {source.excerpt}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-normal ${getRelevanceColor(source.relevanceScore)}`}
                        >
                          {Math.round(source.relevanceScore * 100)}% match
                        </Badge>
                        {source.pageNumber && (
                          <span className="text-[10px] text-muted-foreground">
                            Page {source.pageNumber}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
                  </div>
                </motion.div>
              ))}
            </div>
          </ScrollArea>

          <Separator />
          <div className="px-4 py-2.5">
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs text-muted-foreground"
            >
              <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
              View all referenced documents
            </Button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
