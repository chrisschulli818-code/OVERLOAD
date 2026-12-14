import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { obterSequencia } from '../api/execucoes';
import { obterResumoSemana } from '../api/resumoSemana';
import { listarTreinos } from '../api/treinos';
import { useAuth } from '../context/AuthContext';
import { GRUPO_MUSCULAR_LABEL } from '../types/treino';
import type { Treino } from '../types/treino';
import type { ResumoSemana } from '../types/resumoSemana';
import { diaSemanaDeHoje } from '../utils/data';

const cartao = 'rounded-xl border border-slate-800 bg-slate-900 p-5';

export function Home() {
  const { usuario } = useAuth();
  const [treinos, setTreinos] = useState<Treino[] | null>(null);
  const [resumo, setResumo] = useState<ResumoSemana | null>(null);
  const [seq, setSeq] = useState<{ sequencia: number; treinouHoje: boolean } | null>(null);

  useEffect(() => {
    listarTreinos().then(setTreinos).catch(() => setTreinos([]));
    obterSequencia().then(setSeq).catch(() => setSeq(null));
    obterResumoSemana().then(setResumo).catch(() => setResumo(null));
  }, []);

  const hoje = (treinos ?? []).filter((t) => t.diaSemana === diaSemanaDeHoje());
  const volume = Object.entries(resumo?.volumePorGrupo ?? {}).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Olá, {usuario?.nome}</h1>
        <p className="text-sm text-slate-400">Resumo do seu treino.</p>
      </header>

      {seq && (
        <section className={`${cartao} flex items-center gap-4`}>
          <p className="text-4xl font-bold tabular-nums">{seq.sequencia}</p>
          <div>
            <h2 className="font-semibold">
              {seq.sequencia === 1 ? 'dia seguido' : 'dias seguidos'}
            </h2>
            <p className="text-sm text-slate-400">
              {seq.treinouHoje
                ? 'Treino de hoje registrado.'
                : seq.sequencia > 0
                  ? 'Treine hoje para manter a sequência.'
                  : 'Registre uma série para começar sua sequência.'}
            </p>
          </div>
        </section>
      )}

      <section className={`${cartao} space-y-3`}>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Treino de hoje</h2>
        {treinos === null ? (
          <p className="text-slate-500">Carregando...</p>
        ) : hoje.length === 0 ? (
          <p className="text-slate-400">
            Nenhum treino para hoje.{' '}
            <Link to="/treinos" className="text-accent-400 hover:underline">
              Montar treinos
            </Link>
          </p>
        ) : (
          <>
            {hoje.map((t) => (
              <p key={t.id} className="text-xl font-semibold">
                {t.nomeTreino}
              </p>
            ))}
            <Link
              to="/treino-do-dia"
              className="inline-block rounded-md bg-accent-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-accent-400"
            >
              Começar treino
            </Link>
          </>
        )}
      </section>

      <section className={`${cartao} space-y-3`}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Volume da semana</h2>
          <Link to="/resumo-semana" className="text-sm text-slate-400 hover:text-slate-100">
            Ver tudo
          </Link>
        </div>
        {volume.length === 0 ? (
          <p className="text-slate-500">Nenhuma série registrada nesta semana.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {volume.slice(0, 4).map(([grupo, v]) => (
              <li key={grupo} className="flex justify-between">
                <span className="text-slate-300">
                  {GRUPO_MUSCULAR_LABEL[grupo as keyof typeof GRUPO_MUSCULAR_LABEL] ?? grupo}
                </span>
                <span className="text-slate-400">{Math.round(v)} kg</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link to="/progresso" className={`${cartao} block transition hover:border-slate-600`}>
        <h2 className="font-semibold">Progressão por exercício</h2>
        <p className="text-sm text-slate-400">Veja a evolução de carga e repetições.</p>
      </Link>
    </div>
  );
}
