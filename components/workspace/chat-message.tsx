"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Bot, User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  isStreaming?: boolean;
}

export function ChatMessage({ role, content, timestamp, isStreaming }: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <div className={cn("forge-rise flex gap-3 sm:gap-4 py-4 px-4 sm:px-6", isUser ? "flex-row-reverse" : "")}>
      <Avatar className="h-8 w-8 shrink-0">
        {isUser ? (
          <>
            <AvatarImage src="/placeholder-user.jpg" alt="User" />
            <AvatarFallback className="bg-secondary text-secondary-foreground">
              <User className="h-4 w-4" />
            </AvatarFallback>
          </>
        ) : (
          <AvatarFallback className="bg-gradient-to-br from-emerald-700 to-teal-500 shadow-[0_6px_14px_-6px_rgba(4,120,87,0.8)]">
            <Bot className="h-4 w-4 text-white" />
          </AvatarFallback>
        )}
      </Avatar>
      
      <div className={cn("flex-1 space-y-2 max-w-3xl", isUser && "flex flex-col items-end")}>
        <div className={cn("text-xs font-medium text-muted-foreground mb-1")}>
          {isUser ? "You" : "AI Co-Founder"}
        </div>
        
        <div className={cn("w-full", isUser && "flex justify-end")}>
          {isUser ? (
            <div className="inline-block rounded-2xl rounded-tr-md px-4 py-3 bg-primary text-primary-foreground max-w-[85%] shadow-[0_10px_24px_-14px_rgba(4,120,87,0.8)]">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none rounded-2xl rounded-tl-md border bg-card px-5 py-4 shadow-[0_10px_30px_-24px_rgba(11,26,21,0.4)]">
              <ReactMarkdown
                components={{
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || "");
                    return !inline && match ? (
                      <SyntaxHighlighter
                        style={oneDark}
                        language={match[1]}
                        PreTag="div"
                        className="rounded-xl"
                        {...props}
                      >
                        {String(children).replace(/\n$/, "")}
                      </SyntaxHighlighter>
                    ) : (
                      <code className="bg-accent text-accent-foreground px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
                        {children}
                      </code>
                    );
                  },
                  p: ({ children }) => <p className="mb-4 last:mb-0 leading-7 text-foreground/85">{children}</p>,
                  ul: ({ children }) => <ul className="mb-4 ml-6 list-disc space-y-2">{children}</ul>,
                  ol: ({ children }) => <ol className="mb-4 ml-6 list-decimal space-y-2">{children}</ol>,
                  li: ({ children }) => <li className="leading-7">{children}</li>,
                  h1: ({ children }) => <h1 className="text-2xl font-bold mb-4">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-xl font-bold mb-3">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-lg font-bold mb-2">{children}</h3>,
                  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-primary pl-4 italic my-4 text-muted-foreground">
                      {children}
                    </blockquote>
                  ),
                }}
              >
                {content}
              </ReactMarkdown>
              {isStreaming && (
                <span className="inline-block w-2 h-4 rounded-sm bg-ember animate-pulse ml-1 align-middle" />
              )}
            </div>
          )}
        </div>
        
        {timestamp && (
          <p className="text-xs text-muted-foreground/70">{timestamp}</p>
        )}
      </div>
    </div>
  );
}
