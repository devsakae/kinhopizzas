import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { get, getDatabase, onValue, ref, runTransaction, set, update } from 'firebase/database';
import { deleteObject, getDownloadURL, listAll, ref as refStorage, uploadBytes } from 'firebase/storage';
import { storage } from '../../store/Firebase';
import { AuthContext } from '../../store/AuthContext';
import { CONFIG_PADRAO, idEstoqueDoItem, itensPedido, papelDoEmail, STATUS } from './util';

const AdminContext = createContext(null);

export const useAdmin = () => useContext(AdminContext);

const paraLista = (objeto) =>
  Object.entries(objeto || {}).map(([id, valor]) => ({ ...valor, id }));

export const AdminProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const papel = papelDoEmail(user?.email);
  const db = getDatabase();

  const [pizzas, setPizzas] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [dias, setDias] = useState([]);
  const [config, setConfig] = useState(CONFIG_PADRAO);
  const [arquivo, setArquivo] = useState(null);
  const [fotos, setFotos] = useState([]);
  const [carregado, setCarregado] = useState({ pizzas: false, pedidos: false });
  const [aviso, setAviso] = useState(null);

  const avisar = useCallback((texto, tipo = 'ok') => {
    setAviso({ texto, tipo, quando: Date.now() });
  }, []);

  useEffect(() => {
    if (!aviso) return undefined;
    const t = setTimeout(() => setAviso(null), 5000);
    return () => clearTimeout(t);
  }, [aviso]);

  const falhou = useCallback(
    (acao) => (err) => {
      console.error(acao, err);
      avisar(`Erro ao ${acao}. Tente de novo.`, 'erro');
      throw err;
    },
    [avisar],
  );

  useEffect(() => {
    const desligar = [
      onValue(ref(db, 'pizzas'), (snap) => {
        setPizzas(paraLista(snap.val()).sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0)));
        setCarregado((c) => ({ ...c, pizzas: true }));
      }),
      onValue(ref(db, 'pedidos'), (snap) => {
        setPedidos(paraLista(snap.val()).sort((a, b) => String(b.data).localeCompare(String(a.data))));
        setCarregado((c) => ({ ...c, pedidos: true }));
      }),
      onValue(ref(db, 'dias'), (snap) => {
        setDias(Object.entries(snap.val() || {}).map(([chave, valor]) => ({ ...valor, chave })));
      }),
      onValue(ref(db, 'config'), (snap) => {
        setConfig({ ...CONFIG_PADRAO, ...(snap.val() || {}) });
      }),
    ];
    return () => desligar.forEach((f) => f());
  }, [db]);

  const carregarArquivo = useCallback(async () => {
    if (arquivo) return arquivo;
    const snap = await get(ref(db, 'arquivo')).catch(falhou('carregar os pedidos arquivados'));
    const lista = paraLista(snap.val()).sort((a, b) => String(b.data).localeCompare(String(a.data)));
    setArquivo(lista);
    return lista;
  }, [arquivo, db, falhou]);

  const carregarFotos = useCallback(async () => {
    const resposta = await listAll(refStorage(storage, 'pizzas/')).catch(falhou('listar as fotos'));
    const itens = await Promise.all(
      resposta.items.map(async (item) => ({ nome: item.name, url: await getDownloadURL(item), ref: item })),
    );
    setFotos(itens.sort((a, b) => a.nome.localeCompare(b.nome)));
  }, [falhou]);

  useEffect(() => {
    carregarFotos().catch(() => {});
  }, [carregarFotos]);

  const urlDaFoto = useCallback(
    (nome) => (nome ? fotos.find((f) => f.nome === nome)?.url || '' : ''),
    [fotos],
  );

  const mudarStatus = (pedido, status) =>
    update(ref(db, 'pedidos/' + pedido.id), { status, last_status_date: new Date().toJSON() })
      .then(() => avisar(`${STATUS[status].rotulo}: pedido de ${pedido.usuario || pedido.notes || 'cliente'}.`))
      .catch(falhou('mudar o status'));

  const alternarPago = (pedido) =>
    update(ref(db, 'pedidos/' + pedido.id), { pago: !pedido.pago }).catch(falhou('mudar o pagamento'));

  const cancelarPedido = async (pedido) => {
    const snap = await get(ref(db, 'pizzas')).catch(falhou('ler o estoque'));
    const atuais = snap.val() || {};
    const pacote = { ['pedidos/' + pedido.id]: null };
    itensPedido(pedido).forEach((item) => {
      const id = idEstoqueDoItem(item.id);
      if (!atuais[id]) return;
      const chave = `pizzas/${id}/qty`;
      const base = chave in pacote ? pacote[chave] : Number(atuais[id].qty) || 0;
      pacote[chave] = base + (Number(item.qty) || 0);
    });
    await update(ref(db), pacote).catch(falhou('cancelar o pedido'));
    avisar('Pedido cancelado e estoque devolvido.');
  };

  const arquivarEntregues = async () => {
    const entregues = pedidos.filter((p) => p.status === 'entregue');
    if (!entregues.length) return avisar('Nenhum pedido entregue para arquivar.');
    const pacote = {};
    entregues.forEach(({ id, ...dados }) => {
      pacote['arquivo/' + id] = dados;
      pacote['pedidos/' + id] = null;
    });
    await update(ref(db), pacote).catch(falhou('arquivar os pedidos'));
    setArquivo(null);
    avisar(`${entregues.length} pedido(s) arquivado(s).`);
  };

  const alternarDia = (dia) =>
    update(ref(db, 'dias/' + dia.chave), { entrega: !dia.entrega }).catch(falhou('ajustar o calendário'));

  const ajustarEstoque = (pizzaId, delta) =>
    runTransaction(ref(db, `pizzas/${pizzaId}/qty`), (atual) => Math.max(0, (Number(atual) || 0) + delta)).catch(
      falhou('ajustar o estoque'),
    );

  const definirEstoque = (pizzaId, qtd) =>
    set(ref(db, `pizzas/${pizzaId}/qty`), Math.max(0, Number(qtd) || 0)).catch(falhou('ajustar o estoque'));

  const alternarAtivo = (pizza) =>
    update(ref(db, 'pizzas/' + pizza.id), { ativo: pizza.ativo === false }).catch(falhou('mudar a visibilidade'));

  const salvarPizza = async (pizza, nova) => {
    if (nova && pizzas.some((p) => p.id === pizza.id))
      throw new Error(`Já existe uma pizza com o código "${pizza.id}".`);
    const { id, ...dados } = pizza;
    await set(ref(db, 'pizzas/' + id), { ...dados, id }).catch(falhou('salvar a pizza'));
    avisar(`${pizza.name} salva.`);
  };

  const salvarConfig = async (novo) => {
    await set(ref(db, 'config'), novo).catch(falhou('salvar os ajustes'));
    avisar('Ajustes salvos.');
  };

  const enviarFoto = async (arquivoLocal, miniatura) => {
    const nome = (miniatura && !arquivoLocal.name.startsWith('thumb-') ? 'thumb-' : '') + arquivoLocal.name;
    await uploadBytes(refStorage(storage, 'pizzas/' + nome), arquivoLocal).catch(falhou('enviar a foto'));
    await carregarFotos();
    avisar(`${nome} enviada.`);
    return nome;
  };

  const apagarFoto = async (foto) => {
    await deleteObject(foto.ref).catch(falhou('apagar a foto'));
    setFotos((lista) => lista.filter((f) => f.nome !== foto.nome));
    avisar(`${foto.nome} apagada.`);
  };

  const valor = useMemo(
    () => ({
      user, papel, pizzas, pedidos, dias, config, arquivo, fotos, carregado, aviso, avisar,
      carregarArquivo, carregarFotos, urlDaFoto, mudarStatus, alternarPago, cancelarPedido,
      arquivarEntregues, alternarDia, ajustarEstoque, definirEstoque, alternarAtivo, salvarPizza,
      salvarConfig, enviarFoto, apagarFoto,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, papel, pizzas, pedidos, dias, config, arquivo, fotos, carregado, aviso],
  );

  return <AdminContext.Provider value={valor}>{children}</AdminContext.Provider>;
};
