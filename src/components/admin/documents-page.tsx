"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileText,
  FileSpreadsheet,
  FileType,
  CheckCircle,
  AlertCircle,
  Loader2,
  Search,
  Trash2,
  RefreshCw,
  Eye,
  MoreHorizontal,
  Inbox,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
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
import { useAuthStore } from "@/store/auth-store";
import { useAppStore } from "@/store/app-store";
import type { Document } from "@/types";

interface DocStats {
  totalDocuments: number;
  indexedDocuments: number;
  processingDocuments: number;
  errorDocuments: number;
}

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

function getFileIcon(mimeType: string) {
  if (mimeType.includes("pdf")) return <FileType className="h-4 w-4 text-red-500" />;
  if (mimeType.includes("word") || mimeType.includes("document")) return <FileText className="h-4 w-4 text-blue-500" />;
  if (mimeType.includes("sheet") || mimeType.includes("excel")) return <FileSpreadsheet className="h-4 w-4 text-emerald-500" />;
  return <FileText className="h-4 w-4 text-gray-500" />;
}

function getFileExtension(mimeType: string) {
  if (mimeType.includes("pdf")) return "pdf";
  if (mimeType.includes("word") || mimeType.includes("document")) return "docx";
  if (mimeType.includes("sheet") || mimeType.includes("excel")) return "xlsx";
  if (mimeType.includes("text/plain")) return "txt";
  if (mimeType.includes("markdown")) return "md";
  return mimeType.split("/").pop() || "file";
}

