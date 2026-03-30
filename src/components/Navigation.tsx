'use client';

import { ListOrdered } from "lucide-react";
import { AuthNav } from "./AuthNav";

export function Navigation() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b-2 border-stone-950 bg-cream">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl py-2">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-orange-500 rounded-lg border-2 border-stone-950 shadow-hard-sm flex items-center justify-center">
              <ListOrdered className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading text-xl font-bold text-stone-950">Rankd</span>
          </div>
          <div className="flex items-center gap-3">
            <AuthNav />
          </div>
        </div>
      </div>
    </nav>
  );
}