import { useEffect, useState } from 'react';
import { useAdmin } from '../AdminContext';
import { Barras, Cabecalho, Cartao, Kpi, Segmento, Titulo, Vazio } from '../ui';
import { brl, dataPedido, itensPedido, nomeCliente, qtdPizzas, valorPedido } from '../util';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export default function Relatorios() {
  const { pedidos, arquivo, carregarArquivo } = useAdmin();
  const [periodo, setPeriodo] = useState('6');

  useEffect(() => {
    carregarArquivo().catch(() => {});
  }, [carregarArquivo]);

  if (!arquivo) return <Vazio>Carregando histórico de pedidos...</Vazio>;

  const hoje = new Date();
  const inicio = periodo === 'tudo' ? null : new Date(hoje.getFullYear(), hoje.getMonth() - Number(periodo) + 1, 1);
  const todos = [...pedidos, ...arquivo].filter((p) => {
    const d = dataPedido(p);
    return d && (!inicio || d >= inicio);
  });

  const faturamento = todos.reduce((s, p) => s + valorPedido(p), 0);
  const pizzas = todos.reduce((s, p) => s + qtdPizzas(p), 0);
  const clientes = new Set(todos.map((p) => nomeCliente(p).toLowerCase())).size;

  const porMes = {};
  todos.forEach((p) => {
    const d = dataPedido(p);
    const chave = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}`;
    porMes[chave] = (porMes[chave] || 0) + valorPedido(p);
  });
  const meses = Object.keys(porMes).sort().slice(-12);
  const maiorMes = Math.max(1, ...meses.map((m) => porMes[m]));
  const melhorMes = meses.reduce((a, b) => (porMes[b] > (porMes[a] || 0) ? b : a), meses[0]);
  const nomeMes = (chave) => {
    const [ano, mes] = chave.split('-');
    return `${MESES[Number(mes)]}/${ano.slice(2)}`;
  };

  const sabores = {};
  todos.forEach((p) =>
    itensPedido(p).forEach((i) => {
      sabores[i.name] = (sabores[i.name] || 0) + (Number(i.qty) || 0);
    }),
  );
  const topSabores = Object.entries(sabores)
    .map(([rotulo, valor]) => ({ rotulo, valor }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 10);

  return (
    <>
      <Cabecalho
        titulo={melhorMes ? `Melhor mês: ${nomeMes(melhorMes)}` : 'Relatórios'}
        subtitulo='Faturamento e sabores, somando pedidos em aberto e arquivados.'
      >
        <Segmento opcoes={[['6', '6 meses'], ['12', '12 meses'], ['tudo', 'Tudo']]} valor={periodo} aoMudar={setPeriodo} />
      </Cabecalho>

      <div className='grid gap-3 grid-cols-2 xl:grid-cols-4 mb-4'>
        <Kpi rotulo='Pizzas vendidas' valor={pizzas.toLocaleString('pt-BR')} />
        <Kpi rotulo='Faturamento' valor={brl(faturamento)} />
        <Kpi rotulo='Clientes' valor={clientes.toLocaleString('pt-BR')} />
        <Kpi rotulo='Ticket médio' valor={brl(todos.length ? faturamento / todos.length : 0)} />
      </div>

      <div className='grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]'>
        <Cartao>
          <Titulo>Faturamento por mês</Titulo>
          {meses.length ? (
            <div className='flex items-end gap-2 h-56 pt-2 overflow-x-auto'>
              {meses.map((m) => (
                <div key={m} className='flex-1 min-w-9 h-full flex flex-col items-center justify-end gap-1.5 text-[13px] text-mudo'>
                  <b className='text-tinta text-[12px] whitespace-nowrap'>{(porMes[m] / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil</b>
                  <i
                    className={`block w-full rounded-t-lg rounded-b-sm ${m === melhorMes ? 'bg-tomate' : 'bg-folha'}`}
                    style={{ height: `${(porMes[m] / maiorMes) * 78}%` }}
                  />
                  {nomeMes(m)}
                </div>
              ))}
            </div>
          ) : (
            <Vazio>Sem pedidos no período.</Vazio>
          )}
        </Cartao>
        <Cartao>
          <Titulo>Sabores mais vendidos</Titulo>
          <Barras itens={topSabores} vazio='Sem pedidos no período.' />
        </Cartao>
      </div>
    </>
  );
}
