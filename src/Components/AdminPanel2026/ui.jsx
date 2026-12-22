import { useEffect } from 'react';

const CAMINHOS = {
  painel: 'M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z',
  pedidos: 'M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4',
  cardapio: 'M12 2 2 21h20zM12 9v.01M9 14v.01M15 15v.01',
  estoque: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  fotos: 'M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 5M16 9h.01',
  clientes: 'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-5.6',
  relatorios: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  ajustes: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1',
  mais: 'M5 12h.01M12 12h.01M19 12h.01',
  sair: 'M9 21H4V3h5M16 17l5-5-5-5M21 12H9',
  busca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  mais2: 'M12 5v14M5 12h14',
  menos: 'M5 12h14',
  fechar: 'M6 6l12 12M18 6 6 18',
  voltar: 'M15 18l-6-6 6-6',
  seta: 'M9 18l6-6-6-6',
  whatsapp: 'M21 12a9 9 0 0 1-13.4 7.9L3 21l1.1-4.6A9 9 0 1 1 21 12z',
  lixo: 'M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15',
  enviar: 'M12 16V4M6 10l6-6 6 6M4 20h16',
  arquivo: 'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  atualizar: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
};

export const Icone = ({ nome, className = 'w-5 h-5' }) => (
  <svg
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    className={className + ' shrink-0'}
    aria-hidden='true'
  >
    <path d={CAMINHOS[nome]} />
  </svg>
);

export const Cartao = ({ className = '', children }) => (
  <div className={`bg-white border border-linha rounded-2xl p-4 ${className}`}>{children}</div>
);

export const Titulo = ({ children }) => <h2 className='text-lg font-bold mb-3'>{children}</h2>;

export const Cabecalho = ({ titulo, subtitulo, children, className = '' }) => (
  <div className={`flex flex-wrap items-end justify-between gap-3 mb-4 lg:mb-5 ${className}`}>
    <div>
      <h1 className='text-[26px] lg:text-4xl font-extrabold tracking-tight leading-tight'>{titulo}</h1>
      {subtitulo && <p className='text-mudo text-[15px] lg:text-base mt-1'>{subtitulo}</p>}
    </div>
    {children && <div className='flex flex-wrap gap-2'>{children}</div>}
  </div>
);

const ESTILO_BOTAO = {
  claro: 'bg-white border border-linha text-tinta hover:bg-fundo',
  verde: 'bg-verde text-white hover:bg-folha',
  tomate: 'bg-tomate text-white hover:brightness-95',
  perigo: 'bg-white border border-linha text-tomate hover:bg-tomate-claro',
};

export const Botao = ({ tipo = 'claro', className = '', children, ...props }) => (
  <button
    type='button'
    className={`inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-tomate disabled:opacity-50 disabled:cursor-not-allowed ${ESTILO_BOTAO[tipo]} ${className}`}
    {...props}
  >
    {children}
  </button>
);

export const Kpi = ({ rotulo, valor, detalhe, destaque = false, cor = '' }) => (
  <div className={`rounded-2xl p-3 lg:p-4 border ${destaque ? 'bg-tomate border-tomate text-white' : 'bg-white border-linha'}`}>
    <span className={`block text-[13px] lg:text-sm leading-tight ${destaque ? 'text-white/90' : 'text-mudo'}`}>{rotulo}</span>
    <b className={`block text-xl lg:text-3xl font-extrabold tracking-tight leading-tight mt-1 ${cor}`}>{valor}</b>
    {detalhe && <span className={`block text-[13px] lg:text-sm font-semibold leading-tight mt-0.5 ${destaque ? 'text-white/90' : 'text-folha'}`}>{detalhe}</span>}
  </div>
);

export const Chave = ({ ligado, aoMudar, rotulo, disabled }) => (
  <button
    type='button'
    role='switch'
    aria-checked={!!ligado}
    aria-label={rotulo}
    disabled={disabled}
    onClick={aoMudar}
    className={`relative w-12 h-7 rounded-full shrink-0 transition-colors focus-visible:outline-3 focus-visible:outline-tomate ${ligado ? 'bg-verde' : 'bg-linha'}`}
  >
    <span className={`absolute top-[3px] w-[22px] h-[22px] rounded-full bg-white shadow transition-all ${ligado ? 'left-[23px]' : 'left-[3px]'}`} />
  </button>
);

