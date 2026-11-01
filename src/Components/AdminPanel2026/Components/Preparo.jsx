import {
  Calendar,
  Pizza,
  CreditCard,
  Users,
  BookOpen,
} from 'lucide-react';
import { child, get, getDatabase, onValue, ref, set } from 'firebase/database';
import { useEffect, useState } from 'react';
import Loading from '../../Loading';

export const Preparo = () => {
  const [dbPedidos, setDbPedidos] = useState({});
  const [arqPedidos, setArqPedidos] = useState({});
  const [loading, setLoading] = useState(false);
  const [pedidos, setPedidos] = useState();
  const [historico, setHistorico] = useState(null);
  const [totalPendentes, setTotalPendentes] = useState(0);
  const [dias, setDias] = useState();
  const [alerta, setAlerta] = useState('');
  const [estatisticas, setEstatisticas] = useState({
    pizzas: 0,
    faturamento: 0,
    clientes: [],
  });
  const dbRef = ref(getDatabase());

  const getAllOrders = async () => {
    const archDb = getDatabase();
    const dbRef = ref(archDb, '/pedidos');
    onValue(dbRef, (snapshot) => {
      setDbPedidos(snapshot.val());
    }, {
      onlyOnce: true
    });
  };

  const getOldOrders = async () => {
    const archDb = getDatabase();
    const dbRef = ref(archDb, '/arquivo');
    onValue(dbRef, (snapshot) => {
      setArqPedidos(snapshot.val());
    }, {
      onlyOnce: true
    });
  }

  const calculaStats = () => {
    let allPizzas = { ...dbPedidos, ...arqPedidos };
    const allPizzasMadeEver = {};
    const toDoPizzas = {};
    for (const key in allPizzas) {
      const getName =
        allPizzas[key].notes || allPizzas[key].usuario;
      const statsPack = {
        pedido_cliente: getName,
        pedido_pizzas: allPizzas[key].total_pizzas,
        pedido_valor: allPizzas[key].total_valor,
      };
      setEstatisticas((prev) => ({
        pizzas: prev.pizzas + statsPack.pedido_pizzas,
        faturamento: prev.faturamento + statsPack.pedido_valor,
        clientes: new Set([...prev.clientes, statsPack.pedido_cliente])
      }));
      allPizzas[key].detalhes.forEach((pizza) => {
        allPizzasMadeEver[pizza.id]
          ? (allPizzasMadeEver[pizza.id].qty += pizza.qty)
          : (allPizzasMadeEver[pizza.id] = {
            qty: pizza.qty,
            name: pizza.name,
          });
        if (allPizzas[key].status === 'recente') {
          toDoPizzas[pizza.id]
            ? (toDoPizzas[pizza.id].qty += pizza.qty)
            : (toDoPizzas[pizza.id] = {
              qty: pizza.qty,
              name: pizza.name,
            });
          setTotalPendentes(state => state += pizza.qty)
        }
      });
    }
    setHistorico(allPizzasMadeEver);
    setPedidos(toDoPizzas);
  }

  useEffect(() => {
    setLoading(true);
    getAllOrders();
    getOldOrders();
    fetchDeliveryDays();
    return () => { };
  }, []);

  useEffect(() => {
    calculaStats();
    setLoading(false);
  }, [arqPedidos])

  const fetchDeliveryDays = async () => {
    get(child(dbRef, 'dias'))
      .then((snapshot) => {
        let semana = [];
        for (const key in snapshot.val()) {
          semana.push(snapshot.val()[key]);
        }
        setDias(semana);
      })
      .catch((err) => alert(err));
  }

  const seleciona = (idx) => {
    const db = getDatabase();
    set(ref(db, 'dias/' + idx), { ...dias[idx], entrega: !dias[idx].entrega })
      .then(() => {
        setAlerta('Calendário ajustado.');
        setTimeout(() => setAlerta(''), 10000);
      })
      .catch((err) => {
        console.error(err);
        alert('Erro ao alterar dia de entrega.');
      })
    return setDias((prev) => prev.toSpliced(idx, 1, { ...prev[idx], entrega: !prev[idx].entrega }))
  }

  loading && <Loading />;

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#1c1c1c] font-sans">

      <main className="px-5 pt-6 space-y-7 max-w-md mx-auto">
        <section className="space-y-3">
          <div className="flex items-center gap-2.5 text-[#1b4332]">
            <Calendar className="w-5 h-5 stroke-[2.2]" />
            <h2 className="text-lg font-semibold text-[#212529]">Dias de entrega</h2>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {dias?.map((d, idx) => {
              return (
                <button
                  key={d}
                  id={d.id}
                  onClick={() => seleciona(idx)}
                  className={`h-11 rounded-lg text-xs font-semibold transition-all duration-150 ${d.entrega
                    ? 'bg-[#1b4332] text-white shadow-sm'
                    : 'bg-[#e9ecef] text-[#495057] hover:bg-[#dee2e6]'
                    }`}
                >
                  {d.id}
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[#212529] px-0.5">Estatísticas</h2>
          <div className="space-y-3">
            <div className="bg-white border border-[#dce1e3] rounded-2xl p-4 flex items-center gap-4 shadow-sm relative overflow-hidden border-l-[5px] border-l-[#1b4332]">
              <div className="w-12 h-12 rounded-xl bg-[#c1ecd4] flex items-center justify-center shrink-0">
                <Pizza className="w-6 h-6 text-[#1b4332]" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#6c757d] uppercase tracking-wider">
                  TOTAL DE PIZZAS FEITAS
                </p>
                <h3 className="text-2xl font-bold text-[#1b4332]">{estatisticas?.pizzas.toLocaleString('pt-br')}</h3>
              </div>
            </div>

            <div className="bg-white border border-[#dce1e3] rounded-2xl p-4 flex items-center gap-4 shadow-sm border-l-[5px] border-l-[#a5d0b9]">
              <div className="w-12 h-12 rounded-xl bg-[#e9ecef] flex items-center justify-center shrink-0">
                <CreditCard className="w-6 h-6 text-[#495057]" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#6c757d] uppercase tracking-wider">
                  FATURAMENTO TOTAL
                </p>
                <h3 className="text-2xl font-bold text-[#212529]">{estatisticas?.faturamento.toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                })}</h3>
              </div>
            </div>

            <div className="bg-white border border-[#dce1e3] rounded-2xl p-4 flex items-center gap-4 shadow-sm border-l-[5px] border-l-[#a5d0b9]">
              <div className="w-12 h-12 rounded-xl bg-[#e9ecef] flex items-center justify-center shrink-0">
                <Users className="w-6 h-6 text-[#495057]" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#6c757d] uppercase tracking-wider">
                  TOTAL DE CLIENTES
                </p>
                <h3 className="text-2xl font-bold text-[#212529]">{ estatisticas?.clientes.size}</h3>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2.5 text-[#1b4332]">
            <BookOpen className="w-5 h-5 stroke-[2.2]" />
            <h2 className="text-lg font-semibold text-[#212529]">Pizzas por sabor</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {historico ? (
              Object.keys(historico)?.sort().map((sabor) => (
              <div
                key={historico[sabor].name}
                className="bg-white border border-[#dce1e3] rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-sm hover:border-[#1b4332] transition-colors"
              >
                <span className="text-2xl font-bold text-[#1b4332]">{historico[sabor].qty}</span>
                <span className="text-xs text-[#6c757d] mt-1 font-medium">{historico[sabor].name}</span>
              </div>
              ))
            ) : (
              <div>Nenhum pedido pendente até o momento</div>
            )}

          </div>
        </section>
      </main>
    </div>
  );
};

export default Preparo;