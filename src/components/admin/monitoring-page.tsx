"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  MessageSquare,
  Clock,
  Users,
  TrendingUp,
  Activity,
  Zap,
  Shield,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const stats = [
  {
    label: "Total Conversations",
    value: "1,284",
    change: "+12.5%",
    trend: "up",
    icon: MessageSquare,
  },
  {
    label: "Messages Today",
    value: "342",
    change: "+8.2%",
    trend: "up",
    icon: TrendingUp,
  },
  {
    label: "Avg Response Time",
    value: "1.8s",
    change: "-0.3s",
    trend: "up",
    icon: Clock,
  },
  {
    label: "Active Users",
    value: "28",
    change: "+3",
    trend: "up",
    icon: Users,
  },
];

const conversationData = [
  { date: "Mon", count: 45 },
  { date: "Tue", count: 52 },
  { date: "Wed", count: 38 },
  { date: "Thu", count: 65 },
  { date: "Fri", count: 48 },
  { date: "Sat", count: 28 },
  { date: "Sun", count: 32 },
];

const documentUsageData = [
  { name: "API Docs", usage: 85 },
  { name: "Requirements", usage: 72 },
  { name: "Financial", usage: 56 },
  { name: "Meeting Notes", usage: 43 },
  { name: "Research", usage: 38 },
  { name: "Architecture", usage: 25 },
];

const responseTimeData = [
  { time: "00:00", duration: 2.1 },
  { time: "04:00", duration: 1.5 },
  { time: "08:00", duration: 2.8 },
  { time: "12:00", duration: 1.9 },
  { time: "16:00", duration: 2.3 },
  { time: "20:00", duration: 1.6 },
  { time: "24:00", duration: 1.4 },
];

const recentActivity = [
  {
    id: "1",
    user: "John Doe",
    action: "asked about",
    target: "API authentication flow",
    time: "2 minutes ago",
  },
  {
    id: "2",
    user: "Jane Smith",
    action: "uploaded",
    target: "Q4 Financial Report.pdf",
    time: "5 minutes ago",
  },
  {
    id: "3",
    user: "Bob Wilson",
    action: "searched for",
    target: "database schema",
    time: "12 minutes ago",
  },
  {
    id: "4",
    user: "Alice Chen",
    action: "created workspace",
    target: "Project Alpha",
    time: "25 minutes ago",
  },
  {
    id: "5",
    user: "David Park",
    action: "reindexed",
    target: "API Documentation.docx",
    time: "1 hour ago",
  },
];

const healthIndicators = [
  { label: "LLM Service", status: "healthy", latency: "1.2s" },
  { label: "Embedding Service", status: "healthy", latency: "0.4s" },
  { label: "Vector Database", status: "healthy", latency: "0.2s" },
  { label: "Document Store", status: "degraded", latency: "2.1s" },
  { label: "API Gateway", status: "healthy", latency: "0.1s" },
];

export function MonitoringPage() {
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
                    <div className="flex items-center gap-1 mt-2">
                      <TrendingUp className="h-3 w-3 text-emerald-500" />
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                        {stat.change}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        vs last period
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Conversations Over Time */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">
                  Conversations Over Time
                </CardTitle>
                <CardDescription className="text-xs">
                  Last 7 days
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={conversationData}>
                    <defs>
                      <linearGradient id="convGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#10b981"
                      strokeWidth={2}
                      fill="url(#convGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Document Usage */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">
                  Document Usage
                </CardTitle>
                <CardDescription className="text-xs">
                  Most referenced documents
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={documentUsageData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="opacity-20" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={90}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      dataKey="usage"
                      fill="#10b981"
                      radius={[0, 4, 4, 0]}
                      barSize={20}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Response Times & Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Response Time Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-2"
          >
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">
                  Response Times
                </CardTitle>
                <CardDescription className="text-xs">
                  Average response time throughout the day
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={responseTimeData}>
                    <defs>
                      <linearGradient id="timeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-20" />
                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      domain={[0, 4]}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                      formatter={(value: number) => [`${value}s`, "Avg Time"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="duration"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      fill="url(#timeGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* System Health */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="border-0 shadow-sm h-full">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Shield className="h-4 w-4 text-emerald-500" />
                  System Health
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                {healthIndicators.map((indicator) => (
                  <div
                    key={indicator.label}
                    className="flex items-center justify-between py-1.5"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          indicator.status === "healthy"
                            ? "bg-emerald-500"
                            : "bg-yellow-500"
                        }`}
                      />
                      <span className="text-xs font-medium">
                        {indicator.label}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {indicator.latency}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-emerald-500" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                {recentActivity.map((activity, index) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 py-2"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
                      <span className="text-xs font-bold">
                        {activity.user[0]}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <span className="font-semibold">{activity.user}</span>{" "}
                        <span className="text-muted-foreground">
                          {activity.action}
                        </span>{" "}
                        <span className="font-medium text-emerald-600 dark:text-emerald-400">
                          {activity.target}
                        </span>
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
