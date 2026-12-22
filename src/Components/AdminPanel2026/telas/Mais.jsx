import { useContext } from 'react';
import { AuthContext } from '../../../store/AuthContext';
import { useAdmin } from '../AdminContext';
import { Cabecalho, Cartao, Icone } from '../ui';
import { telasDoPapel } from '../util';

const NO_RODAPE = ['painel', 'pedidos', 'cardapio', 'estoque'];

export default function Mais() {
  const { googleSignOut } = useContext(AuthContext);
  const { user, papel } = useAdmin();
  const outras = telasDoPapel(papel).filter((t) => !NO_RODAPE.includes(t.id));

  return (
    <>
      <Cabecalho titulo='Mais' />
      <Cartao className='flex items-center gap-3 mb-3'>
        <span className='w-12 h-12 rounded-full bg-tomate text-white grid place-items-center font-extrabold text-xl shrink-0'>
          {(user?.displayName || user?.email || '?').slice(0, 1).toUpperCase()}
        </span>
        <span className='min-w-0'>
          <b className='block truncate'>{user?.displayName || user?.email}</b>
          <small className='text-[13px] text-mudo'>{user?.email}</small>
        </span>
      </Cartao>
      {outras.length > 0 && (
        <Cartao className='p-0 lg:p-0 mb-3'>
          {outras.map((t) => (
            <a key={t.id} href={'#' + t.id} className='flex items-center gap-3 px-4 min-h-14 border-b border-linha last:border-0'>
              <span className='text-folha'>
                <Icone nome={t.id} />
              </span>
              <b className='flex-1'>{t.rotulo}</b>
              <Icone nome='seta' className='w-5 h-5 text-mudo' />
            </a>
          ))}
        </Cartao>
      )}
      <Cartao className='p-0 lg:p-0'>
        <button type='button' onClick={googleSignOut} className='flex items-center gap-3 px-4 min-h-14 w-full text-tomate font-bold'>
          <Icone nome='sair' />
          Sair
        </button>
      </Cartao>
    </>
  );
}
