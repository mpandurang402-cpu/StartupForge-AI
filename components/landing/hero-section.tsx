"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { HeroBlueprint } from "@/components/landing/hero-blueprint";

const words = ["validate", "research", "architect", "plan", "iterate"];

export function HeroSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % words.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-background">
      {/* Gradient orbs */}
      <div aria-hidden="true" className="float-slow absolute top-[8%] right-[6%] w-[520px] h-[520px] bg-emerald-400/20 rounded-full blur-3xl" />
      <div aria-hidden="true" className="absolute bottom-[4%] left-[8%] w-[360px] h-[360px] bg-amber-300/15 rounded-full blur-3xl" />
      
      {/* Subtle grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
      
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12 py-32 lg:py-36 grid lg:grid-cols-[1.15fr_0.85fr] gap-14 lg:gap-10 items-center">
        <div>
        {/* Main headline */}
        <div className="mb-9">
          <h1 
            className={`font-display text-[clamp(2.5rem,5.4vw,5rem)] font-normal leading-[1.02] tracking-tight transition-all duration-1000 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <span className="block text-foreground">Transform your idea</span>
            <span className="block text-foreground">
              to{" "}
              <span className="relative inline-block">
                <span 
                  key={wordIndex}
                  aria-hidden="true" className="inline-flex italic text-primary"
                >
                  {words[wordIndex].split("").map((char, i) => (
                    <span
                      key={`${wordIndex}-${i}`}
                      className="inline-block animate-char-in"
                      style={{
                        animationDelay: `${i * 50}ms`,
                      }}
                    >
                      {char}
                    </span>
                  ))}
                </span>
                <span className="sr-only">validate, research, architect, plan and iterate</span>
                <span aria-hidden="true" className="absolute -bottom-1 left-0 right-0 h-2.5 bg-gradient-to-r from-emerald-300/70 to-teal-200/40 -z-10" />
              </span>
            </span>
          </h1>
        </div>
        
        {/* Description */}
        <div className="flex flex-col gap-9 max-w-xl">
          <p 
            className={`text-lg lg:text-xl text-muted-foreground leading-relaxed transition-all duration-700 delay-200 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            From idea to MVP blueprint in minutes. Market research, architecture, and roadmap—all in one AI workspace.
          </p>
          
          {/* CTAs */}
          <div 
            className={`flex flex-col sm:flex-row items-start gap-4 transition-all duration-700 delay-300 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <Button 
              size="lg" 
              className="press bg-primary text-primary-foreground hover:bg-primary/90 px-8 h-14 text-base rounded-full group shadow-[0_14px_30px_-12px_rgba(4,120,87,0.8)]"
              asChild
            >
              <Link href="/sign-up">
                Start free project
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="press h-14 px-8 text-base rounded-full bg-card/60 hover:bg-card"
              asChild
            >
              <Link href="#features">See how it works</Link>
            </Button>
          </div>
        </div>
        </div>

        <HeroBlueprint />
      </div>
    </section>
  );
}
