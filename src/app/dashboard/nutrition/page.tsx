"use client";

import { useState, useEffect } from "react";
import { Utensils, Sparkles, Mail, Loader2, CheckCircle2, Calendar, ChevronDown, Book, X, ChefHat, Info, Settings2, Sliders } from "lucide-react";
import { cn } from "@/lib/utils";

export default function NutritionPage() {
    const [menu, setMenu] = useState<any>(null);
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
    const [showHistory, setShowHistory] = useState(false);
    const [showConfig, setShowConfig] = useState(false);
    const [selectedDay, setSelectedDay] = useState(0);
    const [completedMeals, setCompletedMeals] = useState<Record<string, boolean>>({});

    // Config States
    const [genMode, setGenMode] = useState<'WEEKLY' | 'DAILY'>('WEEKLY');
    const [preferences, setPreferences] = useState('');

    useEffect(() => {
        fetchLatestMenu();
        fetchHistory();
    }, []);

    async function fetchLatestMenu() {
        const res = await fetch("/api/nutrition");
        const data = await res.json();
        if (data && data.week) setMenu(data);
    }

    async function fetchHistory() {
        const res = await fetch("/api/nutrition?history=true");
        const data = await res.json();
        if (Array.isArray(data)) setHistory(data);
        setHistoryLoading(false);
    }

    async function loadMenu(id: string) {
        setLoading(true);
        setShowHistory(false);
        try {
            const res = await fetch(`/api/nutrition?id=${id}`);
            const data = await res.json();
            if (data && data.week) setMenu(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }

    async function generateMenu() {
        setLoading(true);
        setSent(false);
        setShowConfig(false);
        try {
            const res = await fetch("/api/nutrition", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    mode: genMode,
                    preferences: preferences
                })
            });
            const data = await res.json();
            if (data.week) {
                setMenu(data);
                fetchHistory();
            } else if (data.error) {
                alert("Error: " + data.error);
            }
        } catch (e) {
            console.error(e);
            alert("Error de conexión");
        } finally {
            setLoading(false);
        }
    }

    async function sendEmail() {
        setSending(true);
        try {
            const res = await fetch("/api/send-email", {
                method: "POST",
                body: JSON.stringify({
                    email: "notificacionesaplweb@gmail.com",
                    subject: `Tu Plan Nutricional ${genMode === 'WEEKLY' ? 'Semanal' : 'Diario'}`,
                    body: JSON.stringify(menu, null, 2)
                })
            });
            if (res.ok) {
                setSent(true);
                setTimeout(() => setSent(false), 5000);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setSending(false);
        }
    }

    function toggleMealCompletion(dayIndex: number, mealType: string) {
        const key = `${dayIndex}-${mealType}`;
        setCompletedMeals(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    }

    return (
        <div className="space-y-6 lg:space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-24">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-2xl lg:text-3xl font-heading font-extrabold flex items-center gap-3">
                        <Utensils className="text-rose-500 w-7 h-7 lg:w-8 lg:h-8" />
                        Nutrition Manager
                    </h2>
                    <p className="text-sm text-gray-400 mt-1">Planifica y gestiona tu combustible semanal.</p>
                </div>
                <div className="flex items-center gap-2 lg:gap-4 flex-wrap">
                    <button
                        onClick={() => setShowHistory(!showHistory)}
                        className="flex-1 lg:flex-none bg-white/5 hover:bg-white/10 text-white px-4 lg:px-6 py-2.5 lg:py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all border border-white/10 text-xs lg:text-base"
                    >
                        Historial
                        <ChevronDown className={cn("w-4 h-4 transition-transform", showHistory && "rotate-180")} />
                    </button>

                    {menu && (
                        <button
                            onClick={sendEmail}
                            disabled={sending}
                            className="flex-1 lg:flex-none bg-white/5 hover:bg-white/10 text-white px-4 lg:px-6 py-2.5 lg:py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all border border-white/10 text-xs lg:text-base"
                        >
                            {sending ? <Loader2 className="w-4 h-4 lg:w-5 lg:h-5 animate-spin" /> : (sent ? <CheckCircle2 className="w-4 h-4 lg:w-5 lg:h-5 text-emerald-500" /> : <Mail className="w-4 h-4 lg:w-5 lg:h-5" />)}
                            <span className="hidden sm:inline">{sent ? "Enviado" : "Enviar Mail"}</span>
                            <Mail className="sm:hidden w-4 h-4" />
                        </button>
                    )}

                    <button
                        onClick={() => setShowConfig(true)}
                        disabled={loading}
                        className="flex-1 lg:flex-none bg-rose-600 hover:bg-rose-500 text-white px-4 lg:px-6 py-2.5 lg:py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-500/20 text-xs lg:text-base"
                    >
                        {loading ? <Loader2 className="w-4 h-4 lg:w-5 lg:h-5 animate-spin" /> : <Sparkles className="w-4 h-4 lg:w-5 lg:h-5" />}
                        Configurar
                    </button>

                    {showHistory && (
                        <div className="absolute top-full right-0 mt-2 w-64 glass-card border border-white/10 rounded-2xl p-2 z-50 animate-in slide-in-from-top-2 duration-200 shadow-2xl">
                            {historyLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto my-4" /> : (
                                history.length === 0 ? <p className="text-[10px] text-gray-500 p-4 text-center">Sin historial aún</p> : (
                                    <div className="space-y-1">
                                        {history.map((h) => (
                                            <button
                                                key={h.id}
                                                onClick={() => loadMenu(h.id)}
                                                className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-xl transition-all text-xs flex justify-between items-center"
                                            >
                                                <span>Semana {h.week_start}</span>
                                                <Calendar className="w-3 h-3 text-gray-500" />
                                            </button>
                                        ))}
                                    </div>
                                )
                            )}
                        </div>
                    )}

                </div>
            </div>

            {menu && !loading && menu.week.length > 1 && (
                <div className="flex gap-2 lg:hidden overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
                    {menu.week.map((day: any, i: number) => (
                        <button
                            key={i}
                            onClick={() => setSelectedDay(i)}
                            className={cn(
                                "whitespace-nowrap px-6 py-3 rounded-xl font-bold text-xs transition-all border",
                                selectedDay === i
                                    ? "bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-600/20"
                                    : "bg-white/5 border-white/10 text-gray-500"
                            )}
                        >
                            {day.day}
                        </button>
                    ))}
                </div>
            )}

            {loading && (
                <div className="glass-card p-20 rounded-3xl flex flex-col items-center justify-center">
                    <Loader2 className="w-16 h-16 text-rose-500 animate-spin mb-6" />
                    <p className="text-xl font-bold text-rose-500 animate-pulse uppercase tracking-widest">Cocinando tu solicitud...</p>
                </div>
            )}

            {!menu && !loading && (
                <div className="glass-card p-20 rounded-3xl border-dashed border-white/10 flex flex-col items-center justify-center text-center">
                    <Utensils className="w-20 h-20 text-rose-500/20 mb-6" />
                    <h3 className="text-2xl font-bold mb-4">Combustible a Medida</h3>
                    <p className="text-gray-500 max-w-sm mx-auto">Define tus gustos, alergias o dietas especiales antes de generar tu plan.</p>
                </div>
            )}

            {menu && !loading && (
                <div className={cn(
                    "grid gap-6",
                    menu.week.length === 1 ? "grid-cols-1 max-w-xl mx-auto" : "grid-cols-1 lg:grid-cols-7"
                )}>
                    {menu.week.map((day: any, i: number) => (
                        <div
                            key={i}
                            className={cn(
                                "glass-card p-6 rounded-3xl border border-white/5 flex flex-col h-full hover:border-rose-500/30 transition-all group",
                                menu.week.length > 1 && selectedDay !== i ? "hidden lg:flex" : "flex"
                            )}
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h4 className="text-rose-500 font-extrabold text-lg flex items-center gap-2">
                                    <Calendar className="w-4 h-4 lg:hidden" />
                                    {day.day}
                                </h4>
                                <ChefHat className="w-5 h-5 text-rose-500/30 group-hover:text-rose-500/60 transition-all hidden lg:block" />
                            </div>

                            <div className="space-y-6 flex-1">
                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 relative group/item">
                                    <div className="flex items-center justify-between mb-3">
                                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest border-l-2 border-emerald-500 pl-2">Desayuno</p>
                                        <button
                                            onClick={() => toggleMealCompletion(i, 'breakfast')}
                                            className={cn(
                                                "w-6 h-6 rounded-full border flex items-center justify-center transition-all",
                                                completedMeals[`${i}-breakfast`] ? "bg-emerald-500 border-emerald-500" : "border-white/10 hover:border-emerald-500/50"
                                            )}
                                        >
                                            {completedMeals[`${i}-breakfast`] && <CheckCircle2 className="w-4 h-4 text-white" />}
                                        </button>
                                    </div>
                                    <p className={cn("text-sm font-medium leading-relaxed", completedMeals[`${i}-breakfast`] && "text-gray-500 line-through")}>{day.breakfast}</p>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest border-l-2 border-rose-500 pl-2">Comida (Dual)</p>
                                        <button
                                            onClick={() => toggleMealCompletion(i, 'lunch')}
                                            className={cn(
                                                "w-6 h-6 rounded-full border flex items-center justify-center transition-all",
                                                completedMeals[`${i}-lunch`] ? "bg-rose-500 border-rose-500" : "border-white/10 hover:border-rose-500/50"
                                            )}
                                        >
                                            {completedMeals[`${i}-lunch`] && <CheckCircle2 className="w-4 h-4 text-white" />}
                                        </button>
                                    </div>
                                    <div className={cn("grid gap-3", completedMeals[`${i}-lunch`] && "opacity-50 line-through")}>
                                        <div className="p-3 bg-rose-500/5 rounded-xl border border-rose-500/10">
                                            <span className="text-[8px] font-bold text-rose-400 block mb-1">OPCIÓN A</span>
                                            <p className="text-[11px] leading-snug">{day.lunch.optionA}</p>
                                        </div>
                                        <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                                            <span className="text-[8px] font-bold text-gray-500 block mb-1">OPCIÓN B</span>
                                            <p className="text-[11px] leading-snug text-gray-400">{day.lunch.optionB}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest border-l-2 border-blue-500 pl-2">Cena (Dual)</p>
                                        <button
                                            onClick={() => toggleMealCompletion(i, 'dinner')}
                                            className={cn(
                                                "w-6 h-6 rounded-full border flex items-center justify-center transition-all",
                                                completedMeals[`${i}-dinner`] ? "bg-blue-500 border-blue-500" : "border-white/10 hover:border-blue-500/50"
                                            )}
                                        >
                                            {completedMeals[`${i}-dinner`] && <CheckCircle2 className="w-4 h-4 text-white" />}
                                        </button>
                                    </div>
                                    <div className={cn("grid gap-3", completedMeals[`${i}-dinner`] && "opacity-50 line-through")}>
                                        <div className="p-3 bg-blue-500/5 rounded-xl border border-blue-500/10">
                                            <span className="text-[8px] font-bold text-blue-400 block mb-1">OPCIÓN A</span>
                                            <p className="text-[11px] leading-snug">{day.dinner.optionA}</p>
                                        </div>
                                        <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                                            <span className="text-[8px] font-bold text-gray-500 block mb-1">OPCIÓN B</span>
                                            <p className="text-[11px] leading-snug text-gray-400">{day.dinner.optionB}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => setSelectedRecipe(day.recipe)}
                                className="mt-8 w-full py-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-2xl text-[10px] font-bold uppercase tracking-widest border border-rose-500/20 flex items-center justify-center gap-2 transition-all shadow-sm"
                            >
                                <Book className="w-3 h-3" />
                                Ver Receta
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Config Modal (PRE-STAGING) */}
            {showConfig && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowConfig(false)} />
                    <div className="w-full max-w-lg h-full sm:h-auto overflow-y-auto glass-card p-6 sm:p-10 rounded-none sm:rounded-[2.5rem] relative z-10 border border-white/10 animate-in zoom-in duration-300">
                        <div className="flex justify-between items-center mb-6 sm:mb-10">
                            <h3 className="text-3xl font-heading font-extrabold flex items-center gap-4">
                                <Settings2 className="text-rose-500 w-8 h-8" />
                                Configurar Plan
                            </h3>
                            <button onClick={() => setShowConfig(false)} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="space-y-8">
                            <div className="space-y-4">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Alcance del Plan</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        onClick={() => setGenMode('DAILY')}
                                        className={cn(
                                            "py-4 rounded-2xl border font-bold text-sm transition-all flex items-center justify-center gap-2",
                                            genMode === 'DAILY' ? "bg-rose-600 border-rose-600 shadow-xl shadow-rose-600/20" : "bg-white/5 border-white/10 text-gray-500"
                                        )}
                                    >
                                        <Calendar className="w-4 h-4" />
                                        Solo Hoy
                                    </button>
                                    <button
                                        onClick={() => setGenMode('WEEKLY')}
                                        className={cn(
                                            "py-4 rounded-2xl border font-bold text-sm transition-all flex items-center justify-center gap-2",
                                            genMode === 'WEEKLY' ? "bg-rose-600 border-rose-600 shadow-xl shadow-rose-600/20" : "bg-white/5 border-white/10 text-gray-500"
                                        )}
                                    >
                                        <Sliders className="w-4 h-4" />
                                        Semanal
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Instrucciones Especiales</label>
                                <textarea
                                    value={preferences}
                                    onChange={(e) => setPreferences(e.target.value)}
                                    placeholder="Ej: Comida peruana, nada de mariscos, dieta detox, estoy tomando antibióticos..."
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-6 text-white focus:outline-none focus:ring-2 focus:ring-rose-500/50 transition-all font-medium min-h-[140px]"
                                />
                            </div>

                            <button
                                onClick={generateMenu}
                                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-2xl shadow-rose-600/30 text-lg uppercase tracking-widest mt-4"
                            >
                                <Sparkles className="w-6 h-6" />
                                Generar Mi Combustible
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Recipe Modal */}
            {selectedRecipe && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setSelectedRecipe(null)} />
                    <div className="w-full max-w-2xl h-full sm:h-auto overflow-y-auto glass-card p-6 sm:p-10 rounded-none sm:rounded-[2.5rem] relative z-10 border border-rose-500/30 overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-start mb-6 sm:mb-8">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-rose-500/20 rounded-2xl flex items-center justify-center border border-rose-500/40">
                                    <ChefHat className="text-rose-500 w-7 h-7" />
                                </div>
                                <h3 className="text-3xl font-heading font-extrabold">{selectedRecipe.title}</h3>
                            </div>
                            <button onClick={() => setSelectedRecipe(null)} className="p-2 hover:bg-white/5 rounded-full transition-all">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                            <div className="md:col-span-1 border-r border-white/5 pr-4">
                                <h4 className="text-[10px] font-bold uppercase tracking-widest text-rose-500 mb-4 bg-rose-500/5 px-3 py-1 rounded inline-block">Ingredientes</h4>
                                <ul className="space-y-3">
                                    {selectedRecipe.ingredients.map((ing: string, i: number) => (
                                        <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                                            {ing}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div className="md:col-span-2">
                                <h4 className="text-[10px] font-bold uppercase tracking-widest text-rose-500 mb-4 bg-rose-500/5 px-3 py-1 rounded inline-block">Preparación</h4>
                                <ol className="space-y-4">
                                    {selectedRecipe.steps.map((step: string, i: number) => (
                                        <li key={i} className="flex gap-4">
                                            <span className="text-2xl font-black text-rose-500/20">{i + 1}</span>
                                            <p className="text-sm text-gray-300 leading-relaxed font-medium">{step}</p>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        </div>

                        <div className="mt-10 p-6 bg-blue-500/5 border border-blue-500/20 rounded-2xl flex gap-4">
                            <Info className="w-6 h-6 text-blue-400 shrink-0" />
                            <p className="text-xs text-blue-300 leading-relaxed">
                                <span className="font-bold">Nota de Rendimiento:</span> Esta receta ha sido optimizada para la salud cognitiva y la energía sostenida.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
