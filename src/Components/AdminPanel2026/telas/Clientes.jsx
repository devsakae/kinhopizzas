import { useEffect, useState } from 'react';
import { useAdmin } from '../AdminContext';
import { Cabecalho, Cartao, campo, Vazio } from '../ui';
import { brl, dataCurta, dataPedido, nomeCliente, qtdPizzas, soDigitos, valorPedido } from '../util';

export default function Clientes() {
  const { pedidos, arquivo, carregarArquivo } = useAdmin();
  const [busca, setBusca] = useState('');
  const [ordem, setOrdem] = useState('total');

  useEffect(() => {
    carregarArquivo().catch(() => {});
  }, [carregarArquivo]);

  const grupos = {};
  [...pedidos, ...(arquivo || [])].forEach((p) => {
    const nome = nomeCliente(p);
    const fone = soDigitos(p.phone);
    const chave = fone || nome.toLowerCase();
    const g = (grupos[chave] ||= { nome, fone: p.phone || '', pedidos: 0, pizzas: 0, total: 0, ultimo: null });
    g.pedidos += 1;
    g.pizzas += qtdPizzas(p);
    g.total += valorPedido(p);
    const d = dataPedido(p);
    if (d && (!g.ultimo || d > g.ultimo)) {
      g.ultimo = d;
      g.nome = nome;
    }
  });

  const termo = busca.trim().toLowerCase();
  const lista = Object.values(grupos)
    .filter((c) => !termo || c.nome.toLowerCase().includes(termo) || soDigitos(c.fone).includes(soDigitos(termo) || '§'))
    .sort((a, b) =>
      ordem === 'recente' ? (b.ultimo?.getTime() || 0) - (a.ultimo?.getTime() || 0) : ordem === 'pedidos' ? b.pedidos - a.pedidos : b.total - a.total,
    );

  return (
    <>
      <Cabecalho
        titulo='Clientes'
        subtitulo={arquivo ? `${Object.keys(grupos).length} clientes, a partir do histórico de pedidos.` : 'Carregando histórico...'}
      />
      <div className='flex flex-wrap gap-2.5 mb-4'>
        <input
          id='busca-clientes'
          type='search'
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder='Buscar nome ou telefone'
          aria-label='Buscar cliente'
          className={campo + ' sm:max-w-80'}
        />
        <select id='ordem-clientes' value={ordem} onChange={(e) => setOrdem(e.target.value)} className={campo + ' w-auto'} aria-label='Ordenar por'>
          <option value='total'>Maior gasto</option>
          <option value='pedidos'>Mais pedidos</option>
          <option value='recente'>Pedido mais recente</option>
        </select>
      </div>

      <Cartao className='p-0 lg:p-0 overflow-x-auto'>
        <table className='w-full text-[15px]'>
          <thead className='hidden md:table-header-group'>
            <tr className='text-left text-[13px] text-mudo'>
              <th className='font-semibold px-4 py-2.5'>Cliente</th>
              <th className='font-semibold px-4 py-2.5'>WhatsApp</th>
              <th className='font-semibold px-4 py-2.5 text-right'>Pedidos</th>
              <th className='font-semibold px-4 py-2.5 text-right'>Pizzas</th>
              <th className='font-semibold px-4 py-2.5 text-right'>Total gasto</th>
              <th className='font-semibold px-4 py-2.5 text-right'>Último</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.nome + c.fone} className='border-t border-linha grid grid-cols-2 gap-x-3 px-4 py-2.5 md:table-row md:p-0'>
                <td className='md:px-4 md:py-2.5 font-bold col-span-2'>{c.nome}</td>
                <td className='md:px-4 md:py-2.5 text-mudo col-span-2'>{c.fone || '—'}</td>
                <td className='md:px-4 md:py-2.5 md:text-right'>
                  <span className='md:hidden text-mudo'>Pedidos: </span>
                  {c.pedidos}
                </td>
                <td className='md:px-4 md:py-2.5 md:text-right'>
                  <span className='md:hidden text-mudo'>Pizzas: </span>
                  {c.pizzas}
                </td>
                <td className='md:px-4 md:py-2.5 md:text-right font-semibold'>{brl(c.total)}</td>
                <td className='md:px-4 md:py-2.5 md:text-right text-mudo'>
                  <span className='md:hidden'>último </span>
                  {dataCurta(c.ultimo)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!lista.length && <Vazio>Nenhum cliente encontrado.</Vazio>}
      </Cartao>
    </>
  );
}
