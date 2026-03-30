
"use client";
import { useUser } from "@/context/UserContext";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebaseClient";
import { Plus, User, Search } from "lucide-react";
import Link from "next/link";

export function AuthNav() {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <button className="btn-brutal bg-orange-500 text-white">
        Loading...
      </button>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-3">
        <Link 
          href="/browse"
          className="text-stone-600 hover:text-stone-950 transition-colors md:hidden"
        >
          <Search className="w-5 h-5" />
        </Link>
        <Link 
          href="/login" 
          className="btn-brutal bg-orange-500 text-white"
        >
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {/* Browse Lists (mobile) */}
      <Link 
        href="/browse"
        className="text-stone-600 hover:text-stone-950 transition-colors md:hidden"
      >
        <Search className="w-5 h-5" />
      </Link>

      {/* My Lists Link */}
      <Link 
        href="/my-lists"
        className="text-stone-950 hover:text-orange-500 font-medium hidden sm:block"
      >
        My Lists
      </Link>

      {/* User Menu */}
      <div className="flex items-center gap-2">
        {user.image && (
          <img
            src={user.image}
            alt="Profile"
            className="w-8 h-8 rounded-full border-2 border-stone-950"
          />
        )}
        <span className="font-medium text-stone-900 hidden sm:block">
          {user.username}
        </span>
        <button 
          onClick={() => signOut(auth)} 
          className="btn-brutal bg-stone-200 text-stone-950"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
