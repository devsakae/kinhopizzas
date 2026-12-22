import { useState } from 'react';
import { useAdmin } from '../AdminContext';
import { Botao, Cabecalho, campo, Chave, Confirmacao, Etiqueta, Icone, Modal, Segmento, Vazio } from '../ui';
import {
  brl, composicaoDoItem, dataPedido, itensPedido, linkWhatsApp, mensagemPronta, nomeCliente, qtdPizzas, STATUS, tempoDesde,
  valorPedido,
} from '../util';

const COLUNAS = ['recente', 'preparado', 'entregue'];
const UM_DIA = 24 * 60 * 60 * 1000;
const LIMITE_ENTREGUES = 20;

function CartaoPedido({ pedido, somenteLeitura, aoAvancar, aoPagar, aoAbrir, aoWhatsApp, aoCancelar }) {
  const st = STATUS[pedido.status] || STATUS.entregue;
  return (
    <article className='bg-white border border-linha rounded-2xl p-3.5 grid gap-2.5'>
      <button type='button' onClick={aoAbrir} className='flex justify-between items-start gap-2 text-left'>
        <span className='min-w-0'>
          <b className='block truncate'>{nomeCliente(pedido)}</b>
          <small className='block text-[13px] text-mudo'>
            {tempoDesde(dataPedido(pedido))} · retirada {pedido.dia_retirada || '—'}
          </small>
        </span>
        <Etiqueta className={st.cor}>{qtdPizzas(pedido)} pz</Etiqueta>
      </button>
      <div className='flex flex-wrap gap-1.5'>
        {itensPedido(pedido).map((i, idx) => (
          <span key={idx} className='text-[13px] bg-fundo border border-linha rounded-full px-2.5 py-px'>
            <b className='mr-1'>{i.qty}</b>
            {i.name}
          </span>
        ))}
      </div>
      {!somenteLeitura && (
        <div className='grid grid-cols-[auto_minmax(0,1fr)] gap-2 lg:flex lg:flex-wrap lg:gap-1.5 lg:items-center'>
          <button
            type='button'
            onClick={aoPagar}
            className={`min-h-11 lg:min-h-10 px-3 rounded-xl text-sm font-bold ${pedido.pago ? 'bg-menta text-folha' : 'bg-ouro-claro text-ouro'}`}
            title='Alternar pagamento'
          >
            {brl(valorPedido(pedido))} · {pedido.pago ? 'pago' : 'a pagar'}
          </button>
          {pedido.phone && pedido.status !== 'entregue' && (
            <button type='button' onClick={aoWhatsApp} aria-label='Abrir WhatsApp' className='w-10 h-10 hidden lg:grid place-items-center rounded-xl border border-linha text-folha'>
              <Icone nome='whatsapp' />
            </button>
          )}
          {pedido.status === 'recente' && (
            <button type='button' onClick={aoCancelar} aria-label='Cancelar pedido' className='w-10 h-10 hidden lg:grid place-items-center rounded-xl border border-linha text-tomate'>
              <Icone nome='lixo' />
            </button>
          )}
          {st.proximo && (
            <Botao tipo='verde' className='lg:ml-auto lg:min-h-10 text-[15px] lg:text-sm' onClick={aoAvancar}>
              {st.acao}
            </Botao>
          )}
        </div>
      )}
      {somenteLeitura && <p className='text-[13px] text-mudo'>Arquivado · {brl(valorPedido(pedido))}</p>}
    </article>
  );
}

