import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/40 mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start gap-8">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Sparkles className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-semibold">AI Generator</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              AI-powered platform for creating videos, music, and visuals from text.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div className="space-y-3">
              <h4 className="font-semibold">Product</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link href="/#features" className="hover:text-foreground">Features</Link></li>
                <li><Link href="/generate" className="hover:text-foreground">Generate</Link></li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold">Resources</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link href="/#how-it-works" className="hover:text-foreground">How it works</Link></li>
                <li><Link href="/#examples" className="hover:text-foreground">Examples</Link></li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold">Info</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>Experimental project</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border/40 text-sm text-muted-foreground">
          <p>© 2026 AI Generator. Built as an experimental project.</p>
        </div>
      </div>
    </footer>
  );
}