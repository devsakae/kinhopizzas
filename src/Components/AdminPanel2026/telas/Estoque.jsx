import { useAdmin } from '../AdminContext';
import { Cabecalho, Cartao, Icone, Kpi, Miniatura, Vazio } from '../ui';
import { ESTOQUE_BAIXO } from '../util';

export default function Estoque() {
  const { pizzas, urlDaFoto, ajustarEstoque, definirEstoque, carregado } = useAdmin();
  const maior = Math.max(1, ...pizzas.map((p) => Number(p.qty) || 0));
  const total = pizzas.reduce((s, p) => s + (Number(p.qty) || 0), 0);
  const zerados = pizzas.filter((p) => !(Number(p.qty) > 0));

  return (
    <>
      <Cabecalho
        titulo='Estoque'
        subtitulo={
          <>
            <span className='lg:hidden'>
              {total} pizzas · {zerados.length} sabor{zerados.length === 1 ? '' : 'es'} esgotado{zerados.length === 1 ? '' : 's'}
            </span>
            <span className='hidden lg:inline'>Pizzas disponíveis para venda. O cliente não consegue pedir além do que está aqui.</span>
          </>
        }
      />

      <div className='hidden lg:grid gap-3 grid-cols-3 mb-4'>
        <Kpi rotulo='Pizzas em estoque' valor={total} />
        <Kpi rotulo='Sabores zerados' valor={zerados.length} cor={zerados.length ? 'text-tomate' : ''} />
      </div>

      <Cartao className='p-0 lg:p-0'>
        {!carregado.pizzas && <Vazio>Carregando estoque...</Vazio>}
        {pizzas.map((p) => {
          const qtd = Number(p.qty) || 0;
          const baixo = qtd <= ESTOQUE_BAIXO;
          return (
            <div key={p.id} className='grid grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto] gap-x-4 gap-y-2 items-center px-4 py-3 border-b border-linha last:border-0'>
              <span className='flex items-center gap-3 min-w-0'>
                <Miniatura url={urlDaFoto(p.thumb)} nome={p.name} className='w-10 h-10' />
                <span className='min-w-0'>
                  <b className='block leading-tight lg:truncate'>{p.name}</b>
                  <small className={`text-[13px] ${baixo ? 'text-tomate font-semibold' : 'text-mudo'}`}>
                    {qtd === 0 ? 'esgotada' : baixo ? 'acabando' : 'ok'}
                    {p.ativo === false ? ' · fora do site' : ''}
                  </small>
                </span>
              </span>
              <span className='col-span-2 lg:col-span-1 row-start-2 lg:row-start-auto h-3 rounded-full bg-fundo'>
                <i className={`block h-3 rounded-full ${baixo ? 'bg-tomate' : 'bg-folha'}`} style={{ width: `${(qtd / maior) * 100}%` }} />
              </span>
              <span className='flex items-center gap-1 lg:gap-1.5'>
                <button
                  type='button'
                  onClick={() => ajustarEstoque(p.id, -1).catch(() => {})}
                  disabled={qtd === 0}
                  className='w-11 h-11 grid place-items-center rounded-xl border border-linha bg-white disabled:opacity-40'
                  aria-label={`Tirar uma ${p.name}`}
                >
                  <Icone nome='menos' />
                </button>
                <input
                  key={qtd}
                  type='number'
                  min='0'
                  defaultValue={qtd}
                  aria-label={`Estoque de ${p.name}`}
                  onBlur={(e) => Number(e.target.value) !== qtd && definirEstoque(p.id, e.target.value).catch(() => {})}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  className={`w-11 lg:w-14 min-h-11 text-center text-lg font-bold rounded-xl border border-transparent hover:border-linha focus:border-linha bg-transparent ${qtd ? '' : 'text-tomate'}`}
                />
                <button
                  type='button'
                  onClick={() => ajustarEstoque(p.id, 1).catch(() => {})}
                  className='w-11 h-11 grid place-items-center rounded-xl border border-linha bg-white'
                  aria-label={`Somar uma ${p.name}`}
                >
                  <Icone nome='mais2' />
                </button>
              </span>
            </div>
          );
        })}
      </Cartao>
      <p className='text-[13px] text-mudo mt-3'>Toque no número para digitar a quantidade exata.</p>
    </>
  );
}
