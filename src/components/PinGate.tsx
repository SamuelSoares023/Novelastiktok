"use client";

import React, { useState } from "react";
import { Loader2, Lock } from "lucide-react";

interface PinGateProps {
  onUnlock: (pin: string) => void;
}

export default function PinGate({ onUnlock }: PinGateProps) {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setError(data.error || "PIN inválido.");
        return;
      }
      onUnlock(pin);
    } catch {
      setError("Erro ao verificar acesso.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-navy-950 flex items-center justify-center p-4 safe-top safe-bottom">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-3xl bg-navy-900 border border-slate-800 p-6 space-y-5 shadow-2xl"
      >
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/30 text-purple-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-white">Acesso Restrito</h1>
          <p className="text-xs text-slate-400">
            Digite seu PIN pessoal configurado na Vercel para liberar o estúdio.
          </p>
        </div>

        <input
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="Digite seu PIN"
          autoFocus
          className="w-full text-center tracking-widest rounded-2xl bg-navy-950 border border-slate-800 focus:border-purple-500 focus:outline-none px-4 py-3.5 min-h-[50px] text-base text-white"
        />

        {error && <p className="text-xs text-red-400 text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading || !pin.trim()}
          className="w-full min-h-[50px] py-3.5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 active:scale-[0.99] transition flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Entrar no Estúdio"}
        </button>
      </form>
    </div>
  );
}
