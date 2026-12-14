import { useEffect, useState } from 'react';

const formatar = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// Contagem regressiva fixa na tela; `fim` é o instante (ms) em que o descanso termina.
export function Descanso({
  fim,
  onAdicionar,
  onFechar,
}: {
  fim: number;
  onAdicionar: (segundos: number) => void;
  onFechar: () => void;
}) {
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  const restante = Math.max(0, Math.ceil((fim - agora) / 1000));

  return (
    <div className="fixed inset-x-4 bottom-20 z-20 mx-auto flex max-w-sm items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 shadow-lg md:bottom-6">
      <div className="mr-auto">
        <p className="text-xs uppercase tracking-wide text-slate-400">
          {restante === 0 ? 'Descanso acabou' : 'Descanso'}
        </p>
        <p className="text-2xl font-bold tabular-nums">{formatar(restante)}</p>
      </div>
      <button
        onClick={() => onAdicionar(30)}
        className="rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:text-slate-100"
      >
        +30s
      </button>
      <button
        onClick={onFechar}
        className="rounded-md bg-accent-500 px-3 py-1.5 text-sm font-semibold text-slate-950 hover:bg-accent-400"
      >
        Pular
      </button>
    </div>
  );
}
