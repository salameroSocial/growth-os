"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    BarChart3,
    Calendar,
    Target,
    BookOpen,
    Shield,
    Settings,
    LogOut,
    User,
    Bell,
    Search,
    LayoutDashboard,
    Utensils,
    Menu,
    X as CloseIcon,
    Briefcase
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const navItems = [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
        { id: "goals", label: "Metas", icon: Target, href: "/dashboard/goals" },
        { id: "routines", label: "Rutinas", icon: Calendar, href: "/dashboard/routines" },
        { id: "learning", label: "IA Aprender", icon: BookOpen, href: "/dashboard/learning" },
        { id: "nutrition", label: "IA Comida", icon: Utensils, href: "/dashboard/nutrition" },
        { id: "projects", label: "Proyectos", icon: Briefcase, href: "/dashboard/projects" },
        { id: "career", label: "Carrera", icon: BarChart3, href: "/dashboard/career" },
    ];

    return (
        <div className="flex min-h-screen bg-[#0a0f1d] text-white">
            {/* Sidebar Desktop */}
            <aside className={cn(
                "fixed inset-y-0 left-0 w-72 bg-white/5 border-r border-white/10 flex flex-col p-6 z-50 transition-transform lg:translate-x-0 lg:static",
                isSidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="flex items-center justify-between mb-10 px-2 lg:block">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600/20 rounded-xl flex items-center justify-center border border-blue-600/30">
                            <Shield className="w-6 h-6 text-blue-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-heading font-bold tracking-tight">Growth OS</h2>
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Secure Environment</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsSidebarOpen(false)}
                        className="lg:hidden p-2 hover:bg-white/5 rounded-lg"
                    >
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>

                <nav className="flex-1 space-y-2">
                    {navItems.map((item) => (
                        <Link
                            key={item.id}
                            href={item.href}
                            onClick={() => setIsSidebarOpen(false)}
                            className={cn(
                                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm group",
                                pathname === item.href
                                    ? "bg-blue-600/10 text-blue-400 border border-blue-600/20"
                                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                            )}
                        >
                            <item.icon className={cn(
                                "w-5 h-5 transition-transform group-hover:scale-110",
                                pathname === item.href ? "text-blue-400" : "text-gray-500 group-hover:text-blue-400"
                            )} />
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="mt-auto pt-6 border-t border-white/10 space-y-2">
                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-all text-sm">
                        <Settings className="w-5 h-5" />
                        Configuración
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400/80 hover:bg-red-500/10 hover:text-red-400 transition-all text-sm">
                        <LogOut className="w-5 h-5" />
                        Cerrar Sesión
                    </button>
                </div>
            </aside>

            {/* Overlay for mobile sidebar */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Main Content */}
            <main className="flex-1 flex flex-col relative min-h-0 min-w-0">
                {/* Header */}
                <header className="sticky top-0 h-20 border-b border-white/10 bg-[#0a0f1d]/50 backdrop-blur-md flex items-center justify-between px-4 lg:px-10 z-30">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="lg:hidden p-2 hover:bg-white/5 rounded-lg"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <div className="relative group w-40 md:w-96 hidden sm:block">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-blue-400 transition-colors" />
                            <input
                                type="text"
                                placeholder="Buscar..."
                                className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 lg:gap-6">
                        <button className="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 transition-all">
                            <Bell className="w-5 h-5 text-gray-400" />
                            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-blue-500 rounded-full border-2 border-[#0a0f1d]"></span>
                        </button>
                        <div className="h-8 w-px bg-white/10 hidden lg:block"></div>
                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold">Admin Growth</p>
                                <p className="text-[10px] text-blue-500 font-bold uppercase tracking-tighter">Plan Tech Lead</p>
                            </div>
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
                                <User className="w-6 h-6 text-white" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content Area */}
                <div className="p-4 lg:p-10 pb-24 lg:pb-10">
                    {children}
                </div>

                {/* Bottom Nav for Mobile */}
                <nav className="fixed bottom-0 inset-x-0 h-16 bg-white/5 backdrop-blur-xl border-t border-white/10 lg:hidden flex items-center justify-around px-2 z-50">
                    {navItems.slice(0, 6).map((item) => (
                        <Link
                            key={item.id}
                            href={item.href}
                            className={cn(
                                "flex flex-col items-center gap-1 p-2 rounded-xl transition-all",
                                pathname === item.href ? "text-blue-400" : "text-gray-500"
                            )}
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="text-[10px] font-bold uppercase tracking-tighter">{item.label}</span>
                        </Link>
                    ))}
                </nav>
            </main>
        </div>
    );
}
