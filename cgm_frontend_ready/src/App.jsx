import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { SignedIn, SignedOut, SignInButton } from "@clerk/clerk-react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import CGMData from "./pages/CGMData";
import Logs from "./pages/Logs";
import Profile from "./pages/Profile";
import Analysis from "./pages/Analysis";
import toast, {Toaster } from "react-hot-toast";

export default function App() {
  const [dark, setDark] = useState(() => {
    try {
      const stored = localStorage.getItem("theme");
      if (stored) return stored === "dark";
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });
  // --- HIGHLIGHT: Add this state to App.jsx ---
  // This state will be shared with all pages that need it.
  // We use localStorage to remember the details.
  const [apiEndpoint, setApiEndpoint] = useState(() => localStorage.getItem("NIGHTSCOUT_URL") || "");
  const [apiSecret, setApiSecret] = useState(() => localStorage.getItem("NIGHTSCOUT_SECRET") || "");

  // --- HIGHLIGHT: Create setters that also save to localStorage ---
  const handleSetApiEndpoint = (value) => {
    setApiEndpoint(value);
    localStorage.setItem("NIGHTSCOUT_URL", value);
  };

  const handleSetApiSecret = (value) => {
    setApiSecret(value);
    localStorage.setItem("NIGHTSCOUT_SECRET", value);
  };
  
  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [dark]);

  return (
    <div className="min-h-screen flex bg-[color:var(--bg)] transition-colors duration-300">
      {/* <SignedIn> */}
      <Sidebar dark={dark} setDark={setDark} />
      <div className="flex-1 p-6 lg:p-10">
        <Header dark={dark} setDark={setDark} />
        <main className="mt-6">
          <Toaster position="top-center" reverseOrder={false} />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/cgm" element={<CGMData 
              apiEndpoint={apiEndpoint} 
              apiSecret={apiSecret} /> } />
            <Route path="/logs" element={<Logs 
              apiEndpoint={apiEndpoint} 
              apiSecret={apiSecret}
              setApiEndpoint={handleSetApiEndpoint}
              setApiSecret={handleSetApiSecret}/>} />
            <Route path="/analysis" element={<Analysis 
              apiEndpoint={apiEndpoint} 
              apiSecret={apiSecret}
              setApiEndpoint={handleSetApiEndpoint}
              setApiSecret={handleSetApiSecret}/>} />
            <Route path="/profile" element={<Profile 
              apiEndpoint={apiEndpoint} 
              apiSecret={apiSecret}
              setApiEndpoint={handleSetApiEndpoint}
              setApiSecret={handleSetApiSecret}/>} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
      {/* </SignedIn> */}
      {/* 🟩 Show sign-in screen if not signed in */}
      {/* <SignedOut>
          <div className="flex flex-col items-center justify-center w-full h-screen text-center">
          <h1 className="text-3xl font-bold text-black dark:text-white mb-4">Welcome to CGM Sync</h1>
          <p className="text-gray-500 mb-6">Sign in to continue to your dashboard</p>
          <SignInButton mode="modal">
            <button className="px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all text-white shadow-lg disabled:from-gray-400 disabled:to-gray-500">
              Sign In with Clerk
            </button>
          </SignInButton>
        </div>
      </SignedOut> */}
    </div>
  );
}
