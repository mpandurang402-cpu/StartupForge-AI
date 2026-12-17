"use client";

import { useEffect, useState, useRef } from "react";
import { use } from "react";
import { useAuth } from "@/hooks/useAuth";
import { DashboardNavbar } from "@/components/dashboard/dashboard-navbar";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";
import { ChatMessage } from "@/components/workspace/chat-message";
import { SuggestedQuestion } from "@/components/workspace/suggested-question";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { loadProjectChatMessages, saveProjectChatMessage } from "@/services/workflow.service";

const suggestedQuestions = [
  "Who are my competitors?",
  "Suggest pricing strategy",
  "Improve my MVP features",
  "Generate API routes",
  "Should I use Firebase or PostgreSQL?",
  "What's the best tech stack for scalability?",
];

interface Message {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
}

export default function ChatPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const { user } = useAuth();
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    const loadMessages = async () => {
      if (!user) return;

      try {
        const chatMessages = await loadProjectChatMessages(projectId, user.uid);
        setMessages(
          chatMessages
            .filter((message) => message.role !== "system")
            .map((message) => ({ 
              role: message.role as "user" | "assistant", 
              content: message.content 
            }))
        );
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMessages();
  }, [projectId, user]);

  const handleSend = async () => {
    if (!user || !message.trim() || isSending) return;

    const userMessage = message.trim();
    setMessage("");
    setIsSending(true);
    
    // Add user message
    setMessages((current) => [...current, { role: "user", content: userMessage }]);

    // Add placeholder for streaming assistant message
    const assistantIndex = messages.length + 1;
    setMessages((current) => [...current, { role: "assistant", content: "", isStreaming: true }]);

    try {
      await saveProjectChatMessage(projectId, user.uid, "user", userMessage);

      const token = await user.getIdToken();
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          projectId,
          userQuestion: userMessage,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}));
        throw new Error(errorPayload.error || "Failed to get AI response");
      }

      if (!response.ok) {
        throw new Error("Failed to get AI response");
      }

      if (!response.body) {
        throw new Error("No response body");
      }

      // Process streaming response
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulatedContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;

          let payload: any;
          try {
            payload = JSON.parse(line);
          } catch (parseError) {
            console.error("Failed to parse stream line:", line, parseError);
            continue;
          }

          if (payload.type === "error") {
            throw new Error(payload.error || "Founder Copilot returned an error.");
          }
          if (payload.type === "chunk") {
            accumulatedContent += payload.content;
            setMessages((current) => {
              const updated = [...current];
              updated[assistantIndex] = { role: "assistant", content: accumulatedContent, isStreaming: true };
              return updated;
            });
          } else if (payload.type === "done") {
            setMessages((current) => {
              const updated = [...current];
              updated[assistantIndex] = { role: "assistant", content: payload.fullAnswer, isStreaming: false };
              return updated;
            });
            await saveProjectChatMessage(projectId, user.uid, "assistant", payload.fullAnswer);
          }
        }
      }
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : "Chat request failed");
      // Remove the failed assistant message
      setMessages((current) => current.slice(0, -1));
    } finally {
      setIsSending(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardNavbar />
      <div className="flex">
        <WorkspaceSidebar projectId={projectId} />
        <main className="flex-1 flex flex-col h-[calc(100vh-4rem)]">
          {/* Header */}
          <div className="border-b bg-card/70 backdrop-blur px-4 py-4 sm:px-8 sm:py-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl tracking-tight leading-none">AI Co-Founder Chat</h1>
                <p className="text-muted-foreground text-sm mt-1.5">
                  Get personalized advice and insights for your startup
                </p>
              </div>
              <span className="hidden sm:inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${isSending ? "bg-ember ember-pulse" : "bg-emerald-500"}`} />
                {isSending ? "Thinking" : "Ready"}
              </span>
            </div>
          </div>

          {/* Chat Area */}
          <div 
            ref={scrollRef}
            className="relative flex-1 overflow-y-auto bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(16,159,110,0.07),transparent_70%)]"
            aria-live="polite"
          >
            <div className="max-w-4xl mx-auto">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : messages.length === 0 ? (
                <div className="forge-rise py-14 px-4 sm:px-6 text-center">
                  <div className="float-slow inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-500 text-white shadow-[0_14px_30px_-12px_rgba(4,120,87,0.8)] mb-6">
                    <Send className="h-7 w-7" />
                  </div>
                  <h3 className="font-display text-4xl tracking-tight mb-3">Start a conversation</h3>
                  <p className="text-muted-foreground mb-10 max-w-md mx-auto">
                    Ask me anything about your startup, from strategy to technical decisions
                  </p>
                  
                  {/* Suggested Questions */}
                  <div className="max-w-2xl mx-auto">
                    <p className="text-sm font-medium text-muted-foreground mb-3 text-left">
                      Suggested Questions
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {suggestedQuestions.map((question, index) => (
                        <SuggestedQuestion
                          key={index}
                          question={question}
                          onClick={() => setMessage(question)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-4">
                  {messages.map((msg, index) => (
                    <ChatMessage key={index} {...msg} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Input Area */}
          <div className="px-4 pb-5 pt-3 sm:px-8 bg-gradient-to-t from-background via-background to-transparent">
            <div className="max-w-4xl mx-auto">
              <div className="flex gap-3 items-end rounded-3xl border bg-card p-2.5 shadow-[0_20px_50px_-30px_rgba(11,26,21,0.35)] transition-shadow focus-within:border-primary/40 focus-within:shadow-[0_24px_60px_-30px_rgba(4,120,87,0.45)]">
                <div className="flex-1 relative">
                  <Textarea
                    ref={textareaRef}
                    placeholder="Ask your AI co-founder anything..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isSending}
                    aria-label="Message your AI co-founder" className="min-h-[56px] max-h-[200px] resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 pr-4"
                  />
                </div>
                <Button
                  size="icon"
                  aria-label="Send message" className="press h-14 w-14 shrink-0 rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
                  onClick={handleSend}
                  disabled={isSending || !message.trim()}
                >
                  {isSending ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Press Enter to send, Shift + Enter for new line
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
