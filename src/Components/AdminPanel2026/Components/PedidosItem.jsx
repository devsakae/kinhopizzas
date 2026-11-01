import { child, get, getDatabase, ref, update } from 'firebase/database';
import { useEffect, useState } from 'react';


function OrderItem({ pedido, deletaPedido }) {
  const [localItem, setLocalItem] = useState();
  const [loading, setLoading] = useState(false);
  const last_date = new Date(pedido?.last_status_date);
  const db = ref(getDatabase());

  const sendZapMessage = pedido => {
    let mensagem = `Olá ${pedido.usuario}! Passando pra avisar que a pizza tá pronta! %0A%0ASeu pedido de *${pedido.total_pizzas} pizza${pedido.total_pizzas > 1 ? 's' : ''}* já está disponível para retirada aqui na rua Manoel Antunes Corrêa, 2171.`;
    if (!pedido.pago)
      mensagem += `%0A%0ALembrando que o valor do seu pedido fechou em _${pedido.total_valor.toLocaleString('pt-br', { style: 'currency', currency: 'BRL' })}_ e pode ser pago com Pix na chave pix@kinhopizza.com (titular Marcos Pulceno de Medeiros). Ah, também aceitamos os cartões Visa, Elo e PicPay.`;
    if (
      confirm('Usuário informou telefone, deseja informar alteração no status?')
    )
      return window.open(`http://wa.me/${pedido.phone}?text=${mensagem}`);
  };

  useEffect(() => {
    setLocalItem(pedido);
    return () => {};
  }, []);

  useEffect(() => {
    return () => {};
  }, [localItem]);

  const mudaPagamento = async pedido => {
    if (!pedido?.id) {
      return alert('Atualize a página antes');
    }
    setLocalItem({ ...pedido, pago: !pedido.pago });
    return update(db, { ['pedidos/' + pedido.id + '/pago']: !pedido.pago });
  };

  const changeItemStatus = async (status, pedido) => {
    if (!pedido?.id) return console.error('Erro no id #2');
    if (status === 'preparado' && pedido.phone) sendZapMessage(pedido);
    setLoading(true);
    const hoje = new Date();
    get(child(db, `pedidos/${pedido.id}`))
      .then((snapshot) => {
        if (snapshot.exists()) {
          const updates = {};
          updates['pedidos/' + pedido.id] = {
            ...snapshot.val(),
            status: status,
            last_status_date: hoje,
          };
          setLocalItem({
            ...snapshot.val(),
            status: status,
            last_status_date: hoje,
          });
          return update(db, updates);
        } else {
          alert('Erro de banco de dados');
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  if (loading)
    return (
      <div
        className={`flex flex-col p-4 border-2 rounded-md gap-4 md:gap-0 md:flex-row bg-gradient-to-br text-center items-center w-full h-24 ${
          localItem?.status === 'entregue'
            ? 'from-stone-50 to-neutral-200 opacity-80'
            : 'from-yellow-200 to-orange-400 '
        }`}
      >
        Atualizando...
      </div>
    );
  else
    return (
      <div
        className={`flex flex-col p-4 border-2 dark:border-green-950 rounded-md gap-4 md:gap-0 md:flex-row bg-gradient-to-br text-center items-center w-full ${
          localItem?.status === 'entregue'
            ? 'from-stone-50 to-neutral-400 opacity-80'
            : 'from-yellow-200 to-orange-400 '
        }`}
      >
        <div className='md:hidden text-black flex flex-col justify-center items-center w-full'>
          <h2 className='text-lg tracking-wide font-semibold'>
            {localItem?.usuario || localItem?.notes}
          </h2>
          <h4 className='text-xs'>Pedido {localItem?.id}</h4>
          <h4 className='text-xs'>
            Efetuado: {new Date(localItem?.data).toLocaleString('pt-BR')}
          </h4>
          <h4 className='text-xs'>Retirada: {localItem?.dia_retirada}</h4>
        </div>
        <div className='flex flex-row w-full items-center justify-start md:w-6/12'>
          <div className='hidden md:flex gap-1 flex-col items-start justify-start text-sm dark:text-black min-w-96'>
            <h2 className='text-base font-semibold'>
              {localItem?.usuario || localItem?.notes}
            </h2>
            <h4 className='text-xs'>Pedido {localItem?.id}</h4>
            <h4 className='text-xs'>
              Efetuado: {new Date(localItem?.data).toLocaleString('pt-BR')}
            </h4>
            <h4 className='text-xs'>Retirada: {localItem?.dia_retirada}</h4>
          </div>
          <div className='flex flex-row md:flex-col w-full items-center justify-center gap-2'>
            {localItem?.status !== 'entregue' && (
              <button
                className='text-xs px-4 py-1 rounded-lg border-2 border-red-900 hover:border-red-500 hover:text-red-800 text-red-950'
                onClick={() => deletaPedido(localItem)}
              >
                Cancelar
              </button>
            )}
            <button
              className={`text-xs px-4 py-1 rounded-lg border-[0.5px] ${localItem?.pago ? 'border-green-900 bg-green-600 hover:bg-green-400 text-black' : 'border-red-900 bg-red-500 text-white hover:bg-red-600 font-semibold'}`}
              onClick={() => mudaPagamento(localItem)}
            >
              {localItem?.total_valor.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </button>
          </div>
        </div>

        <div className='w-full md:w-4/12 flex flex-row flex-wrap gap-x-2 gap-y-1 items-center justify-center md:justify-start'>
          <div className='text-xs pl-0 px-2 py-1 rounded-full bg-fuchsia-300 dark:bg-fuchsia-900 border-2 border-fuchsia-600 border-opacity-30'>
            <span className='font-bold border-r-2 dark:text-white border-fuchsia-600 border-opacity-30 px-2 py-1 rounded-full mr-1'>
              {localItem?.total_pizzas}
            </span>
            <span className='lowercase dark:text-white'>total</span>
          </div>
          {localItem?.detalhes?.map((p, i) => (
            <div
              key={i}
              className='text-xs pl-0 px-2 py-1 rounded-full bg-slate-200 dark:bg-slate-900 border-2 border-slate-500 border-opacity-30'
            >
              <span className='font-bold border-r-2 border-slate-500 border-opacity-30 px-2 py-1 rounded-full mr-1 dark:text-white'>
                {p.qty}
              </span>
              <span className='lowercase dark:text-white'>{p.name}</span>
            </div>
          ))}
        </div>

        <div className='w-full md:w-2/12 flex flex-row items-center justify-center text-sm'>
          {localItem?.status === 'recente' ? (
            <button
              className='retro-button bg-red-400 text-stone-800 font-semibold tracking-wide min-w-[250px] md:min-w-[200px] min-h-[40px]'
              onClick={() => changeItemStatus('preparado', localItem)}
            >
              <div className='text-sm'>Aguardando produção</div>
              <div className='font-light text-xs'>
                (clique para alterar status)
              </div>
            </button>
          ) : localItem?.status === 'preparado' ? (
            <button
              className='retro-button bg-green-400 text-black min-w-[250px] md:min-w-[200px] min-h-[40px]'
              onClick={() => changeItemStatus('entregue', localItem)}
            >
              <div className='text-sm'>Pronta para retirada</div>
              <div className='font-light text-xs'>
                (clique para alterar status)
              </div>
            </button>
          ) : (
            <div className='text-black disabled:font-extralight flex flex-row flex-nowrap items-center justify-center md:flex-col w-full  gap-1'>
              <div>Entregue em</div>
              <div>{new Date(last_date).toLocaleString('pt-BR')}</div>
            </div>
          )}
        </div>
      </div>
    );
}

export default OrderItem;