export default function Pedidos() {
  const { pedidos, pizzas, arquivo, carregarArquivo, config, mudarStatus, alternarPago, cancelarPedido, arquivarEntregues } = useAdmin();
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const [coluna, setColuna] = useState('recente');
  const [verArquivo, setVerArquivo] = useState(false);
  const [limite, setLimite] = useState(LIMITE_ENTREGUES);
  const [aberto, setAberto] = useState(null);
  const [confirmar, setConfirmar] = useState(null);
  const [mostrarBusca, setMostrarBusca] = useState(false);

  const fonte = verArquivo ? arquivo || [] : pedidos;
  const termo = busca.trim().toLowerCase();
  const visiveis = fonte.filter((p) => {
    if (termo && !(nomeCliente(p) + ' ' + (p.phone || '') + ' ' + p.id).toLowerCase().includes(termo)) return false;
    if (filtro === 'nao' && p.pago) return false;
    if (filtro === 'hoje') {
      const d = dataPedido(p);
      if (!d || Date.now() - d.getTime() > UM_DIA) return false;
    }
    return true;
  });

  const abrirWhatsApp = (pedido) => {
    const link = linkWhatsApp(pedido, mensagemPronta(pedido, config));
    if (link) window.open(link, '_blank', 'noopener');
  };

  const avancar = (pedido) => {
    const proximo = STATUS[pedido.status]?.proximo;
    if (!proximo) return;
    if (proximo === 'preparado' && config.avisarWhatsApp && pedido.phone) abrirWhatsApp(pedido);
    mudarStatus(pedido, proximo).catch(() => {});
    setAberto(null);
  };

  const alternarArquivo = async () => {
    if (!verArquivo) await carregarArquivo().catch(() => {});
    setVerArquivo((v) => !v);
    setColuna(verArquivo ? 'recente' : 'entregue');
  };

  const pedirCancelamento = (pedido) =>
    setConfirmar({
      titulo: 'Cancelar pedido?',
      texto: `O pedido de ${nomeCliente(pedido)} (${qtdPizzas(pedido)} pizzas) será apagado e as pizzas voltam para o estoque.`,
      confirmar: 'Cancelar pedido',
      perigo: true,
      acao: () => cancelarPedido(pedido).catch(() => {}),
    });

  const pedirArquivamento = () => {
    const n = pedidos.filter((p) => p.status === 'entregue').length;
    setConfirmar({
      titulo: 'Arquivar entregues?',
      texto: n
        ? `${n} pedido(s) entregue(s) saem do quadro e vão para o arquivo. Eles continuam nos relatórios e em "Ver arquivados".`
        : 'Não há pedidos entregues para arquivar.',
      confirmar: 'Arquivar',
      acao: () => arquivarEntregues().catch(() => {}),
    });
  };

  const contagem = (s) => visiveis.filter((p) => p.status === s).length;

  return (
    <>
      <Cabecalho
        titulo={verArquivo ? 'Pedidos arquivados' : 'Pedidos'}
        subtitulo={
          verArquivo ? (
            `${fonte.length} pedidos no arquivo.`
          ) : (
            <span className='hidden lg:inline'>Na fila, pronta, entregue. Ao marcar como pronta, o WhatsApp do cliente abre com a mensagem.</span>
          )
        }
      >
        <span className='lg:hidden flex gap-2'>
          <button
            type='button'
            onClick={() => setMostrarBusca((v) => !v)}
            aria-pressed={mostrarBusca}
            aria-label='Buscar e filtrar'
            className={`w-11 h-11 grid place-items-center rounded-xl border ${mostrarBusca || termo || filtro !== 'todos' ? 'bg-verde text-white border-verde' : 'bg-white border-linha'}`}
          >
            <Icone nome='busca' />
          </button>
          <button
            type='button'
            onClick={alternarArquivo}
            aria-pressed={verArquivo}
            aria-label={verArquivo ? 'Voltar aos pedidos' : 'Ver arquivados'}
            className={`w-11 h-11 grid place-items-center rounded-xl border ${verArquivo ? 'bg-verde text-white border-verde' : 'bg-white border-linha'}`}
          >
            <Icone nome='arquivo' />
          </button>
        </span>
        <span className='hidden lg:flex gap-2'>
          <Botao onClick={alternarArquivo}>{verArquivo ? 'Voltar aos pedidos' : 'Ver arquivados'}</Botao>
          {!verArquivo && (
            <Botao tipo='verde' onClick={pedirArquivamento}>
              <Icone nome='arquivo' /> Arquivar entregues
            </Botao>
          )}
        </span>
      </Cabecalho>

      <div className={`${mostrarBusca ? 'flex' : 'hidden'} lg:flex flex-wrap gap-2.5 mb-4`}>
        <label className='relative w-full sm:w-80'>
          <span className='absolute left-3 top-1/2 -translate-y-1/2 text-mudo'>
            <Icone nome='busca' className='w-[18px] h-[18px]' />
          </span>
          <input
            id='busca-pedidos'
            type='search'
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder='Buscar cliente, telefone ou código'
            className={campo + ' pl-9'}
            aria-label='Buscar pedidos'
          />
        </label>
        <Segmento
          className='w-full sm:w-auto'
          opcoes={[['todos', 'Todos'], ['nao', 'Sem pagamento'], ['hoje', 'Últimas 24 h']]}
          valor={filtro}
          aoMudar={setFiltro}
        />
      </div>

      {!verArquivo && (
        <Segmento
          className='lg:hidden w-full mb-3'
          opcoes={COLUNAS.map((s) => [s, `${STATUS[s].rotulo} ${contagem(s)}`])}
          valor={coluna}
          aoMudar={setColuna}
        />
      )}

      <div className={verArquivo ? 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3' : 'grid gap-3.5 lg:grid-cols-3'}>
        {verArquivo
          ? visiveis.slice(0, limite).map((p) => (
              <CartaoPedido key={p.id} pedido={p} somenteLeitura aoAbrir={() => setAberto({ ...p, arquivado: true })} />
            ))
          : COLUNAS.map((s) => {
              const lista = visiveis.filter((p) => p.status === s);
              const mostrados = s === 'entregue' ? lista.slice(0, limite) : lista;
              return (
                <section key={s} className={`${coluna === s ? 'flex' : 'hidden'} lg:flex flex-col gap-2.5 lg:bg-[#efece4] lg:rounded-2xl lg:p-3`}>
                  <h3 className='hidden lg:flex justify-between items-center px-1.5 font-bold'>
                    {STATUS[s].rotulo}
                    <Etiqueta className={STATUS[s].cor}>{lista.length}</Etiqueta>
                  </h3>
                  {s === 'entregue' && lista.length > 0 && (
                    <Botao tipo='verde' className='lg:hidden' onClick={pedirArquivamento}>
                      <Icone nome='arquivo' /> Arquivar entregues
                    </Botao>
                  )}
                  {mostrados.map((p) => (
                    <CartaoPedido
                      key={p.id}
                      pedido={p}
                      aoAbrir={() => setAberto(p)}
                      aoAvancar={() => avancar(p)}
                      aoPagar={() => alternarPago(p).catch(() => {})}
                      aoWhatsApp={() => abrirWhatsApp(p)}
                      aoCancelar={() => pedirCancelamento(p)}
                    />
                  ))}
                  {!lista.length && <Vazio>Nenhum pedido.</Vazio>}
                  {lista.length > mostrados.length && (
                    <Botao onClick={() => setLimite((l) => l + LIMITE_ENTREGUES)}>Mostrar mais {lista.length - mostrados.length}</Botao>
                  )}
                </section>
              );
            })}
      </div>
      {verArquivo && !visiveis.length && <Vazio>Nenhum pedido arquivado encontrado.</Vazio>}
      {verArquivo && visiveis.length > limite && (
        <div className='mt-3 text-center'>
          <Botao onClick={() => setLimite((l) => l + LIMITE_ENTREGUES)}>Mostrar mais</Botao>
        </div>
      )}

      <DetalhePedido
        pedido={aberto && (aberto.arquivado ? aberto : pedidos.find((p) => p.id === aberto.id))}
        avisa={!!config.avisarWhatsApp}
        pizzas={pizzas}
        aoFechar={() => setAberto(null)}
        aoAvancar={avancar}
        aoPagar={(p) => alternarPago(p).catch(() => {})}
        aoWhatsApp={abrirWhatsApp}
        aoCancelar={(p) => {
          setAberto(null);
          pedirCancelamento(p);
        }}
      />

      <Confirmacao
        dados={confirmar}
        aoFechar={() => setConfirmar(null)}
        aoConfirmar={() => {
          confirmar?.acao();
          setConfirmar(null);
        }}
      />
    </>
  );
}

function DetalhePedido({ pedido, pizzas, avisa, aoFechar, aoAvancar, aoPagar, aoWhatsApp, aoCancelar }) {
  if (!pedido) return null;
  const st = STATUS[pedido.status] || STATUS.entregue;
  const somenteLeitura = !!pedido.arquivado;
  const data = dataPedido(pedido);
  return (
    <Modal aberto aoFechar={aoFechar} titulo={nomeCliente(pedido)}>
      <div className='flex flex-wrap gap-1.5'>
        <Etiqueta className={st.cor}>{somenteLeitura ? 'arquivado' : st.rotulo}</Etiqueta>
        <Etiqueta className={pedido.pago ? 'bg-menta text-folha' : 'bg-ouro-claro text-ouro'}>
          {pedido.pago ? 'pago' : 'a pagar'}
        </Etiqueta>
      </div>
      <dl className='grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[15px] bg-fundo rounded-xl p-3'>
        <dt className='text-mudo'>Feito em</dt>
        <dd>{data ? data.toLocaleString('pt-BR') : '—'}</dd>
        <dt className='text-mudo'>Retirada</dt>
        <dd>{pedido.dia_retirada || '—'}</dd>
        <dt className='text-mudo'>WhatsApp</dt>
        <dd>{pedido.phone || 'não informado'}</dd>
        <dt className='text-mudo'>Código</dt>
        <dd className='break-all text-[13px]'>{pedido.id}</dd>
      </dl>
      <div className='grid'>
        {itensPedido(pedido).map((i, idx) => (
          <div key={idx} className='flex justify-between py-2 border-b border-linha last:border-0'>
            <span>
              <b className='text-folha mr-2'>{i.qty}×</b>
              {i.name}
              {composicaoDoItem(i, pizzas) && (
                <small className='block text-[13px] text-mudo'>
                  {composicaoDoItem(i, pizzas).map((c) => `${c.qty} ${c.name}`).join(', ')}
                </small>
              )}
            </span>
            <span>{brl(i.price)}</span>
          </div>
        ))}
      </div>
      <div className='flex justify-between text-lg font-extrabold'>
        <span>Total</span>
        <span>{brl(valorPedido(pedido))}</span>
      </div>
      {!somenteLeitura && (
        <>
          <div className='flex items-center justify-between gap-4'>
            <span>
              Pagamento recebido
              <small className='block text-[13px] text-mudo'>{pedido.pago ? 'pago' : 'Pix ou cartão na retirada'}</small>
            </span>
            <Chave ligado={!!pedido.pago} rotulo='Pagamento recebido' aoMudar={() => aoPagar(pedido)} />
          </div>
          <div className='grid grid-cols-2 gap-2'>
            {pedido.phone && <Botao onClick={() => aoWhatsApp(pedido)}>WhatsApp</Botao>}
            {pedido.status === 'recente' && (
              <Botao tipo='perigo' onClick={() => aoCancelar(pedido)}>
                Cancelar
              </Botao>
            )}
            {st.proximo && (
              <Botao tipo='verde' className='col-span-2' onClick={() => aoAvancar(pedido)}>
                {st.acao}
                {st.proximo === 'preparado' && avisa && pedido.phone ? ' e avisar' : ''}
              </Botao>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
