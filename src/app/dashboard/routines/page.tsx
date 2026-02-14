"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, CheckCircle2, Circle, AlertCircle, Plus, BrainCircuit, X, Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RoutinesPage() {
    const [routines, setRoutines] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchRoutines();
    }, []);

    async function fetchRoutines() {
        try {
            const res = await fetch("/api/routines");
            const data = await res.json();
            setRoutines(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    async function handleAddRoutine(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitting(true);
        const formData = new FormData(e.currentTarget);
        const routineData = {
            title: formData.get("title"),
            time: formData.get("time"),
        };

        try {
            const res = await fetch("/api/routines", {
                method: "POST",
                body: JSON.stringify(routineData),
            });
            if (res.ok) {
                // Notificar por Email
                fetch("/api/send-email", {
                    method: "POST",
                    body: JSON.stringify({
                        email: "notificacionesaplweb@gmail.com",
                        subject: "Nueva Rutina Establecida: " + routineData.title,
                        body: `Nueva rutina configurada: ${routineData.title}\nHora: ${routineData.time}\n\nLa disciplina es la clave.`
                    })
                });

                setShowModal(false);
                fetchRoutines();
            }
        } catch (e) {
            console.error(e);
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDeleteRoutine(id: string) {
        if (!confirm("¿Seguro que quieres eliminar esta rutina?")) return;
        try {
            await fetch(`/api/routines?id=${id}`, { method: 'DELETE' });
            fetchRoutines();
        } catch (e) {
            console.error(e);
        }
    }

    const completedCount = routines.filter(r => r.completed).length;

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-heading font-extrabold flex items-center gap-3">
                        <Calendar className="text-emerald-500 w-8 h-8" />
                        Rutinas & Hábitos
                    </h2>
                    <p className="text-gray-400 mt-1">Forjando la autodisciplina a través de la repetición.</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => setShowModal(true)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
                    >
                        <Plus className="w-5 h-5" />
                        Nueva Rutina
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-2 space-y-4">
                        {routines.length === 0 ? (
                            <div className="glass-card p-20 rounded-3xl border-dashed border-white/10 flex flex-col items-center justify-center text-center">
                                <p className="text-gray-500">No tienes rutinas activas. La disciplina empieza hoy.</p>
                            </div>
                        ) : (
                            routines.map((routine) => (
                                <div
                                    key={routine.id}
                                    className={cn(
                                        "glass-card p-6 rounded-2xl border border-white/5 transition-all flex items-center justify-between group",
                                        routine.completed ? "bg-emerald-500/5 border-emerald-500/20" : "hover:bg-white/5 hover:border-white/10"
                                    )}
                                >
                                    <div className="flex items-center gap-6">
                                        <div className={cn(
                                            "w-16 h-16 rounded-xl flex flex-col items-center justify-center border font-mono",
                                            routine.completed ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" : "bg-white/5 border-white/10 text-gray-500"
                                        )}>
                                            <Clock className="w-4 h-4 mb-1" />
                                            <span className="text-xs font-bold">{routine.time}</span>
                                        </div>
                                        <div>
                                            <h4 className={cn("text-lg font-bold transition-all", routine.completed ? "text-emerald-400 line-through opacity-70" : "text-white")}>
                                                {routine.title}
                                            </h4>
                                            <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-bold uppercase mt-1 inline-block">
                                                {routine.frequency || 'Diario'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => handleDeleteRoutine(routine.id)}
                                            className="p-2 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                        <div className={cn(
                                            "w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer",
                                            routine.completed ? "bg-emerald-500 border-emerald-500 text-white" : "border-white/20 hover:border-emerald-500"
                                        )}>
                                            {routine.completed && <CheckCircle2 className="w-5 h-5" />}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="lg:col-span-1 space-y-6">
                        <div className="glass-card p-8 rounded-3xl border border-white/10">
                            <h3 className="text-xl font-bold mb-6 text-center">Resumen del Día</h3>
                            <div className="flex flex-col items-center">
                                <div className="w-32 h-32 rounded-full border-8 border-white/5 flex items-center justify-center mb-6">
                                    <p className="text-4xl font-extrabold text-emerald-500">{completedCount}/{routines.length}</p>
                                </div>
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Completadas hoy</p>
                            </div>
                        </div>

                        <div className="bg-blue-600/10 border border-blue-500/20 p-6 rounded-2xl flex gap-4">
                            <AlertCircle className="w-6 h-6 text-blue-400 shrink-0" />
                            <div>
                                <p className="text-sm font-bold text-blue-100">Corteza Prefrontal</p>
                                <p className="text-xs text-blue-400/80 mt-1">La disciplina es lo que te llevará a ser Tech Lead. No falles hoy.</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Form */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setShowModal(false)}
                    />
                    <div className="w-full max-w-lg h-full sm:h-auto overflow-y-auto glass-card p-6 sm:p-10 rounded-none sm:rounded-[2.5rem] relative z-10 animate-in fade-in zoom-in duration-300 border border-white/10">
                        <div className="flex justify-between items-center mb-6 sm:mb-10">
                            <h3 className="text-3xl font-heading font-extrabold flex items-center gap-4">
                                <Calendar className="text-emerald-500 w-8 h-8" />
                                Nueva Rutina
                            </h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleAddRoutine} className="space-y-8">
                            <div className="space-y-3">
                                <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Nombre de la Rutina</label>
                                <input
                                    name="title"
                                    required
                                    autoFocus
                                    placeholder="Ej. Sesión de Deep Work"
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all placeholder:text-gray-600 font-medium"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Hora de Activación</label>
                                <input
                                    name="time"
                                    type="time"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all cursor-pointer"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-2xl shadow-emerald-600/30 disabled:opacity-50 text-base uppercase tracking-widest mt-4"
                            >
                                {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : "Establecer Rutina"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
