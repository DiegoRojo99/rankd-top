
"use client";
import { useEffect, useState } from "react";
import { auth } from "@/lib/firebaseClient";
import { signOut } from "firebase/auth";

export function AuthNav() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <button className="btn btn-primary">Loading...</button>;
  if (!user) return <a href="/login" className="btn btn-primary">Login</a>;

  return (
    <div className="flex items-center gap-2">
      {/* 
      {user.photoURL && (
        <img
          src={user.photoURL}
          alt="Profile"
          className="w-8 h-8 rounded-full border border-stone-400"
        />
      )}
      <span className="font-medium text-stone-900">
        {user.email}
      </span> 
      */}
      <button onClick={() => signOut(auth)} className="btn btn-primary">
        Logout
      </button>
    </div>
  );
}
