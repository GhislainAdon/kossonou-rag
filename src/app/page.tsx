"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuthStore } from "@/store/auth-store";
import { useAppStore } from "@/store/app-store";
import { AppShell } from "@/components/layout/app-shell";
import { LoginView } from "@/components/auth/login-view";
import { RegisterView } from "@/components/auth/register-view";
import { ChatView } from "@/components/chat/chat-view";
import { DocumentsPage } from "@/components/admin/documents-page";
import { UsersPage } from "@/components/admin/users-page";
import { MonitoringPage } from "@/components/admin/monitoring-page";
import { SettingsPage } from "@/components/admin/settings-page";

type AuthView = "login" | "register";

export default function Home() {
  const [authView, setAuthView] = useState<AuthView>("login");
  const { isAuthenticated, checkAuth, fetchUser } = useAuthStore();
  const { currentView } = useAppStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUser();
    }
  }, [isAuthenticated, fetchUser]);

  const renderAuthView = () => {
    return (
      <AnimatePresence mode="wait">
        {authView === "login" ? (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <LoginView onSwitchToRegister={() => setAuthView("register")} />
          </motion.div>
        ) : (
          <motion.div
            key="register"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <RegisterView onSwitchToLogin={() => setAuthView("login")} />
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  const renderAppView = () => {
    switch (currentView) {
      case "chat":
        return <ChatView />;
      case "admin-documents":
        return <DocumentsPage />;
      case "admin-users":
        return <UsersPage />;
      case "admin-monitoring":
        return <MonitoringPage />;
      case "admin-settings":
        return <SettingsPage />;
      default:
        return <ChatView />;
    }
  };

  if (!isAuthenticated) {
    return renderAuthView();
  }

  return (
    <AppShell>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="h-full"
        >
          {renderAppView()}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}
