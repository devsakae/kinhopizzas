import { useEffect } from 'react';
import { useAdmin } from '../AdminContext';
import { Barras, Cabecalho, Cartao, Etiqueta, Kpi, Miniatura, Titulo, Vazio } from '../ui';
import {
  brl, dataPedido, ESTOQUE_BAIXO, itensPedido, nomeCliente, qtdPizzas, STATUS, tempoDesde, valorPedido,
} from '../util';

const SETE_DIAS = 7 * 24 * 60 * 60 * 1000;

export default function Painel() {
  const { pedidos, arquivo, carregarArquivo, pizzas, dias, alternarDia, urlDaFoto, carregado } = useAdmin();

  useEffect(() => {
    carregarArquivo().catch(() => {});
  }, [carregarArquivo]);

  const fila = pedidos.filter((p) => p.status === 'recente');
  const prontas = pedidos.filter((p) => p.status === 'preparado');
  const aReceber = pedidos.filter((p) => !p.pago);
  const pizzasNaFila = fila.reduce((s, p) => s + qtdPizzas(p), 0);

  const porSabor = (() => {
    const soma = {};
    fila.forEach((p) =>
      itensPedido(p).forEach((i) => {
        soma[i.name] = (soma[i.name] || 0) + (Number(i.qty) || 0);
      }),
    );
    return Object.entries(soma)
      .map(([rotulo, valor]) => ({ rotulo, valor }))
      .sort((a, b) => b.valor - a.valor);
  })();

  const vendidoSemana = [...pedidos, ...(arquivo || [])]
    .filter((p) => {
      const d = dataPedido(p);
      return d && Date.now() - d.getTime() <= SETE_DIAS;
    })
    .reduce((s, p) => s + valorPedido(p), 0);

  const acabando = pizzas.filter((p) => (Number(p.qty) || 0) <= ESTOQUE_BAIXO && p.ativo !== false);

  const titulo = !carregado.pedidos
    ? 'Carregando pedidos...'
    : pizzasNaFila
      ? `${pizzasNaFila} pizza${pizzasNaFila > 1 ? 's' : ''} na fila`
      : 'Nenhuma pizza na fila';

  return (
    <>
      <Cabecalho
        titulo={titulo}
        subtitulo={fila.length ? `${fila.length} pedido(s) esperando produção.` : 'Todos os pedidos foram preparados.'}
      >
        <a href='#pedidos' className='inline-flex items-center min-h-11 px-4 rounded-xl font-semibold bg-tomate text-white'>
          Ver pedidos
        </a>
      </Cabecalho>

      <div className='grid gap-3 grid-cols-2 xl:grid-cols-4 mb-4'>
        <Kpi destaque rotulo='Na fila de produção' valor={`${fila.length} pedidos`} detalhe={`${pizzasNaFila} pizzas`} />
        <Kpi rotulo='Prontas para retirada' valor={prontas.length} />
        <Kpi
          rotulo='Aguardando pagamento'
          valor={brl(aReceber.reduce((s, p) => s + valorPedido(p), 0))}
          cor='text-ouro'
          detalhe={`${aReceber.length} pedido(s)`}
        />
        <Kpi
          rotulo='Vendido em 7 dias'
          valor={arquivo ? brl(vendidoSemana) : '...'}
          detalhe={arquivo ? 'inclui arquivados' : 'carregando arquivo'}
        />
      </div>

      <div className='grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]'>
        <Cartao>
          <Titulo>O que assar agora, por sabor</Titulo>
          <Barras itens={porSabor} vazio='Nenhum pedido na fila.' />
          <p className='text-[13px] text-mudo mt-3'>Soma das pizzas dos pedidos na fila.</p>
        </Cartao>

        <div className='grid gap-4 content-start'>
          <Cartao>
            <Titulo>Dias de retirada</Titulo>
            {dias.length ? (
              <div className='grid grid-cols-7 gap-1.5'>
                {dias.map((d) => (
                  <button
                    key={d.chave}
                    type='button'
                    onClick={() => alternarDia(d).catch(() => {})}
                    aria-pressed={!!d.entrega}
                    className={`min-h-13 rounded-xl border text-sm font-bold ${d.entrega ? 'bg-verde text-white border-verde' : 'bg-fundo border-linha'}`}
                  >
                    {d.id}
                    <small className='block font-medium text-[12px] opacity-80'>{d.entrega ? 'aberto' : 'fechado'}</small>
                  </button>
                ))}
              </div>
            ) : (
              <Vazio>Calendário não encontrado no banco.</Vazio>
            )}
            <p className='text-[13px] text-mudo mt-3'>Toque para abrir ou fechar o dia no site.</p>
          </Cartao>

          <Cartao>
            <Titulo>Estoque acabando</Titulo>
            {acabando.length ? (
              <div className='grid'>
                {acabando.map((p) => (
                  <a key={p.id} href='#estoque' className='flex items-center gap-3 py-2 border-b border-linha last:border-0'>
                    <Miniatura url={urlDaFoto(p.thumb)} nome={p.name} className='w-9 h-9' />
                    <span className='flex-1 font-semibold'>{p.name}</span>
                    <Etiqueta className={p.qty ? 'bg-ouro-claro text-ouro' : 'bg-tomate-claro text-tomate'}>
                      {p.qty ? `${p.qty} restantes` : 'esgotada'}
                    </Etiqueta>
                  </a>
                ))}
              </div>
            ) : (
              <Vazio>Nenhum sabor com {ESTOQUE_BAIXO} ou menos.</Vazio>
            )}
          </Cartao>
        </div>
      </div>

      <Cartao className='mt-4'>
        <Titulo>Últimos pedidos</Titulo>
        {pedidos.length ? (
          <div className='grid'>
            {pedidos.slice(0, 6).map((p) => (
              <a key={p.id} href='#pedidos' className='flex flex-wrap items-center justify-between gap-2 py-2.5 border-b border-linha last:border-0'>
                <span>
                  <b>{nomeCliente(p)}</b> · {qtdPizzas(p)} pizzas · {brl(valorPedido(p))}
                  <small className='block text-[13px] text-mudo'>
                    {tempoDesde(dataPedido(p))} · retirada {p.dia_retirada || '—'}
                  </small>
                </span>
                <span className='flex gap-1.5'>
                  <Etiqueta className={STATUS[p.status]?.cor}>{STATUS[p.status]?.rotulo || p.status}</Etiqueta>
                  {!p.pago && <Etiqueta className='bg-ouro-claro text-ouro'>sem pagamento</Etiqueta>}
                </span>
              </a>
            ))}
          </div>
        ) : (
          <Vazio>Nenhum pedido em aberto.</Vazio>
        )}
      </Cartao>
    </>
  );
}
