"use client";

import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileText,
  FileSpreadsheet,
  FileType,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  Search,
  Trash2,
  RefreshCw,
  Eye,
  MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Document } from "@/types";

const mockDocuments: Document[] = [
  {
    id: "doc-1",
    name: "Project Requirements v2.pdf",
    type: "pdf",
    size: 2457600,
    status: "indexed",
    uploadedAt: "2025-01-15T10:30:00Z",
    workspaceId: "ws-1",
  },
  {
    id: "doc-2",
    name: "API Documentation.docx",
    type: "docx",
    size: 1843200,
    status: "indexed",
    uploadedAt: "2025-01-14T14:20:00Z",
    workspaceId: "ws-1",
  },
  {
    id: "doc-3",
    name: "Financial Report Q4.xlsx",
    type: "xlsx",
    size: 5242880,
    status: "processing",
    uploadedAt: "2025-01-15T16:45:00Z",
    workspaceId: "ws-1",
  },
  {
    id: "doc-4",
    name: "Meeting Notes.md",
    type: "md",
    size: 45056,
    status: "indexed",
    uploadedAt: "2025-01-13T09:15:00Z",
    workspaceId: "ws-2",
  },
  {
    id: "doc-5",
    name: "User Research Data.pdf",
    type: "pdf",
    size: 8388608,
    status: "pending",
    uploadedAt: "2025-01-15T17:00:00Z",
    workspaceId: "ws-1",
  },
  {
    id: "doc-6",
    name: "Technical Architecture.txt",
    type: "txt",
    size: 32768,
    status: "error",
    uploadedAt: "2025-01-12T11:30:00Z",
    workspaceId: "ws-2",
  },
];

const stats = [
  { label: "Total Documents", value: "156", icon: FileText, change: "+12 this week" },
  { label: "Indexed", value: "142", icon: CheckCircle, change: "91% success rate" },
  { label: "Processing", value: "8", icon: Loader2, change: "Est. 5 min left" },
  { label: "Errors", value: "6", icon: AlertCircle, change: "2 need attention" },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusBadge(status: Document["status"]) {
  const variants: Record<
    Document["status"],
    { color: string; label: string }
  > = {
    pending: {
      color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800",
      label: "Pending",
    },
    processing: {
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
      label: "Processing",
    },
    indexed: {
      color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
      label: "Indexed",
    },
    error: {
      color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800",
      label: "Error",
    },
  };

  const s = variants[status];
  return (
    <Badge variant="outline" className={`text-[11px] font-medium ${s.color}`}>
      {status === "processing" && (
        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
      )}
      {s.label}
    </Badge>
  );
}

function getFileIcon(type: string) {
  switch (type) {
    case "pdf":
      return <FileType className="h-4 w-4 text-red-500" />;
    case "docx":
      return <FileText className="h-4 w-4 text-blue-500" />;
    case "xlsx":
      return <FileSpreadsheet className="h-4 w-4 text-emerald-500" />;
    case "md":
    case "txt":
      return <FileText className="h-4 w-4 text-gray-500" />;
    default:
      return <FileText className="h-4 w-4" />;
  }
}

export function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>(mockDocuments);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>(
    {}
  );
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setIsUploading(true);
      acceptedFiles.forEach((file) => {
        const fileId = `upload-${Date.now()}-${file.name}`;
        setUploadProgress((prev) => ({ ...prev, [fileId]: 0 }));

        // Simulate upload progress
        let progress = 0;
        const interval = setInterval(() => {
          progress += Math.random() * 20 + 5;
          if (progress >= 100) {
            clearInterval(interval);
            progress = 100;
            setTimeout(() => {
              setDocuments((prev) => [
                {
                  id: `doc-${Date.now()}`,
                  name: file.name,
                  type: file.name.split(".").pop() || "txt",
                  size: file.size,
                  status: "pending",
                  uploadedAt: new Date().toISOString(),
                  workspaceId: "ws-1",
                },
                ...prev,
              ]);
              setUploadProgress((prev) => {
                const next = { ...prev };
                delete next[fileId];
                return next;
              });
              toast({
                title: "File uploaded",
                description: `${file.name} has been uploaded successfully.`,
              });
            }, 500);
          }
          setUploadProgress((prev) => ({ ...prev, [fileId]: Math.min(progress, 100) }));
        }, 300);
      });

      setTimeout(() => setIsUploading(false), 2000);
    },
    [toast]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
      "text/plain": [".txt"],
      "text/markdown": [".md"],
    },
    maxSize: 50 * 1024 * 1024,
  });

  const handleDelete = (id: string, name: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    toast({
      title: "Document deleted",
      description: `${name} has been removed.`,
    });
  };

  const handleReindex = (name: string) => {
    toast({
      title: "Reindexing started",
      description: `${name} is being reindexed.`,
    });
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          {stat.label}
                        </p>
                        <p className="text-2xl font-bold mt-1">{stat.value}</p>
                      </div>
                      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-2">
                      {stat.change}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Upload Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
              isDragActive
                ? "border-emerald-500 bg-emerald-500/5 scale-[1.01]"
                : "border-muted-foreground/20 hover:border-emerald-500/40 hover:bg-muted/30"
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Upload className="h-7 w-7" />
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {isDragActive
                    ? "Drop files here"
                    : "Drag & drop files here, or click to browse"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Supports PDF, DOCX, XLSX, TXT, MD — Max 50MB per file
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Upload Progress */}
        <AnimatePresence>
          {Object.keys(uploadProgress).length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2"
            >
              {Object.entries(uploadProgress).map(([id, progress]) => (
                <div key={id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                  <Progress value={progress} className="flex-1 h-2" />
                  <span className="text-xs font-medium text-muted-foreground w-12 text-right">
                    {Math.round(progress)}%
                  </span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 bg-muted/50 border-0"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[160px] h-10 bg-muted/50 border-0">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="indexed">Indexed</SelectItem>
              <SelectItem value="error">Error</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Documents Table */}
        <Card className="border-0 shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b hover:bg-transparent">
                    <TableHead className="text-xs font-semibold text-muted-foreground">
                      Document
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground hidden md:table-cell">
                      Type
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground hidden sm:table-cell">
                      Size
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground hidden lg:table-cell">
                      Uploaded
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground w-10">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocuments.map((doc, index) => (
                    <motion.tr
                      key={doc.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b hover:bg-muted/30 transition-colors cursor-pointer"
                    >
                      <TableCell className="py-3">
                        <div className="flex items-center gap-3">
                          {getFileIcon(doc.type)}
                          <span className="text-sm font-medium truncate max-w-[200px]">
                            {doc.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-3 hidden md:table-cell">
                        <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                          {doc.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-3 text-sm text-muted-foreground hidden sm:table-cell">
                        {formatFileSize(doc.size)}
                      </TableCell>
                      <TableCell className="py-3">
                        {getStatusBadge(doc.status)}
                      </TableCell>
                      <TableCell className="py-3 text-sm text-muted-foreground hidden lg:table-cell">
                        {formatDate(doc.uploadedAt)}
                      </TableCell>
                      <TableCell className="py-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem className="text-sm">
                              <Eye className="mr-2 h-4 w-4" />
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-sm"
                              onClick={() => handleReindex(doc.name)}
                            >
                              <RefreshCw className="mr-2 h-4 w-4" />
                              Reindex
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-sm text-destructive focus:text-destructive"
                              onClick={() => handleDelete(doc.id, doc.name)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
            </div>

            {filteredDocuments.length === 0 && (
              <div className="text-center py-12">
                <FileText className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">
                  No documents found
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
