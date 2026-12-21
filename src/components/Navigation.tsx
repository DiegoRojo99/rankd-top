'use client';

import { ListOrdered, Search, Menu, X } from "lucide-react";
import Link from "next/link";
import { AuthNav } from "./AuthNav";
import { useState } from "react";

export function Navigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="glass border-b-2 border-stone-950 bg-cream sticky top-0 z-50">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl py-2">
        <div className="flex items-center justify-between h-14 md:h-16">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-orange-500 rounded-lg border-2 border-stone-950 shadow-hard-sm flex items-center justify-center">
              <ListOrdered className="w-4 h-4 md:w-5 md:h-5 text-white" />
            </div>
            <span className="font-heading text-lg md:text-xl font-bold text-stone-950">Rankd</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              href="/browse" 
              className="flex items-center gap-1 text-stone-600 hover:text-stone-950 transition-colors"
            >
              <Search className="w-4 h-4" />
              Browse Lists
            </Link>
          </div>
          
          <div className="hidden md:block">
            <AuthNav />
          </div>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-stone-950 hover:bg-stone-100 rounded-lg transition-colors"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div id="mobile-menu" className="md:hidden py-4 border-t border-stone-200 mt-2">
            <div className="space-y-4">
              <Link 
                href="/browse"
                className="flex items-center gap-2 text-stone-700 hover:text-stone-950 transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Search className="w-4 h-4" />
                Browse Lists
              </Link>
              <Link 
                href="/my-lists"
                className="flex items-center gap-2 text-stone-700 hover:text-stone-950 transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <ListOrdered className="w-4 h-4" />
                My Lists
              </Link>
              <AuthNav onNavigate={() => setIsMobileMenuOpen(false)} />
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}