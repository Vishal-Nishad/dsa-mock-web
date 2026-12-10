
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import type { LucideIcon } from "lucide-react";

import {
  BrainCircuit,
  LayoutDashboard,
  LibraryBig,
  Code2,
  ClipboardList,
  ChartNoAxesCombined,
  Menu,
  X,
  LogOut,
} from "lucide-react";

import { useAuth } from "../../features/auth/hooks/useAuth";

interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
  end?: boolean;
}

const navigationItems: NavigationItem[] = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard, end: true },
  { label: "Collections", path: "/collections", icon: LibraryBig },
  { label: "Questions", path: "/questions", icon: Code2 },
  { label: "Mock Interview", path: "/mocks", icon: ClipboardList },
  { label: "Progress", path: "/progress", icon: ChartNoAxesCombined },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500">
          <BrainCircuit size={24} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white">DSA Arena</h1>
          <p className="text-xs text-slate-500">Master your interviews</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-7">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-indigo-500/15 text-indigo-400"
                      : "text-slate-400 hover:bg-white/5 hover:text-white",
                  ].join(" ")
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.path === "/mocks" && (
                  <span className="ml-auto rounded-md bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                    Practice
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-xl bg-slate-800/70 p-4">
          <p className="text-sm font-semibold text-white">Consistency wins.</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Practice regularly and improve one problem at a time.
          </p>
        </div>
        <p className="mt-5 px-2 text-xs text-slate-600">DSA Arena · Version 1.0</p>
      </div>
    </div>
  );
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const currentPage =
    navigationItems.find((item) =>
      item.end
        ? location.pathname === item.path
        : location.pathname.startsWith(item.path),
    )?.label ?? "Dashboard";

  const initials = [
    user?.first_name?.[0],
    user?.last_name?.[0],
  ]
    .filter(Boolean)
    .join("")
    .toUpperCase() || user?.email?.[0]?.toUpperCase() || "U";

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#090d18] text-slate-200">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 bg-[#0d1322] lg:block">
        <Sidebar />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-[#0d1322] shadow-2xl">
            <button
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-6 z-10 rounded-lg p-2 text-slate-400 hover:bg-white/10"
            >
              <X size={20} />
            </button>
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-white/10 bg-[#090d18]/90 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-semibold text-white">{currentPage}</h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Your personal interview preparation workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-400 sm:block">
              {user?.first_name || user?.email}
            </span>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 text-sm font-semibold text-indigo-300">
              {initials}
            </div>

            <button
              onClick={() => void handleLogout()}
              className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-400 transition hover:border-red-500/30 hover:text-red-300"
              title="Sign out"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
