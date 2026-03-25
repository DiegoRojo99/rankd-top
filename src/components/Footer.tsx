'use client';

import { ListOrdered } from "lucide-react";

export function Footer() {
  return (
    <footer className="py-8 bg-stone-950 text-stone-400">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <ListOrdered className="w-4 h-4 text-white" />
            </div>
            <span className="font-heading text-lg font-bold text-white">Rankd</span>
          </div>
          <p className="text-sm">
            © {new Date().getFullYear()} Rankd. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}