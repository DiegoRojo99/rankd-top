
"use client";
import { useUser } from "@/context/UserContext";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebaseClient";
import Link from "next/link";

export function AuthNav({ onNavigate }: { onNavigate?: () => void }) {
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
      <Link 
        href="/login" 
        onClick={onNavigate}
        className="btn-brutal bg-orange-500 text-white text-sm px-3 py-1 md:px-4 md:py-2"
      >
        Login
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-1 md:gap-3">
      {/* My Lists Link - Desktop only, mobile in hamburger menu */}
      <Link 
        href="/my-lists"
        className="text-stone-950 hover:text-orange-500 font-medium hidden md:block"
      >
        My Lists
      </Link>

      {/* User Menu */}
      <div className="flex items-center gap-1 md:gap-2">
        {user.image && (
          <img
            src={user.image}
            alt="Profile"
            className="w-7 h-7 md:w-8 md:h-8 rounded-full border-2 border-stone-950"
          />
        )}
        <span className="font-medium text-stone-900 hidden xl:block max-w-[100px] truncate">
          {user.username}
        </span>
        <button 
          onClick={() => { signOut(auth); onNavigate?.(); }}
          className="btn-brutal bg-stone-200 text-stone-950 text-sm px-3 py-1 md:px-4 md:py-2"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
