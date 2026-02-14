"use client";

import { Target, Calendar, BookOpen, TrendingUp, Plus, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
    const stats = [
        { label: "Metas Activas", value: "12", icon: Target, color: "text-blue-400", bg: "bg-blue-400/10" },
        { label: "Rutinas Hoy", value: "8/10", icon: Calendar, color: "text-emerald-400", bg: "bg-emerald-400/10" },
        { label: "Temas CI/CD", value: "45", icon: BookOpen, color: "text-amber-400", bg: "bg-amber-400/10" },
        { label: "Progreso Road", value: "68%", icon: TrendingUp, color: "text-purple-400", bg: "bg-purple-400/10" },
    ];

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Welcome Banner */}
            <section className="relative overflow-hidden rounded-3xl p-10 bg-gradient-to-br from-blue-600 to-indigo-800 shadow-2xl shadow-blue-500/20">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-white/10 skew-x-12 translate-x-1/2"></div>
                <div className="relative z-10 w-2/3">
                    <h1 className="text-4xl font-heading font-extrabold mb-3">¡Hola de nuevo, Líder!</h1>
                    <p className="text-blue-100 text-lg opacity-90 leading-relaxed">
                        Hoy es un gran día para mejorar tu corteza prefrontal. Tienes 2 rutinas críticas pendientes y un nuevo tema de CI/CD esperándote.
                    </p>
                    <button className="mt-8 bg-white text-blue-700 px-6 py-3 rounded-xl font-bold hover:shadow-xl transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2">
                        Ver Plan del Día
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </section>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="glass-card p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all group">
                        <div className="flex items-center justify-between mb-4">
                            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", stat.bg)}>
                                <stat.icon className={cn("w-6 h-6", stat.color)} />
                            </div>
                            <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Growth</span>
                        </div>
                        <p className="text-3xl font-heading font-bold mb-1 tracking-tight">{stat.value}</p>
                        <p className="text-sm text-gray-400 font-medium">{stat.label}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Goals Quick View */}
                <div className="glass-card p-8 rounded-2xl">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xl font-heading font-bold">Metas Críticas</h3>
                        <button className="text-blue-400 text-sm font-bold flex items-center gap-1 hover:text-blue-300 transition-colors">
                            <Plus className="w-4 h-4" />
                            Nueva Meta
                        </button>
                    </div>
                    <div className="space-y-4">
                        {[
                            { title: "Leer más (2 libros/mes)", progress: 45, color: "bg-blue-500" },
                            { title: "Gestión de Finanzas", progress: 75, color: "bg-emerald-500" },
                            { title: "Ruta Tech Lead", progress: 30, color: "bg-purple-500" },
                        ].map((goal, i) => (
                            <div key={i} className="bg-white/5 p-5 rounded-xl border border-white/5 hover:bg-white/10 transition-all cursor-pointer">
                                <div className="flex justify-between mb-3">
                                    <span className="font-bold text-sm tracking-tight">{goal.title}</span>
                                    <span className="text-xs font-mono text-gray-500">{goal.progress}%</span>
                                </div>
                                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                                    <div className={cn("h-full transition-all duration-1000", goal.color)} style={{ width: `${goal.progress}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Routines Quick View */}
                <div className="glass-card p-8 rounded-2xl">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xl font-heading font-bold">Próximas Rutinas</h3>
                        <span className="text-xs bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full font-bold">Hoy</span>
                    </div>
                    <div className="space-y-4">
                        {[
                            { time: "14:40", title: "Rellenar Zoho", status: "PENDIENTE" },
                            { time: "18:00", title: "Ducha Fría", status: "PENDIENTE" },
                            { time: "22:00", title: "Revisar Cuentas", status: "PENDIENTE" },
                        ].map((routine, i) => (
                            <div key={i} className="flex items-center gap-6 p-4 rounded-xl hover:bg-white/5 transition-all group border border-transparent hover:border-white/5">
                                <span className="text-lg font-mono font-bold text-blue-400">{routine.time}</span>
                                <div className="flex-1">
                                    <p className="font-bold text-sm">{routine.title}</p>
                                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tighter">Corteza Prefrontal +1</p>
                                </div>
                                <div className="w-3 h-3 rounded-full border-2 border-white/20 group-hover:border-blue-500 transition-colors"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
