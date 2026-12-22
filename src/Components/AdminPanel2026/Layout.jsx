import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../store/AuthContext';
import { useAdmin } from './AdminContext';
import { Icone } from './ui';
import { telasDoPapel } from './util';
import Painel from './telas/Painel';
import Pedidos from './telas/Pedidos';
import Cardapio from './telas/Cardapio';
import Estoque from './telas/Estoque';
import Fotos from './telas/Fotos';
import Clientes from './telas/Clientes';
import Relatorios from './telas/Relatorios';
import Ajustes from './telas/Ajustes';
import Mais from './telas/Mais';

const COMPONENTES = {
  painel: Painel,
  pedidos: Pedidos,
  cardapio: Cardapio,
  estoque: Estoque,
  fotos: Fotos,
  clientes: Clientes,
  relatorios: Relatorios,
  ajustes: Ajustes,
  mais: Mais,
};

const ABAS_CELULAR = ['painel', 'pedidos', 'cardapio', 'estoque'];

const NOME_PAPEL = { dono: 'dono', admin: 'administrador', supervisor: 'supervisor' };

const telaDoHash = () => window.location.hash.replace('#', '') || 'painel';

export default function Layout() {
  const { googleSignOut } = useContext(AuthContext);
  const { user, papel, pedidos, aviso } = useAdmin();
  const [tela, setTela] = useState(telaDoHash);

  const permitidas = telasDoPapel(papel);
  const idsPermitidos = [...permitidas.map((t) => t.id), 'mais'];
  const atual = idsPermitidos.includes(tela) ? tela : 'painel';
  const Tela = COMPONENTES[atual];
  const naFila = pedidos.filter((p) => p.status === 'recente').length;
  const abasCelular = [...permitidas.filter((t) => ABAS_CELULAR.includes(t.id)), { id: 'mais', rotulo: 'Mais' }];

  useEffect(() => {
    const aoMudar = () => {
      setTela(telaDoHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', aoMudar);
    return () => window.removeEventListener('hashchange', aoMudar);
  }, []);

  const contador = (id) =>
    id === 'pedidos' && naFila > 0 ? (
      <span className='ml-auto lg:ml-auto bg-tomate text-white text-[13px] font-bold rounded-full px-2 leading-5'>{naFila}</span>
    ) : null;

  return (
    <div className='min-h-screen bg-fundo text-tinta font-admin [color-scheme:light] lg:grid lg:grid-cols-[248px_minmax(0,1fr)]'>
      <aside className='hidden lg:flex flex-col gap-1 bg-verde text-[#e9f5ee] px-3.5 py-5 sticky top-0 h-screen'>
        <div className='flex items-center gap-3 px-2 pb-5'>
          <img src='/logo.png' alt='' className='w-10 h-10 object-contain' />
          <span className='font-extrabold text-xl leading-tight'>
            Kinho Pizzas
            <small className='block font-medium text-[13px] opacity-70'>Painel admin</small>
          </span>
        </div>
        <nav className='grid gap-1'>
          {permitidas.map((t) => (
            <a
              key={t.id}
              href={'#' + t.id}
              aria-current={atual === t.id ? 'page' : undefined}
              className={`flex items-center gap-3 px-3 min-h-11 rounded-xl font-medium ${atual === t.id ? 'bg-white text-verde font-bold' : 'hover:bg-white/10'}`}
            >
              <Icone nome={t.id} />
              {t.rotulo}
              {contador(t.id)}
            </a>
          ))}
        </nav>
        <div className='mt-auto flex items-center gap-2.5 pt-3 px-2 border-t border-white/15 text-sm'>
          <span className='w-9 h-9 rounded-full bg-tomate text-white grid place-items-center font-bold shrink-0'>
            {(user?.displayName || user?.email || '?').slice(0, 1).toUpperCase()}
          </span>
          <span className='min-w-0'>
            <span className='block truncate'>{user?.displayName || user?.email}</span>
            <small className='opacity-70'>{NOME_PAPEL[papel]}</small>
          </span>
          <button type='button' onClick={googleSignOut} className='ml-auto border border-white/30 rounded-lg px-2.5 py-1 text-[13px]'>
            Sair
          </button>
        </div>
      </aside>

      <div className='min-w-0'>
        <main className='px-4 lg:px-[3vw] pt-[max(16px,env(safe-area-inset-top))] lg:pt-7 pb-28 lg:pb-12 max-w-[1400px]'>
          {!ABAS_CELULAR.includes(atual) && atual !== 'mais' && (
            <a href='#mais' className='lg:hidden inline-flex items-center gap-1 -ml-1.5 mb-1 min-h-11 pr-3 font-semibold text-folha'>
              <Icone nome='voltar' />
              Mais
            </a>
          )}
          <Tela />
        </main>
      </div>

      <nav className='lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-linha grid grid-flow-col auto-cols-fr px-1.5 pt-1.5 pb-[max(10px,env(safe-area-inset-bottom))]'>
        {abasCelular.map((t) => (
          <a
            key={t.id}
            href={'#' + t.id}
            aria-current={atual === t.id ? 'page' : undefined}
            className={`relative grid justify-items-center gap-0.5 py-1 text-[13px] ${atual === t.id || (t.id === 'mais' && !ABAS_CELULAR.includes(atual)) ? 'text-verde font-bold' : 'text-mudo'}`}
          >
            <Icone nome={t.id} className='w-6 h-6' />
            {t.rotulo}
            {t.id === 'pedidos' && naFila > 0 && (
              <span className='absolute top-0 left-[calc(50%+6px)] bg-tomate text-white text-[12px] font-bold rounded-full px-1.5 leading-[18px]'>
                {naFila}
              </span>
            )}
          </a>
        ))}
      </nav>

      {aviso && (
        <div
          role='status'
          key={aviso.quando}
          className={`fixed z-50 left-1/2 -translate-x-1/2 bottom-24 lg:bottom-6 max-w-[92vw] rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ${aviso.tipo === 'erro' ? 'bg-tomate text-white' : 'bg-verde text-white'}`}
        >
          {aviso.texto}
        </div>
      )}
    </div>
  );
}
