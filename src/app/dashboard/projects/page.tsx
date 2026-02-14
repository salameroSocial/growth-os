"use client";

import { useState, useEffect } from "react";
import { Briefcase, Plus, Clock, FileText, ChevronRight, Loader2, X, Calendar, TrendingUp, BarChart } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ProjectsPage() {
    const [projects, setProjects] = useState<any[]>([]);
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showProjectModal, setShowProjectModal] = useState(false);
    const [showLogModal, setShowLogModal] = useState(false);
    const [selectedProject, setSelectedProject] = useState<any>(null);
    const [submitting, setSubmitting] = useState(false);
    const [summaryMode, setSummaryMode] = useState<'DAILY' | 'MONTHLY'>('DAILY');

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        setLoading(true);
        try {
            const [pRes, lRes] = await Promise.all([
                fetch("/api/projects"),
                fetch("/api/projects/logs")
            ]);
            setProjects(await pRes.json());
            setLogs(await lRes.json());
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    async function handleAddProject(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitting(true);
        const formData = new FormData(e.currentTarget);
        try {
            const res = await fetch("/api/projects", {
                method: "POST",
                body: JSON.stringify({
                    name: formData.get("name"),
                    description: formData.get("description"),
                }),
            });
            if (res.ok) {
                setShowProjectModal(false);
                fetchData();
            }
        } catch (e) {
            console.error(e);
        } finally {
            setSubmitting(false);
        }
    }

    async function handleAddLog(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitting(true);
        const formData = new FormData(e.currentTarget);
        try {
            const res = await fetch("/api/projects/logs", {
                method: "POST",
                body: JSON.stringify({
                    projectId: formData.get("projectId"),
                    description: formData.get("description"),
                    hours: parseFloat(formData.get("hours") as string),
                    date: formData.get("date"),
                }),
            });
            if (res.ok) {
                setShowLogModal(false);
                fetchData();
            }
        } catch (e) {
            console.error(e);
        } finally {
            setSubmitting(false);
        }
    }

    const totalHours = logs.reduce((acc, log) => acc + log.hours, 0);

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-heading font-extrabold flex items-center gap-3">
                        <Briefcase className="text-blue-500 w-8 h-8" />
                        Gestión de Proyectos
                    </h2>
                    <p className="text-gray-400 mt-1">Control de tiempo y resúmenes de actividad profesional.</p>
                </div>
                <div className="flex gap-4 w-full sm:w-auto">
                    <button
                        onClick={() => setShowProjectModal(true)}
                        className="flex-1 sm:flex-none bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all border border-white/10"
                    >
                        <Plus className="w-5 h-5" />
                        Nuevo Proyecto
                    </button>
                    <button
                        onClick={() => setShowLogModal(true)}
                        className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20"
                    >
                        <Clock className="w-5 h-5" />
                        Registrar Horas
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card p-6 rounded-3xl border border-white/10 flex items-center gap-6">
                    <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center border border-blue-500/30">
                        <Clock className="w-7 h-7 text-blue-500" />
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Total Horas</p>
                        <p className="text-2xl font-black text-white">{totalHours}h</p>
                    </div>
                </div>
                <div className="glass-card p-6 rounded-3xl border border-white/10 flex items-center gap-6">
                    <div className="w-14 h-14 bg-emerald-500/20 rounded-2xl flex items-center justify-center border border-emerald-500/30">
                        <Briefcase className="w-7 h-7 text-emerald-500" />
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Proyectos Activos</p>
                        <p className="text-2xl font-black text-white">{projects.filter(p => p.status === 'ACTIVE').length}</p>
                    </div>
                </div>
                <div className="glass-card p-6 rounded-3xl border border-white/10 flex items-center gap-6">
                    <div className="w-14 h-14 bg-purple-500/20 rounded-2xl flex items-center justify-center border border-purple-500/30">
                        <TrendingUp className="w-7 h-7 text-purple-500" />
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Eficiencia</p>
                        <p className="text-2xl font-black text-white">94%</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Projects List */}
                <div className="lg:col-span-1 space-y-6">
                    <h3 className="text-xl font-bold flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        Mis Proyectos
                    </h3>
                    <div className="space-y-4">
                        {loading ? (
                            <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto py-10" />
                        ) : projects.length === 0 ? (
                            <div className="glass-card p-10 rounded-2xl border-dashed border-white/10 text-center">
                                <p className="text-gray-500 text-sm">No hay proyectos.</p>
                            </div>
                        ) : (
                            projects.map((p) => (
                                <div key={p.id} className="glass-card p-5 rounded-2xl border border-white/5 hover:border-blue-500/30 transition-all cursor-pointer group">
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="font-bold text-white group-hover:text-blue-400 transition-all">{p.name}</h4>
                                        <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold uppercase">Activo</span>
                                    </div>
                                    <p className="text-[11px] text-gray-500 line-clamp-2">{p.description}</p>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Logs & Summary */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold flex items-center gap-3">
                            <BarChart className="w-5 h-5 text-gray-400" />
                            Registro de Actividad
                        </h3>
                        <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
                            <button
                                onClick={() => setSummaryMode('DAILY')}
                                className={cn("px-4 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all", summaryMode === 'DAILY' ? "bg-blue-600 text-white" : "text-gray-500 hover:text-white")}
                            >
                                Diario
                            </button>
                            <button
                                onClick={() => setSummaryMode('MONTHLY')}
                                className={cn("px-4 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all", summaryMode === 'MONTHLY' ? "bg-blue-600 text-white" : "text-gray-500 hover:text-white")}
                            >
                                Mensual
                            </button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {loading ? (
                            <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto py-10" />
                        ) : logs.length === 0 ? (
                            <div className="glass-card p-20 rounded-3xl border-dashed border-white/10 text-center">
                                <p className="text-gray-500">No hay actividad registrada aún. ¡Empieza a ser productivo!</p>
                            </div>
                        ) : (
                            logs.map((log) => (
                                <div key={log.id} className="glass-card p-6 rounded-2xl border border-white/5 flex items-center justify-between group hover:bg-white/[0.02] transition-all">
                                    <div className="flex items-center gap-6">
                                        <div className="w-14 h-14 bg-white/5 rounded-xl flex flex-col items-center justify-center border border-white/10 text-blue-400">
                                            <span className="text-lg font-black">{log.hours}</span>
                                            <span className="text-[8px] uppercase font-bold text-gray-500">Horas</span>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-bold uppercase tracking-tighter">
                                                    {log.project_name}
                                                </span>
                                                <span className="text-[10px] text-gray-500 font-mono">{log.date}</span>
                                            </div>
                                            <p className="text-sm font-medium text-white group-hover:translate-x-1 transition-transform">{log.description}</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-gray-700 group-hover:text-blue-500 transition-all" />
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Project Modal */}
            {showProjectModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowProjectModal(false)} />
                    <div className="w-full max-w-lg h-full sm:h-auto overflow-y-auto glass-card p-6 sm:p-10 rounded-none sm:rounded-[2.5rem] relative z-10 border border-white/10 animate-in zoom-in duration-300">
                        <div className="flex justify-between items-center mb-10">
                            <h3 className="text-3xl font-heading font-extrabold flex items-center gap-4">
                                <Briefcase className="text-blue-500 w-8 h-8" />
                                Nuevo Proyecto
                            </h3>
                            <button onClick={() => setShowProjectModal(false)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleAddProject} className="space-y-8">
                            <div className="space-y-3">
                                <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Nombre</label>
                                <input name="name" required autoFocus placeholder="Ej: Rediseño Dashboard" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-medium" />
                            </div>
                            <div className="space-y-3">
                                <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Descripción</label>
                                <textarea name="description" placeholder="Objetivos y alcance del proyecto..." className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-medium min-h-[120px]" />
                            </div>
                            <button type="submit" disabled={submitting} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-2xl shadow-blue-600/30 text-base uppercase tracking-widest">
                                {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : "Crear Proyecto"}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Log Modal */}
            {showLogModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowLogModal(false)} />
                    <div className="w-full max-w-lg h-full sm:h-auto overflow-y-auto glass-card p-6 sm:p-10 rounded-none sm:rounded-[2.5rem] relative z-10 border border-white/10 animate-in zoom-in duration-300">
                        <div className="flex justify-between items-center mb-10">
                            <h3 className="text-3xl font-heading font-extrabold flex items-center gap-4">
                                <Clock className="text-emerald-500 w-8 h-8" />
                                Registrar Horas
                            </h3>
                            <button onClick={() => setShowLogModal(false)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleAddLog} className="space-y-6">
                            <div className="space-y-3">
                                <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Proyecto</label>
                                <select name="projectId" required className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-medium">
                                    <option value="" className="bg-[#0a0f1d]">Seleccionar proyecto...</option>
                                    {projects.map(p => <option key={p.id} value={p.id} className="bg-[#0a0f1d]">{p.name}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-3">
                                    <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Horas</label>
                                    <input name="hours" type="number" step="0.5" required placeholder="0" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-medium" />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Fecha</label>
                                    <input name="date" type="date" required defaultValue={new Date().toISOString().split('T')[0]} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-medium" />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Descripción</label>
                                <textarea name="description" required placeholder="¿Qué has hecho?" className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-medium min-h-[100px]" />
                            </div>
                            <button type="submit" disabled={submitting} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-2xl shadow-emerald-600/30 text-base uppercase tracking-widest mt-4">
                                {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : "Guardar Registro"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
