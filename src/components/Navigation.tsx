'use client';

import { ListOrdered, Search } from "lucide-react";
import Link from "next/link";
import { AuthNav } from "./AuthNav";

export function Navigation() {
  return (
    <nav className="glass border-b-2 border-stone-950 bg-cream">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl py-2">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-orange-500 rounded-lg border-2 border-stone-950 shadow-hard-sm flex items-center justify-center">
              <ListOrdered className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading text-xl font-bold text-stone-950">Rankd</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-6">
            <Link 
              href="/browse" 
              className="flex items-center gap-1 text-stone-600 hover:text-stone-950 transition-colors"
            >
              <Search className="w-4 h-4" />
              Browse Lists
            </Link>
          </div>
          
          <div className="flex items-center gap-3">
            <AuthNav />
          </div>
        </div>
      </div>
    </nav>
  );
}