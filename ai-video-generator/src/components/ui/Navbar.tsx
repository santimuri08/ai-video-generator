"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { href: "/#how-it-works", label: "Process" },
    { href: "/#features", label: "Features" },
    { href: "/#examples", label: "Examples" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/60 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-lg font-black uppercase tracking-tight">
              AI<span className="gold-text">.STUDIO</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-10">
            {links.map(function (link) {
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="hidden md:flex items-center">
            <Link href="/generate">
              <button className="group flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground font-bold uppercase text-xs tracking-wider hover:bg-primary/90 transition-all">
                Get Started
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </Link>
          </div>

          <button
            onClick={function () {
              setIsOpen(!isOpen);
            }}
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-full hover:bg-accent"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        className={cn(
          "md:hidden overflow-hidden transition-all duration-300 border-t border-border/40",
          isOpen ? "max-h-96" : "max-h-0 border-t-0"
        )}
      >
        <div className="px-4 py-4 space-y-1 bg-background">
          {links.map(function (link) {
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={function () {
                  setIsOpen(false);
                }}
                className="block px-3 py-3 text-sm font-bold uppercase tracking-widest hover:bg-accent rounded-lg"
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/generate"
            onClick={function () {
              setIsOpen(false);
            }}
          >
            <button className="w-full mt-3 flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-primary-foreground font-bold uppercase text-sm tracking-wider">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </button>
          </Link>
        </div>
      </div>
    </nav>
  );
}