export const STATUS = {
  recente: { rotulo: 'Na fila', acao: 'Marcar pronta', proximo: 'preparado', cor: 'bg-tomate-claro text-tomate' },
  preparado: { rotulo: 'Pronta', acao: 'Marcar entregue', proximo: 'entregue', cor: 'bg-menta text-folha' },
  entregue: { rotulo: 'Entregue', acao: null, proximo: null, cor: 'bg-fundo text-mudo border border-linha' },
};

export const CONFIG_PADRAO = {
  pix: 'pix@kinhopizza.com',
  titularPix: 'Marcos Pulceno de Medeiros',
  endereco: 'Rua Manoel Antunes Corrêa, 2171',
  mensagemPronta:
    'Olá {cliente}! Passando pra avisar que a pizza tá pronta!\n\nSeu pedido de *{pizzas} pizza(s)* já está disponível para retirada aqui na {endereco}.',
  mensagemPagamento:
    'Lembrando que o valor do seu pedido fechou em _{valor}_ e pode ser pago com Pix na chave {pix} (titular {titular}). Também aceitamos os cartões Visa, Elo e PicPay.',
  avisarWhatsApp: true,
  precoPadrao: 38,
};

const normalizaEmail = (email) => (email || '').trim().toLowerCase();

const PAPEIS = [
  [import.meta.env.VITE_APP_OWNER, 'dono'],
  [import.meta.env.VITE_APP_ADMIN, 'admin'],
  [import.meta.env.VITE_APP_SUPERVISOR, 'supervisor'],
];

export const papelDoEmail = (email) => {
  const alvo = normalizaEmail(email);
  if (!alvo) return null;
  const achado = PAPEIS.find(([e]) => e && normalizaEmail(e) === alvo);
  return achado ? achado[1] : null;
};

export const TELAS = [
  { id: 'painel', rotulo: 'Painel', papeis: ['dono', 'admin', 'supervisor'] },
  { id: 'pedidos', rotulo: 'Pedidos', papeis: ['dono', 'admin', 'supervisor'] },
  { id: 'cardapio', rotulo: 'Cardápio', papeis: ['dono', 'admin'] },
  { id: 'estoque', rotulo: 'Estoque', papeis: ['dono', 'admin', 'supervisor'] },
  { id: 'fotos', rotulo: 'Fotos', papeis: ['dono', 'admin'] },
  { id: 'clientes', rotulo: 'Clientes', papeis: ['dono', 'admin'] },
  { id: 'relatorios', rotulo: 'Relatórios', papeis: ['dono', 'admin'] },
  { id: 'ajustes', rotulo: 'Ajustes', papeis: ['dono', 'admin'] },
];

export const telasDoPapel = (papel) => TELAS.filter((t) => t.papeis.includes(papel));

export const brl = (valor) =>
  Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const brlCurto = (valor) => {
  const n = Number(valor || 0);
  const casas = Number.isInteger(n) ? 0 : 2;
  return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas });
};

export const diaMaisComum = (pedidos) => {
  const conta = {};
  pedidos.forEach((p) => p.dia_retirada && (conta[p.dia_retirada] = (conta[p.dia_retirada] || 0) + 1));
  return Object.entries(conta).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
};

export const nomeCliente = (pedido) =>
  (pedido?.usuario || pedido?.notes || pedido?.nome_teste || '').trim() || 'Sem nome';

export const qtdPizzas = (pedido, pizzas = []) => {
  const itens = Array.isArray(pedido?.detalhes) ? pedido.detalhes : [];
  if (!itens.length) return Number(pedido?.total_pizzas) || 0;
  return itens.reduce((s, item) => s + saboresParaAssar(item, pizzas).reduce((t, i) => t + i.qty, 0), 0);
};

export const valorPedido = (pedido) => Number(pedido?.total_valor) || 0;

export const itensPedido = (pedido) => (Array.isArray(pedido?.detalhes) ? pedido.detalhes : []);

export const dataPedido = (pedido) => {
  const d = new Date(pedido?.data);
  return Number.isNaN(d.getTime()) ? null : d;
};

export const tempoDesde = (data) => {
  if (!data) return '';
  const min = Math.round((Date.now() - data.getTime()) / 60000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const dias = Math.round(h / 24);
  if (dias === 1) return 'ontem';
  if (dias < 7) return `há ${dias} dias`;
  return data.toLocaleDateString('pt-BR');
};

export const dataCurta = (data) =>
  data ? data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '—';

export const soDigitos = (texto) => (texto || '').replace(/\D/g, '');

export const telefoneWhatsApp = (telefone) => {
  const d = soDigitos(telefone);
  if (!d) return '';
  return d.length <= 11 ? '55' + d : d;
};

const preenche = (modelo, vars) =>
  (modelo || '').replace(/\{(\w+)\}/g, (inteiro, chave) => (chave in vars ? vars[chave] : inteiro));

export const mensagemPronta = (pedido, config) => {
  const vars = {
    cliente: nomeCliente(pedido),
    pizzas: qtdPizzas(pedido),
    valor: brl(valorPedido(pedido)),
    endereco: config.endereco,
    pix: config.pix,
    titular: config.titularPix,
  };
  let texto = preenche(config.mensagemPronta, vars);
  if (!pedido.pago && config.mensagemPagamento) texto += '\n\n' + preenche(config.mensagemPagamento, vars);
  return texto;
};

export const linkWhatsApp = (pedido, texto) => {
  const fone = telefoneWhatsApp(pedido?.phone);
  if (!fone) return '';
  return `https://wa.me/${fone}?text=${encodeURIComponent(texto)}`;
};

export const idDaPizza = (nome) =>
  (nome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();

export const idEstoqueDoItem = (itemId) => (itemId === 'massa' ? 'zumassa' : itemId);

export const ESTOQUE_BAIXO = 3;

export const composicaoDoItem = (item, pizzas) => {
  const atual = pizzas.find((p) => p.id === item.id);
  const itens = Array.isArray(item.itens) ? item.itens : atual?.categoria === 'combo' ? atual.itens : null;
  if (!Array.isArray(itens) || !itens.length) return null;
  return itens.map((c) => ({
    name: c.name || pizzas.find((p) => p.id === c.id)?.name || c.id,
    qty: (Number(c.qty) || 0) * (Number(item.qty) || 0),
  }));
};

export const saboresParaAssar = (item, pizzas) =>
  composicaoDoItem(item, pizzas) || [{ name: item.name, qty: Number(item.qty) || 0 }];
