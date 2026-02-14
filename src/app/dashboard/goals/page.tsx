"use client";

import { useState, useEffect } from "react";
import { Target, Plus, Filter, MoreVertical, CheckCircle2, Clock, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function GoalsPage() {
    const [goals, setGoals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchGoals();
    }, []);

    async function fetchGoals() {
        try {
            const res = await fetch("/api/goals");
            const data = await res.json();
            setGoals(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    async function handleAddGoal(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitting(true);
        const formData = new FormData(e.currentTarget);
        const goalData = {
            title: formData.get("title"),
            category: formData.get("category"),
            target_date: formData.get("target_date"),
            progress: 0,
        };

        try {
            const res = await fetch("/api/goals", {
                method: "POST",
                body: JSON.stringify(goalData),
            });
            if (res.ok) {
                // Notificar por Email
                fetch("/api/send-email", {
                    method: "POST",
                    body: JSON.stringify({
                        email: "notificacionesaplweb@gmail.com",
                        subject: "Nueva Meta Fijada: " + goalData.title,
                        body: `Has fijado una nueva meta: ${goalData.title}\nCategoría: ${goalData.category}\nFecha objetivo: ${goalData.target_date}\n\n¡A por ello!`
                    })
                });

                setShowModal(false);
                fetchGoals();
            }
        } catch (e) {
            console.error(e);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-heading font-extrabold flex items-center gap-3">
                        <Target className="text-blue-500 w-8 h-8" />
                        Metas & Objetivos
                    </h2>
                    <p className="text-gray-400 mt-1">Lo que se mide, se mejora. No dejes nada a medias.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20"
                >
                    <Plus className="w-5 h-5" />
                    Nueva Meta
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {goals.length === 0 ? (
                        <div className="md:col-span-2 glass-card p-20 rounded-3xl border-dashed border-white/10 flex flex-col items-center justify-center text-center">
                            <p className="text-gray-500">No tienes metas aún. ¡Empieza a planificar tu futuro!</p>
                        </div>
                    ) : (
                        goals.map((goal) => (
                            <div key={goal.id} className="glass-card p-8 rounded-3xl border border-white/5 hover:border-white/10 transition-all group">
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500 bg-blue-500/10 px-2 py-1 rounded mb-2 inline-block">
                                            {goal.category}
                                        </span>
                                        <h3 className="text-xl font-bold tracking-tight">{goal.title}</h3>
                                    </div>
                                    <button className="text-gray-500 hover:text-white transition-colors">
                                        <MoreVertical className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex justify-between items-end">
                                        <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                                            <Clock className="w-3 h-3" />
                                            Vence: {goal.target_date}
                                        </div>
                                        <span className="text-sm font-mono font-bold text-white">{goal.progress}%</span>
                                    </div>
                                    <div className="w-full bg-white/5 h-3 rounded-full overflow-hidden p-0.5">
                                        <div
                                            className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(37,99,235,0.3)]"
                                            style={{ width: `${goal.progress}%` }}
                                        ></div>
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] text-gray-500 font-bold uppercase">Estado:</span>
                                        <span className={cn(
                                            "text-[10px] font-bold uppercase px-2 py-0.5 rounded",
                                            goal.status === 'COMPLETED' ? "bg-emerald-500/10 text-emerald-400" : "bg-blue-500/10 text-blue-400"
                                        )}>
                                            {goal.status}
                                        </span>
                                    </div>
                                    <button className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1 hover:text-emerald-300 transition-colors">
                                        Actualizar
                                        <CheckCircle2 className="w-3 h-3" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Modal Form */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm shadow-[inset_0_0_100px_rgba(0,0,0,0.8)]"
                        onClick={() => setShowModal(false)}
                    />
                    <div className="w-full max-w-lg h-full sm:h-auto overflow-y-auto glass-card p-6 sm:p-10 rounded-none sm:rounded-[2.5rem] relative z-10 animate-in fade-in zoom-in duration-300 border border-white/10">
                        <div className="flex justify-between items-center mb-6 sm:mb-10">
                            <h3 className="text-3xl font-heading font-extrabold flex items-center gap-4">
                                <Target className="text-blue-500 w-8 h-8" />
                                Nueva Meta
                            </h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleAddGoal} className="space-y-8">
                            <div className="space-y-3">
                                <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">¿Qué quieres lograr?</label>
                                <input
                                    name="title"
                                    required
                                    autoFocus
                                    placeholder="Ej. Dominar arquitecturas distribuidas"
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-gray-600 text-lg font-medium"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Ecosistema</label>
                                    <select
                                        name="category"
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="Personal">Personal</option>
                                        <option value="Finanzas">Finanzas</option>
                                        <option value="Arquitectura">Arquitectura</option>
                                        <option value="Tech Lead">Tech Lead</option>
                                    </select>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Deadline</label>
                                    <input
                                        name="target_date"
                                        type="date"
                                        required
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all cursor-pointer"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-2xl shadow-blue-600/30 disabled:opacity-50 text-base uppercase tracking-widest mt-4"
                            >
                                {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : "Fijar Objetivo"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
