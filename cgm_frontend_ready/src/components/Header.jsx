import React from "react";
import { FaSun, FaMoon } from "react-icons/fa";
import { UserButton, useUser } from "@clerk/clerk-react"; // 🟩 Added


export default function Header({ dark, setDark }) {
  const { user } = useUser();
  return (
    <header className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold neon-title leading-tight">
          CGM Health Predictor
        </h1>
        <p className="text-sm text-[color:var(--muted)] mt-1">Personalized glucose trend forecasting & insulin decision helper</p>
      </div>

      <div className="flex items-center gap-4">
        {/* 🟩 Dynamic user info with Clerk */}
        {user && (
          <div className="hidden sm:flex items-center gap-3 bg-white/60 dark:bg-white/3 glass-card rounded-xl p-2 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
            <UserButton afterSignOutUrl="/" />
            <div className="text-sm font-medium dark:text-white">
              {user.firstName} {user.lastName}
            </div>
          </div>
        )}

        <button
          onClick={() => setDark(!dark)}
          className="p-2 rounded-xl glass-card hover:scale-105 transition-transform shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700"
          aria-label="Toggle theme"
        >
          {dark ? <FaSun className="text-yellow-300" /> : <FaMoon className="text-indigo-400" />}
        </button>
      </div>
    </header>
  );
}
