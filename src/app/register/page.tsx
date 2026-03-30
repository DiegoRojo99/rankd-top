
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebaseClient";
import { createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const username = (form.elements.namedItem("username") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: username });
      const idToken = await cred.user.getIdToken();
      await fetch("/api/auth/upsert-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      const idToken = await cred.user.getIdToken();
      await fetch("/api/auth/upsert-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Google sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-cream">
      <div className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-8 shadow-lg">
        <h1 className="mb-6 text-2xl font-bold text-stone-900 text-center">Create your Rankd account</h1>
        <form className="flex flex-col gap-4" onSubmit={handleRegister}>
          <div>
            <label className="block text-stone-700 mb-1">Email</label>
            <input name="email" type="email" required className="w-full rounded border border-stone-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
          </div>
          <div>
            <label className="block text-stone-700 mb-1">Username</label>
            <input name="username" type="text" required className="w-full rounded border border-stone-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
          </div>
          <div>
            <label className="block text-stone-700 mb-1">Password</label>
            <input name="password" type="password" required className="w-full rounded border border-stone-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400" />
          </div>
          <button type="submit" className="w-full rounded bg-orange-500 py-2 font-semibold text-white hover:bg-orange-600 transition" disabled={loading}>{loading ? "Registering..." : "Register"}</button>
        </form>
        <div className="my-6 flex items-center gap-2">
          <div className="flex-1 h-px bg-stone-200" />
          <span className="text-xs text-stone-400">OR</span>
          <div className="flex-1 h-px bg-stone-200" />
        </div>
        <button onClick={handleGoogle} className="w-full flex items-center justify-center gap-2 rounded border border-stone-300 bg-white py-2 font-semibold text-stone-700 hover:bg-stone-50 transition" disabled={loading}>
          <svg className="w-5 h-5" viewBox="0 0 48 48"><g><path fill="#4285F4" d="M24 9.5c3.54 0 6.7 1.22 9.19 3.23l6.85-6.85C35.64 2.7 30.21 0 24 0 14.82 0 6.71 5.82 2.69 14.09l7.98 6.2C12.13 13.13 17.57 9.5 24 9.5z"/><path fill="#34A853" d="M46.1 24.55c0-1.64-.15-3.22-.42-4.74H24v9.01h12.42c-.54 2.9-2.18 5.36-4.65 7.03l7.19 5.59C43.93 37.13 46.1 31.3 46.1 24.55z"/><path fill="#FBBC05" d="M10.67 28.29c-1.02-2.97-1.02-6.16 0-9.13l-7.98-6.2C.64 17.09 0 20.45 0 24c0 3.55.64 6.91 1.77 10.04l7.98-6.2z"/><path fill="#EA4335" d="M24 48c6.21 0 11.64-2.05 15.53-5.57l-7.19-5.59c-2.01 1.35-4.59 2.15-8.34 2.15-6.43 0-11.87-3.63-13.33-8.79l-7.98 6.2C6.71 42.18 14.82 48 24 48z"/><path fill="none" d="M0 0h48v48H0z"/></g></svg>
          Sign up with Google
        </button>
        {error && <p className="mt-4 text-center text-red-600">{error}</p>}
        <p className="mt-6 text-center text-sm text-stone-600">
          Already have an account?{' '}
          <a href="/login" className="text-orange-600 hover:underline">Login</a>
        </p>
      </div>
    </div>
  );
}
