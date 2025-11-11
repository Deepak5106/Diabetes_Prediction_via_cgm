import React from "react";
import { NavLink } from "react-router-dom";
import { FaHeartbeat, FaClipboardList, FaFlask, FaUserCircle, FaChartLine } from "react-icons/fa";

function Icon({ children }) {
  return <span className="w-8 h-8 inline-flex items-center justify-center rounded-md text-white bg-gradient-to-tr from-primary to-accent shadow-neon-sm">{children}</span>
}
// The component now accepts a `cgmStatus` prop.
// We provide a default value of "Disconnected" for safety.
export default function Sidebar({ dark, cgmStatus="Disconnected" }) {
  const links = [
    { to: "/", label: "Dashboard", icon: <FaHeartbeat /> },
    { to: "/cgm", label: "CGM Data", icon: <FaFlask /> },
    { to: "/logs", label: "Logs", icon: <FaClipboardList /> },
    { to: "/analysis", label: "Analysis", icon: <FaChartLine /> },
    { to: "/profile", label: "Profile", icon: <FaUserCircle /> }
  ];

// --- Logic to determine status display based on the prop ---
  const getStatusDetails = () => {
    switch (cgmStatus) {
      case "Connected":
        return {
          color: "text-green-500", // Using a standard color for "Connected"
          text: "Realtime",
          subtext: "CGM sync active",
          pulse: false,
        };
      case "Connecting":
        return {
          color: "text-amber-500",
          text: "Connecting...",
          subtext: "Awaiting connection",
          pulse: true,
        };
      case "Error":
        return {
          color: "text-red-500",
          text: "Error",
          subtext: "Connection failed",
          pulse: false,
        };
      case "Disconnected":
      default:
        return {
          color: "text-gray-400 dark:text-gray-500",
          text: "Inactive",
          subtext: "No CGM connected",
          pulse: false,
        };
    }
  };

  const statusDetails = getStatusDetails();

  return (
    <aside className="w-80 hidden md:flex flex-col gap-6 p-6 bg-gradient-to-b from-white to-[rgba(245,247,255,0.6)] dark:from-[#071127] dark:to-[#091025] glass-card rounded-tr-2xl rounded-br-2xl shadow-md">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-gradient-to-br from-primary to-accent shadow-md">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M12 21s8-4.5 8-10a8 8 0 10-16 0c0 5.5 8 10 8 10z" fill="white" opacity="0.9"/>
          </svg> 
        </div>
        <div>
          <h3 className="font-semibold neon-title text-lg">CGM Sync</h3>
          <p className="text-sm text-[color:var(--muted)]">Predictor Dashboard</p>
        </div>
      </div>

      <nav className="flex-1 mt-4 space-y-1">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              "group flex items-center gap-3 p-3 rounded-lg transition-all " +
              (isActive
                ? "bg-gradient-to-r from-primary/20 to-accent/10 ring-1 ring-primary/20 shadow"
                : "hover:bg-white/40 dark:hover:bg-white/3")
            }
          >
            <Icon>{l.icon}</Icon>
            <span className="text-sm font-medium dark:text-white">{l.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto">
        <div className="text-xs text-[color:var(--muted)] px-1">Status</div>
        <div className="mt-2 flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold dark:text-white">{statusDetails.text}</div>
            <div className="text-xs text-[color:var(--muted)]">{statusDetails.subtext}</div>
          </div>
          <div className={`text-sm font-semibold ${statusDetails.color} ${statusDetails.pulse ? 'animate-pulse' : ''}`}>●</div>
          {/* <div className="text-sm text-neon font-semibold">●</div> */}
        </div>
      </div>
    </aside>
  );
}
