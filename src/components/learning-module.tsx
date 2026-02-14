"use client";

import { useState } from "react";
import { Target, Sparkles, BrainCircuit, Loader2, CheckCircle2, X, ChevronRight, HelpCircle, Mail, BookOpen, Send, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LearningModule() {
    const [loading, setLoading] = useState(false);
    const [content, setContent] = useState<any>(null);
    const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
    const [showResults, setShowResults] = useState(false);
    const [customTopic, setCustomTopic] = useState("");
    const [sendingEmail, setSendingEmail] = useState(false);

    async function sendSummaryEmail() {
        if (!content) return;
        setSendingEmail(true);
        try {
            await fetch("/api/send-email", {
                method: "POST",
                body: JSON.stringify({
                    email: "notificacionesaplweb@gmail.com",
                    subject: "Resumen de Aprendizaje: " + content.topic,
                    body: content.content
                })
            });
            alert("Resumen enviado con éxito.");
        } catch (e) {
            console.error(e);
        } finally {
            setSendingEmail(false);
        }
    }

    async function fetchNewKnowledge() {
        setLoading(true);
        setContent(null);
        setShowResults(false);
        setSelectedAnswers([]);

        try {
            const res = await fetch("/api/learning", {
                method: "POST",
                body: JSON.stringify({ topic: customTopic || "Liderazgo Estratégico para Tech Leads" }),
            });
            const raw = await res.json();

            // Sanitización de la respuesta de la IA (puede venir con Markdown)
            let cleanJson = typeof raw === 'string' ? raw : JSON.stringify(raw);
            if (cleanJson.includes('```json')) {
                cleanJson = cleanJson.split('```json')[1].split('```')[0].trim();
            } else if (cleanJson.includes('```')) {
                cleanJson = cleanJson.split('```')[1].split('```')[0].trim();
            }

            const data = JSON.parse(cleanJson);
            if (data && data.quiz) {
                setContent(data);
            } else {
                throw new Error("Formato de respuesta inválido: 'quiz' no encontrado o datos incompletos.");
            }
        } catch (e) {
            console.error("Error parsing AI response:", e);
            // Fallback content in case of failure
            setContent({
                topic: "Error de Conexión",
                content: "No se pudo obtener el contenido de la IA. Por favor, verifica tu API Key de OpenRouter o intenta de nuevo.",
                quiz: []
            });
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-heading font-extrabold flex items-center gap-3">
                        <BookOpen className="text-blue-500 w-8 h-8" />
                        CI/CD Mental
                    </h2>
                    <p className="text-gray-400 mt-1">Sube de nivel tu conocimiento técnico cada día.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                    <button
                        onClick={sendSummaryEmail}
                        disabled={sendingEmail}
                        className="bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center sm:justify-start gap-2 transition-all border border-white/10 w-full sm:w-auto"
                    >
                        {sendingEmail ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mail className="w-5 h-5" />}
                        <span className="hidden sm:inline">Enviar Resumen</span>
                        <span className="sm:hidden">Enviar Mail</span>
                    </button>
                    <div className="relative group flex-1 md:w-80">
                        <input
                            type="text"
                            value={customTopic}
                            onChange={(e) => setCustomTopic(e.target.value)}
                            placeholder="¿Qué quieres aprender?"
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all font-medium"
                        />
                    </div>
                    <button
                        onClick={fetchNewKnowledge}
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center sm:justify-start gap-2 transition-all shadow-lg shadow-blue-500/20 whitespace-nowrap w-full sm:w-auto"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                        Generar
                    </button>
                </div>
            </div>

            {!content && !loading && (
                <div className="glass-card p-20 rounded-3xl border-dashed border-white/10 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center mb-6">
                        <BookOpen className="w-10 h-10 text-blue-500 opacity-50" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">¿Qué aprenderemos hoy?</h3>
                    <p className="text-gray-500 max-w-sm">
                        Pulsa el botón superior para generar un tema personalizado basado en tu ruta de Tech Lead.
                    </p>
                </div>
            )}

            {loading && (
                <div className="glass-card p-20 rounded-3xl flex flex-col items-center justify-center">
                    <div className="relative">
                        <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                        <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-blue-500 animate-pulse" />
                    </div>
                    <p className="mt-8 text-blue-400 font-bold animate-pulse">Invocando al modelo de IA...</p>
                </div>
            )}

            {content && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="glass-card p-10 rounded-3xl border border-white/10">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500 bg-blue-500/10 px-3 py-1 rounded-full mb-6 inline-block">
                                TEMA DEL DÍA
                            </span>
                            <h3 className="text-2xl font-heading font-extrabold mb-6">{content.topic}</h3>
                            <div className="prose prose-invert max-w-none text-gray-300 leading-relaxed font-sans">
                                {content.content}
                            </div>
                        </div>
                    </div>

                    {/* Quiz Panel */}
                    <div className="lg:col-span-1">
                        <div className="glass-card p-8 rounded-3xl border border-blue-500/20 sticky top-28">
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                                <Send className="w-4 h-4 text-blue-500" />
                                Check de Pulso
                            </h3>

                            <div className="space-y-8">
                                {content.quiz && content.quiz.length > 0 ? (
                                    content.quiz.map((q: any, qi: number) => (
                                        <div key={qi} className="space-y-4">
                                            <p className="text-sm font-bold text-gray-200 leading-snug">{q.question}</p>
                                            <div className="space-y-2">
                                                {q.options.map((opt: string, oi: number) => {
                                                    const isCorrect = oi === q.answer;
                                                    const isSelected = selectedAnswers[qi] === oi;

                                                    return (
                                                        <button
                                                            key={oi}
                                                            disabled={showResults}
                                                            onClick={() => {
                                                                const newAns = [...selectedAnswers];
                                                                newAns[qi] = oi;
                                                                setSelectedAnswers(newAns);
                                                            }}
                                                            className={cn(
                                                                "w-full text-left p-4 rounded-xl text-xs font-medium border transition-all flex items-center justify-between group",
                                                                !showResults && isSelected
                                                                    ? "bg-blue-600/20 border-blue-600/50 text-blue-400"
                                                                    : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10",
                                                                showResults && isCorrect && "bg-emerald-500/20 border-emerald-500/50 text-emerald-400",
                                                                showResults && isSelected && !isCorrect && "bg-red-500/20 border-red-500/50 text-red-100"
                                                            )}
                                                        >
                                                            {opt}
                                                            {showResults && isCorrect && <CheckCircle2 className="w-4 h-4" />}
                                                            {showResults && isSelected && !isCorrect && <XCircle className="w-4 h-4" />}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-xs text-gray-500">No hay preguntas disponibles para este tema.</p>
                                )}

                                {!showResults && content.quiz && content.quiz.length > 0 ? (
                                    <button
                                        onClick={() => setShowResults(true)}
                                        disabled={selectedAnswers.length < content.quiz.length}
                                        className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-xl font-bold transition-all disabled:opacity-50 mt-4"
                                    >
                                        Validar Conocimiento
                                    </button>
                                ) : (
                                    <div className="text-center p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20">
                                        <p className="text-sm font-bold text-blue-400">¡Reto Completado!</p>
                                        <p className="text-[10px] text-gray-500 uppercase mt-1">Corteza Prefrontal Reforzada</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