export const Segmento = ({ opcoes, valor, aoMudar, className = '' }) => (
  <div className={`inline-flex bg-white border border-linha rounded-xl p-[3px] ${className}`}>
    {opcoes.map(([id, rotulo]) => (
      <button
        key={id}
        type='button'
        onClick={() => aoMudar(id)}
        aria-pressed={valor === id}
        className={`flex-1 min-h-10 px-3 rounded-[9px] text-sm font-semibold whitespace-nowrap ${valor === id ? 'bg-verde text-white' : 'text-mudo'}`}
      >
        {rotulo}
      </button>
    ))}
  </div>
);

export const Etiqueta = ({ className = '', children }) => (
  <span className={`inline-flex items-center gap-1 text-[13px] font-semibold rounded-full px-2.5 py-0.5 whitespace-nowrap ${className}`}>
    {children}
  </span>
);

export const Barras = ({ itens, vazio = 'Nada por aqui.' }) => {
  if (!itens.length) return <p className='text-sm text-mudo'>{vazio}</p>;
  const maior = Math.max(...itens.map((i) => i.valor), 1);
  return (
    <div className='grid gap-2.5'>
      {itens.map((i) => (
        <div key={i.rotulo} className='grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 items-center text-[15px]'>
          <span className='truncate'>
            {i.rotulo}
            {i.nota && <small className='text-tomate font-semibold'> · {i.nota}</small>}
          </span>
          <b>{i.valor}</b>
          <span className='col-span-2 h-2.5 rounded-full bg-fundo'>
            <i
              className={`block h-2.5 rounded-full ${i.alerta ? 'bg-tomate' : 'bg-folha'}`}
              style={{ width: `${(i.valor / maior) * 100}%` }}
            />
          </span>
        </div>
      ))}
    </div>
  );
};

export const Miniatura = ({ url, nome, className = 'w-11 h-11' }) =>
  url ? (
    <img src={url} alt='' loading='lazy' className={`${className} rounded-xl object-cover bg-fundo shrink-0`} />
  ) : (
    <span className={`${className} rounded-xl bg-ouro-claro text-ouro grid place-items-center font-bold shrink-0`} aria-hidden='true'>
      {(nome || '?').slice(0, 1).toUpperCase()}
    </span>
  );

export const Modal = ({ aberto, aoFechar, titulo, children }) => {
  useEffect(() => {
    if (!aberto) return undefined;
    const tecla = (e) => e.key === 'Escape' && aoFechar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [aberto, aoFechar]);

  if (!aberto) return null;
  return (
    <div className='fixed inset-0 z-50 flex items-end lg:items-center justify-center'>
      <button type='button' aria-label='Fechar' className='absolute inset-0 bg-black/50' onClick={aoFechar} />
      <div
        role='dialog'
        aria-modal='true'
        aria-label={titulo}
        className='relative w-full lg:max-w-lg max-h-[88vh] overflow-y-auto bg-white rounded-t-3xl lg:rounded-3xl p-5 pb-8 grid gap-4'
      >
        <span className='lg:hidden justify-self-center w-11 h-1.5 rounded-full bg-linha' />
        <div className='flex items-start justify-between gap-3'>
          <h3 className='text-xl font-extrabold'>{titulo}</h3>
          <button type='button' onClick={aoFechar} className='w-10 h-10 grid place-items-center rounded-xl hover:bg-fundo' aria-label='Fechar'>
            <Icone nome='fechar' />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const Confirmacao = ({ dados, aoConfirmar, aoFechar }) => (
  <Modal aberto={!!dados} aoFechar={aoFechar} titulo={dados?.titulo || ''}>
    <p className='text-mudo'>{dados?.texto}</p>
    <div className='grid grid-cols-2 gap-2'>
      <Botao onClick={aoFechar}>Voltar</Botao>
      <Botao tipo={dados?.perigo ? 'tomate' : 'verde'} onClick={aoConfirmar}>
        {dados?.confirmar || 'Confirmar'}
      </Botao>
    </div>
  </Modal>
);

export const Vazio = ({ children }) => <p className='text-sm text-mudo py-6 text-center'>{children}</p>;

export const campo =
  'w-full min-h-11 rounded-xl border border-linha bg-white px-3 py-2 text-base text-tinta focus-visible:outline-3 focus-visible:outline-tomate';

export const Rotulo = ({ texto, children, className = '' }) => (
  <label className={`grid gap-1 text-[13px] font-semibold text-mudo ${className}`}>
    {texto}
    {children}
  </label>
);