export function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [stats, setStats] = useState<DocStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [isUploading, setIsUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reindexingId, setReindexingId] = useState<string | null>(null);
  const { token } = useAuthStore();
  const { currentWorkspaceId } = useAppStore();
  const { toast } = useToast();
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const authHeaders = () => ({
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  // Fetch documents
  const fetchDocuments = useCallback(async () => {
    if (!currentWorkspaceId) return;
    try {
      const res = await fetch(`/api/documents?workspaceId=${currentWorkspaceId}`, {
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Failed to fetch");
      const json = await res.json();
      setDocuments(json.data || []);
    } catch {
      toast({ title: "Error loading documents", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [currentWorkspaceId, token, toast]);

  // Fetch stats (admin only)
  const fetchStats = useCallback(async () => {
    if (!currentWorkspaceId) return;
    try {
      const res = await fetch(`/api/admin/stats?workspaceId=${currentWorkspaceId}`, {
        headers: authHeaders(),
      });
      if (res.ok) {
        const json = await res.json();
        const data = json.data || json;
        setStats({
          totalDocuments: data.totalDocuments ?? data.totalDocs ?? 0,
          indexedDocuments: data.indexedDocuments ?? data.indexedDocs ?? 0,
          processingDocuments: data.processingDocuments ?? data.processingDocs ?? 0,
          errorDocuments: data.errorDocuments ?? data.errorDocs ?? 0,
        });
      }
    } catch {
      // Stats are non-critical, silently fail
    }
  }, [currentWorkspaceId, token]);

  // Initial fetch
  useEffect(() => {
    if (!currentWorkspaceId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    fetchDocuments();
    fetchStats();
  }, [currentWorkspaceId, fetchDocuments, fetchStats]);

  // Poll for processing documents every 5 seconds
  useEffect(() => {
    const hasProcessing = documents.some((d) => d.status === "processing" || d.status === "pending");
    if (hasProcessing) {
      if (!pollingRef.current) {
        pollingRef.current = setInterval(() => {
          fetchDocuments();
          fetchStats();
        }, 5000);
      }
    } else {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    }
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };
  }, [documents, fetchDocuments, fetchStats]);

  // Upload with real progress using XMLHttpRequest
  const uploadFile = useCallback(
    (file: File) => {
      return new Promise<void>((resolve, reject) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("workspaceId", currentWorkspaceId || "");

        const xhr = new XMLHttpRequest();
        const fileId = `upload-${Date.now()}-${file.name}`;
        setUploadProgress((prev) => ({ ...prev, [fileId]: 0 }));

        xhr.upload.addEventListener("progress", (e) => {
          if (e.lengthComputable) {
            const pct = Math.round((e.loaded / e.total) * 100);
            setUploadProgress((prev) => ({ ...prev, [fileId]: pct }));
          }
        });

        xhr.addEventListener("load", () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            setUploadProgress((prev) => {
              const next = { ...prev };
              delete next[fileId];
              return next;
            });
            fetchDocuments();
            fetchStats();
            toast({
              title: "File uploaded",
              description: `${file.name} has been uploaded successfully.`,
            });
            resolve();
          } else {
            reject(new Error(`Upload failed: ${xhr.status}`));
          }
        });

        xhr.addEventListener("error", () => reject(new Error("Upload failed")));
        xhr.open("POST", "/api/documents");
        if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
        xhr.send(formData);
      });
    },
    [currentWorkspaceId, token, fetchDocuments, fetchStats, toast]
  );

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (!currentWorkspaceId) {
        toast({ title: "Please select a workspace first", variant: "destructive" });
        return;
      }
      setIsUploading(true);
      for (const file of acceptedFiles) {
        try {
          await uploadFile(file);
        } catch {
          toast({
            title: "Upload failed",
            description: `Failed to upload ${file.name}.`,
            variant: "destructive",
          });
        }
      }
      setIsUploading(false);
    },
    [currentWorkspaceId, uploadFile, toast]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "text/plain": [".txt"],
      "text/markdown": [".md"],
    },
    maxSize: 50 * 1024 * 1024,
  });

  const handleDelete = async (id: string, name: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/documents/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Failed to delete");
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      fetchStats();
      toast({
        title: "Document deleted",
        description: `${name} has been removed.`,
      });
    } catch {
      toast({
        title: "Delete failed",
        description: `Could not delete ${name}.`,
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleReindex = async (id: string, name: string) => {
    setReindexingId(id);
    try {
      const res = await fetch(`/api/documents/${id}/process`, {
        method: "POST",
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Failed to reindex");
      // Update local status optimistically
      setDocuments((prev) =>
        prev.map((d) => (d.id === id ? { ...d, status: "processing" as const } : d))
      );
      fetchStats();
      toast({
        title: "Reindexing started",
        description: `${name} is being reindexed.`,
      });
    } catch {
      toast({
        title: "Reindex failed",
        description: `Could not reindex ${name}.`,
        variant: "destructive",
      });
    } finally {
      setReindexingId(null);
    }
  };

  const filteredDocuments = documents.filter((doc) => {
    const docName = doc.originalName || doc.filename || "";
    const matchesSearch = docName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Compute stats from documents if API stats not available
  const computedStats: DocStats = stats || {
    totalDocuments: documents.length,
    indexedDocuments: documents.filter((d) => d.status === "indexed").length,
    processingDocuments: documents.filter((d) => d.status === "processing" || d.status === "pending").length,
    errorDocuments: documents.filter((d) => d.status === "error").length,
  };

  const statsCards = [
    { label: "Total Documents", value: computedStats.totalDocuments, icon: FileText, change: `${documents.length} files` },
    { label: "Indexed", value: computedStats.indexedDocuments, icon: CheckCircle, change: computedStats.totalDocuments > 0 ? `${Math.round((computedStats.indexedDocuments / computedStats.totalDocuments) * 100)}% success rate` : "No files" },
    { label: "Processing", value: computedStats.processingDocuments, icon: Loader2, change: computedStats.processingDocuments > 0 ? "Processing..." : "Idle" },
    { label: "Errors", value: computedStats.errorDocuments, icon: AlertCircle, change: computedStats.errorDocuments > 0 ? "Need attention" : "All good" },
  ];

  if (!currentWorkspaceId) {
    return (
      <div className="h-full overflow-y-auto">
        <div className="max-w-7xl mx-auto p-4 md:p-6">
          <div className="flex flex-col items-center justify-center py-20">
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-muted mb-4">
              <Inbox className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-1">No Workspace Selected</h3>
            <p className="text-sm text-muted-foreground text-center max-w-sm">
              Please select a workspace from the sidebar to view and manage documents.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="h-full overflow-y-auto">
        <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-sm">
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-8 w-16 mb-2" />
                  <Skeleton className="h-3 w-32" />
                </CardContent>
              </Card>
            ))}
          </div>
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-10 rounded-lg" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statsCards.map((stat, index) => {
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
                  {filteredDocuments.map((doc, index) => {
                    const docName = doc.originalName || doc.filename || "Unknown";
                    const ext = getFileExtension(doc.mimeType);
                    return (
                      <motion.tr
                        key={doc.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-b hover:bg-muted/30 transition-colors cursor-pointer"
                      >
                        <TableCell className="py-3">
                          <div className="flex items-center gap-3">
                            {getFileIcon(doc.mimeType)}
                            <div className="flex flex-col">
                              <span className="text-sm font-medium truncate max-w-[200px]">
                                {docName}
                              </span>
                              {doc.errorMessage && (
                                <span className="text-[11px] text-red-500 truncate max-w-[200px]">
                                  {doc.errorMessage}
                                </span>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-3 hidden md:table-cell">
                          <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                            {ext}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-3 text-sm text-muted-foreground hidden sm:table-cell">
                          {formatFileSize(doc.size)}
                        </TableCell>
                        <TableCell className="py-3">
                          {getStatusBadge(doc.status)}
                        </TableCell>
                        <TableCell className="py-3 text-sm text-muted-foreground hidden lg:table-cell">
                          {formatDate(doc.createdAt)}
                        </TableCell>
                        <TableCell className="py-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                disabled={deletingId === doc.id || reindexingId === doc.id}
                              >
                                {deletingId === doc.id || reindexingId === doc.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <MoreHorizontal className="h-4 w-4" />
                                )}
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem className="text-sm">
                                <Eye className="mr-2 h-4 w-4" />
                                View
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-sm"
                                onClick={() => handleReindex(doc.id, docName)}
                                disabled={doc.status === "processing"}
                              >
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Reindex
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-sm text-destructive focus:text-destructive"
                                onClick={() => handleDelete(doc.id, docName)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </motion.tr>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {!isLoading && filteredDocuments.length === 0 && (
              <div className="text-center py-12">
                <FileText className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground">
                  {searchQuery || statusFilter !== "all"
                    ? "No documents match your search"
                    : "No documents yet. Upload some files to get started."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
