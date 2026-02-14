"use client";

import { useState, useEffect } from "react";
import { Briefcase, ChevronRight, CheckCircle2, Circle, Star, Award, Zap, Plus, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CareerPage() {
    const [milestones, setMilestones] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchMilestones();
    }, []);

    async function fetchMilestones() {
        try {
            const res = await fetch("/api/career");
            const data = await res.json();
            setMilestones(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    async function handleAddMilestone(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitting(true);
        const formData = new FormData(e.currentTarget);
        const milestoneData = {
            title: formData.get("title"),
            description: formData.get("description"),
            type: formData.get("type"),
            status: "PENDING"
        };

        try {
            const res = await fetch("/api/career", {
                method: "POST",
                body: JSON.stringify(milestoneData),
            });
            if (res.ok) {
                // Notificar por Email
                fetch("/api/send-email", {
                    method: "POST",
                    body: JSON.stringify({
                        email: "notificacionesaplweb@gmail.com",
                        subject: "Nuevo Hito en tu Ruta Tech Lead: " + milestoneData.title,
                        body: `Hito añadido: ${milestoneData.title}\nTipo: ${milestoneData.type}\nDescripción: ${milestoneData.description}\n\nSigues avanzando hacia la excelencia.`
                    })
                });

                setShowModal(false);
                fetchMilestones();
            }
        } catch (e) {
            console.error(e);
        } finally {
            setSubmitting(false);
        }
    }

    async function toggleStatus(id: string, currentStatus: string) {
        const newStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
        const completed_at = newStatus === 'COMPLETED' ? new Date().toISOString() : null;
        try {
            await fetch("/api/career", {
                method: "PATCH",
                body: JSON.stringify({ id, status: newStatus, completed_at }),
            });
            fetchMilestones();
        } catch (e) {
            console.error(e);
        }
    }

    const completedCount = milestones.filter(m => m.status === 'COMPLETED').length;
    const progress = milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : 0;

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-heading font-extrabold flex items-center gap-3">
                        <Briefcase className="text-orange-500 w-8 h-8" />
                        Ruta a Tech Lead
                    </h2>
                    <p className="text-gray-400 mt-1">El camino a la excelencia técnica no tiene atajos.</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-orange-600 hover:bg-orange-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-orange-500/20"
                >
                    <Plus className="w-5 h-5" />
                    Nuevo Hito
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <div className="glass-card p-8 rounded-3xl border border-white/10 text-center">
                        <div className="w-24 h-24 rounded-full bg-orange-500/10 border-4 border-orange-500/20 flex items-center justify-center mx-auto mb-6 relative">
                            <Star className="w-10 h-10 text-orange-500" />
                            <div className="absolute -top-2 -right-2 bg-orange-600 text-[10px] font-bold px-2 py-1 rounded-full shadow-lg">PRO</div>
                        </div>
                        <h3 className="text-xl font-bold">Nivel Actual: Senior</h3>
                        <p className="text-xs text-gray-500 mt-2 uppercase tracking-widest font-bold">Próximo: Tech Lead</p>

                        <div className="mt-8 space-y-4">
                            <div className="flex justify-between text-xs font-bold uppercase text-gray-400">
                                <span>Progreso Total</span>
                                <span>{progress}%</span>
                            </div>
                            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                                <div className="h-full bg-orange-500 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-6 rounded-2xl border border-white/5 bg-gradient-to-br from-orange-500/5 to-transparent">
                        <div className="flex items-center gap-3 mb-4">
                            <Zap className="w-5 h-5 text-orange-400" />
                            <span className="text-sm font-bold">Focus Semanal</span>
                        </div>
                        <p className="text-xs text-gray-400 leading-relaxed">
                            Esta semana céntrate en: <span className="text-white font-medium">Arquitectura hexagonal y gestión de equipos.</span>
                        </p>
                    </div>
                </div>

                <div className="lg:col-span-3">
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {milestones.length === 0 ? (
                                <div className="glass-card p-20 rounded-3xl border-dashed border-white/10 flex flex-col items-center justify-center text-center">
                                    <p className="text-gray-500">Define tus hitos para convertirte en un Tech Lead de élite.</p>
                                </div>
                            ) : (
                                milestones.map((milestone, idx) => (
                                    <div
                                        key={milestone.id}
                                        className={cn(
                                            "glass-card p-6 sm:p-8 rounded-2xl sm:rounded-3xl border transition-all relative flex flex-col sm:flex-row gap-4 sm:gap-8",
                                            milestone.status === 'COMPLETED' ? "border-emerald-500/20 bg-emerald-500/5" : "border-white/5"
                                        )}
                                    >
                                        <div className="flex flex-col items-center gap-2">
                                            <div
                                                onClick={() => toggleStatus(milestone.id, milestone.status)}
                                                className={cn(
                                                    "w-10 h-10 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all shrink-0",
                                                    milestone.status === 'COMPLETED' ? "bg-emerald-500 border-emerald-500 text-white" : "border-white/20 hover:border-orange-500"
                                                )}
                                            >
                                                {milestone.status === 'COMPLETED' ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                                            </div>
                                            {idx !== milestones.length - 1 && <div className="w-0.5 h-full bg-white/5 mt-2"></div>}
                                        </div>

                                        <div className="flex-1 pb-4">
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className={cn("text-xl font-bold transition-all", milestone.status === 'COMPLETED' && "text-emerald-400")}>
                                                    {milestone.title}
                                                </h4>
                                                <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-1 bg-white/5 rounded border border-white/10">
                                                    {milestone.type}
                                                </span>
                                            </div>
                                            <p className="text-gray-400 text-sm leading-relaxed mb-4">
                                                {milestone.description}
                                            </p>
                                            {milestone.status === 'COMPLETED' && (
                                                <div className="flex items-center gap-2 text-[10px] text-emerald-500 font-bold uppercase">
                                                    <Award className="w-3 h-3" />
                                                    Completado el {new Date(milestone.completed_at).toLocaleDateString()}
                                                </div>
                                            )}
                                        </div>

                                        <div className="absolute top-1/2 -right-4 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all">
                                            <ChevronRight className="w-8 h-8 text-white/20" />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>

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
                                <Briefcase className="text-orange-500 w-8 h-8" />
                                Nuevo Hito Career
                            </h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleAddMilestone} className="space-y-8">
                            <div className="space-y-3">
                                <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Título del Hito</label>
                                <input
                                    name="title"
                                    required
                                    autoFocus
                                    placeholder="Ej. Dirigir migración a microservicios"
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all placeholder:text-gray-600 font-medium"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Descripción / Impacto</label>
                                <textarea
                                    name="description"
                                    required
                                    rows={3}
                                    placeholder="Detalla qué habilidades o impacto tendrá este hito..."
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all placeholder:text-gray-600"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-xs font-bold text-gray-400 tracking-widest uppercase ml-1">Tipo de Logro</label>
                                <select
                                    name="type"
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all appearance-none cursor-pointer"
                                >
                                    <option value="Habilidad Técnica">Habilidad Técnica</option>
                                    <option value="Leadership">Leadership</option>
                                    <option value="Arquitectura">Arquitectura</option>
                                    <option value="Soft Skill">Soft Skill</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-2xl shadow-orange-600/30 disabled:opacity-50 text-base uppercase tracking-widest mt-4"
                            >
                                {submitting ? <Loader2 className="w-6 h-6 animate-spin" /> : "Añadir a mi Ruta"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
