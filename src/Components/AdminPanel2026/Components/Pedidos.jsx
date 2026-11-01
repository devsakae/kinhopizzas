import { child, get, getDatabase, onValue, ref, remove, update } from 'firebase/database';
import { useEffect, useState } from 'react';
import Loading from '../../Loading';
import PaginatedItems from './PedidosComPagination';

export default function Orders() {
  const [pedidosDb, setPedidosDb] = useState({});
  const [stats, setStats] = useState({ recente: 0, entregue: 0, preparado: 0 });
  const [impagos, setImpagos] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pedidos, setPedidos] = useState(null);
  const [totalItems, setTotalItems] = useState(10);
  const [hoje, ontem] = useState();
  const db = ref(getDatabase());

  const fetchOrders = async (populate) => {
    setLoading(true);
    setStats({ recente: 0, entregue: 0, preparado: 0 });
    setImpagos(0);
    if (populate) {
      const archDb = getDatabase();
      const dbRef = ref(archDb, '/pedidos');
      onValue(dbRef,(snapshot) => {
        setPedidosDb(snapshot.val());
      }, {
        onlyOnce: true
      });
    }
    else setLoading(false);
  }

  const moverArquivados = async () => {
    if (confirm('Confirma apagar todos os arquivados?')) {
      const archDb = getDatabase();
      const dbRef = ref(archDb, '/pedidos');
      onValue(dbRef,(snapshot) => {
        let updatePack = {};
        const chaves = Object.entries(snapshot.val());
        chaves.forEach(entry => {
          if (entry[1].status === 'entregue') {
            updatePack['arquivo/' + entry[0]] = entry[1];
            remove(ref(getDatabase(), 'pedidos/' + entry[0]))
          }
        });
        update(ref(getDatabase()), updatePack);
      }, {
        onlyOnce: true
      });
    }
  };

  const visualizarArquivados = async () => {
    const archDb = getDatabase();
      const dbRef = ref(archDb, '/arquivo');
      onValue(dbRef,(snapshot) => {
        setPedidosDb(snapshot.val());
      }, {
        onlyOnce: true
      });
  }

  const deletaPedido = async pedido => {
    if (confirm('Deseja mesmo deletar o pedido?')) {
      let novaQuantidade = {};
      await get(ref(getDatabase(), 'pizzas')).then((snapshot) => {
        if (snapshot.exists()) {
          for (let i = 0; i < pedido.detalhes.length; i++) {
            pedido.detalhes[i].id === 'massa'
              ? novaQuantidade['/pizzas/zumassa/qty'] = Number(pedido.detalhes[i].qty + snapshot.val()['zumassa'].qty)
              : novaQuantidade['/pizzas/' + pedido.detalhes[i].id + '/qty'] = Number(pedido.detalhes[i].qty + snapshot.val()[pedido.detalhes[i].id].qty)
          }
          update(ref(getDatabase()), novaQuantidade);
          remove(ref(getDatabase(), 'pedidos/' + pedido.id))
        }
      })
        .catch((err) => console.error(err));
    }
  }

  const sendZapMessage = pedido => {
    if (confirm('Usuário solicitou envio de mensagem. Avisar?')) {
      const zapMessage = `Fala *${pedido.notes || pedido.usuario}*!
  
Passando aqui só pra avisar que o seu pedido de ${pedido.total_pizzas} pizza(s), no valor de ${pedido.total_valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} já está pronto para retirada.

Nosso endereço ainda é o mesmo: https://maps.app.goo.gl/2Vbwxdt6XTDcq3An8`
      window.open('https://wa.me/' + pedido.phone + '?text=' + encodeURI(zapMessage));
    }
    return;
  }

  const changeStatus = async (status, pedido) => {
    if (status === 'recente' && pedido.phone) sendZapMessage(pedido)
    const hoje = new Date();
    get(child(db, `pedidos/${pedido.id}`))
      .then((snapshot) => {
        if (snapshot.exists()) {
          const updates = {};
          updates['pedidos/' + pedido.id] = {
            ...snapshot.val(),
            status: status,
            last_status_date: hoje
          };
          return update(db, updates);
        } else {
          alert('Erro de banco de dados');
        }
      })
      .catch((err) => console.error(err));
  }

  useEffect(() => {
    const agora = new Date();
    agora.setDate(agora.getDate() - 1);
    ontem(agora);
    fetchOrders(true);
    const temItemsPerPageLocal = localStorage?.getItem('kinhopizza_itemsperpage') || 20;
    setTotalItems(Number(temItemsPerPageLocal));
    return () => {};
  }, []);

  useEffect(() => {
    const myOrders = [];
    for (const key in pedidosDb) {
      setStats(prev => ({
        ...prev,
        [pedidosDb[key].status]: prev[pedidosDb[key].status] + 1,
      }));
      
      if (!pedidosDb[key].pago) setImpagos(prev => prev + 1);
      myOrders.push({ id: key, ...pedidosDb[key] });
    }
    myOrders.reverse();
    setPedidos(myOrders);
    setLoading(false);
  }, [pedidosDb])

  const visualizaTipo = tipo => {
    if (tipo === 'recente') {
      setLoading(true);
      const filtrados = pedidos?.filter(c => c.status === tipo);
      setPedidos(filtrados);
      return setLoading(false);
    }
  }

  if (loading) return <Loading />;

  if (pedidos) return (
    <div className='flex flex-col md:flex-row mt-4'>
      <div className='w-full md:w-2/12 flex flex-col items-center justify-around md:justify-start md:border-r-2 md:min-h-[400px] pb-8'>
        <div className='flex flex-row md:flex-col gap-4 mb-8'>
          <div className='flex flex-col text-3xl items-center dark:text-[#F9F5E9]'>
            {hoje
              ? pedidos?.filter((pedido) => new Date(pedido.data) > hoje).length
              : '0'}
            <span className='text-xs dark:text-[#F9F5E9]'>últimas 24h</span>
          </div>
          <div className='flex flex-col text-3xl items-center'>
            <span
              className={
                stats?.recente > 0
                  ? 'animate-pulse text-red-700 dark:text-red-300'
                  : 'animate-none'
              }
            >
              {stats?.recente}
            </span>
            <span className='text-xs dark:text-[#F9F5E9]'>pendentes</span>
          </div>
        </div>
        <div className='w-full flex flex-row flex-wrap md:flex-col items-center justify-center gap-4 px-4'>
          <button
            className='retro-button bg-amber-300 dark:text-black min-w-[150px] md:min-w-[150px] flex flex-row gap-1 items-center justify-center'
            onClick={() => fetchOrders(true) }
          >
            <span className='font-normal'>atualizar</span>
          </button>
          <button
            id='recente'
            className='retro-button bg-rose-300 dark:text-black min-w-[150px] md:min-w-[150px] flex flex-row gap-1 items-center justify-center'
            onClick={ () => visualizaTipo('recente') }
          >
            {stats?.recente} <span>pendente(s)</span>
          </button>
          <button
            className='retro-button dark:text-black bg-green-400 min-w-[150px] md:min-w-[150px]'
          >
            {stats?.preparado} pronto(s)
          </button>
          <button
            className='retro-button dark:text-black bg-gray-300 min-w-[150px] md:min-w-[150px]'
          >
            {stats?.entregue} arquivado(s)
          </button>
          <button
            className='retro-button bg-red-800 text-white min-w-[150px] md:min-w-[150px]'
          >
            {impagos} aguarda pgto
          </button>
          
          <button
            className='retro-button bg-red-600 dark:text-black min-w-[150px] md:min-w-[150px] flex flex-row gap-1 items-center justify-center'
            onClick={() => moverArquivados() }
          >
            deletar arq.
          </button>
          <button
            className='retro-button bg-gray-400 dark:text-black min-w-[150px] md:min-w-[150px] flex flex-row gap-1 items-center justify-center'
            onClick={() => visualizarArquivados()}
          >
            ver arquivados
          </button>

        </div>
      </div>
      <div className='flex flex-col items-center justify-center w-full md:w-10/12'>
        <div className='flex flex-col w-11/12 gap-y-4 pb-6 items-center min-h-[200px]'>
          {pedidos && pedidos?.length > 0 ? (
            <>
              <PaginatedItems
                pedidos={pedidos.splice(0,100)}
                itemsPerPage={totalItems}
                deletaPedido={deletaPedido}
                changeStatus={changeStatus}
              />
            </>
          ) : (
            'Nenhum pedido registrado.'
          )}
        </div>
      </div>
    </div>
  );
}
