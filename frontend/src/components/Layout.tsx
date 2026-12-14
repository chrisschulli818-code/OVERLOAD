import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const itens = [
  { to: '/', rotulo: 'Início', fim: true },
  { to: '/treino-do-dia', rotulo: 'Hoje' },
  { to: '/treinos', rotulo: 'Treinos' },
  { to: '/progresso', rotulo: 'Progresso' },
  { to: '/resumo-semana', rotulo: 'Semana' },
];

export function Layout() {
  const { usuario, logout } = useAuth();
  const links = usuario?.role === 'ADMIN' ? [...itens, { to: '/admin', rotulo: 'Admin' }] : itens;

  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden md:flex md:w-56 md:shrink-0 flex-col gap-1 border-r border-slate-800 bg-slate-900 p-4 sticky top-0 h-screen">
        <p className="px-3 py-2 text-lg font-bold tracking-widest">OVERLOAD</p>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.fim}
            className={({ isActive }) =>
              `rounded-md px-3 py-2 text-sm font-medium transition ${
                isActive ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
              }`
            }
          >
            {l.rotulo}
          </NavLink>
        ))}
        <div className="mt-auto space-y-2 border-t border-slate-800 pt-4">
          <p className="truncate px-3 text-xs text-slate-500">{usuario?.nome}</p>
          <button
            onClick={() => logout()}
            className="w-full rounded-md px-3 py-2 text-left text-sm text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
          >
            Sair
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 pb-20 md:pb-0">
        <header className="md:hidden flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3">
          <span className="font-bold tracking-widest">OVERLOAD</span>
          <button onClick={() => logout()} className="text-sm text-slate-400 hover:text-slate-100">
            Sair
          </button>
        </header>
        <main className="mx-auto w-full max-w-4xl px-4 py-6 md:px-8 md:py-10">
          <Outlet />
        </main>
      </div>

      <nav className="md:hidden fixed inset-x-0 bottom-0 z-10 flex border-t border-slate-800 bg-slate-900">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.fim}
            className={({ isActive }) =>
              `flex-1 py-3 text-center text-xs font-medium ${isActive ? 'text-slate-100 bg-slate-800' : 'text-slate-500'}`
            }
          >
            {l.rotulo}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
