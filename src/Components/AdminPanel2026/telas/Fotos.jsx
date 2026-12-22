import { useState } from 'react';
import { useAdmin } from '../AdminContext';
import { Botao, Cabecalho, Confirmacao, Icone, Segmento, Vazio } from '../ui';

export default function Fotos() {
  const { fotos, pizzas, enviarFoto, apagarFoto, carregarFotos, avisar } = useAdmin();
  const [filtro, setFiltro] = useState('todas');
  const [arquivo, setArquivo] = useState(null);
  const [miniatura, setMiniatura] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [apagar, setApagar] = useState(null);
  const [campoKey, setCampoKey] = useState(0);

  const emUso = (nome) => pizzas.filter((p) => p.thumb === nome || p.photo === nome).map((p) => p.name);

  const lista = fotos.filter((f) =>
    filtro === 'todas' ? true : filtro === 'thumb' ? f.nome.startsWith('thumb-') : !f.nome.startsWith('thumb-'),
  );

  const enviar = async () => {
    if (!arquivo) return;
    setEnviando(true);
    try {
      await enviarFoto(arquivo, miniatura);
      setArquivo(null);
      setCampoKey((k) => k + 1);
    } catch {
      /* aviso já exibido */
    } finally {
      setEnviando(false);
    }
  };

  const copiar = async (nome) => {
    try {
      await navigator.clipboard.writeText(nome);
      avisar(`${nome} copiado.`);
    } catch {
      avisar('Não foi possível copiar.', 'erro');
    }
  };

  return (
    <>
      <Cabecalho titulo='Fotos' subtitulo={`${fotos.length} imagens no armazenamento. Toque no nome para copiar.`}>
        <Botao onClick={() => carregarFotos().catch(() => {})}>
          <Icone nome='atualizar' /> Atualizar
        </Botao>
      </Cabecalho>

      <Segmento
        className='mb-4'
        opcoes={[['todas', 'Todas'], ['foto', 'Fotos'], ['thumb', 'Miniaturas']]}
        valor={filtro}
        aoMudar={setFiltro}
      />

      <div className='grid gap-3.5 grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]'>
        <div className='border-2 border-dashed border-linha rounded-2xl p-3 grid gap-2 content-center text-center text-sm text-mudo'>
          <b className='text-tinta'>Enviar imagem</b>
          <input
            key={campoKey}
            id='foto-arquivo'
            type='file'
            accept='image/*'
            onChange={(e) => setArquivo(e.target.files?.[0] || null)}
            className='text-[13px] w-full'
            aria-label='Escolher imagem'
          />
          <label className='flex items-center justify-center gap-2 text-[13px]'>
            <input id='foto-thumb' type='checkbox' checked={miniatura} onChange={(e) => setMiniatura(e.target.checked)} />
            É miniatura (thumb)
          </label>
          <Botao tipo='verde' onClick={enviar} disabled={!arquivo || enviando}>
            <Icone nome='enviar' /> {enviando ? 'Enviando...' : 'Enviar'}
          </Botao>
        </div>

        {lista.map((f) => {
          const uso = emUso(f.nome);
          return (
            <div key={f.nome} className='bg-white border border-linha rounded-2xl overflow-hidden'>
              <img src={f.url} alt={f.nome} loading='lazy' className='w-full aspect-[4/3] object-cover bg-fundo' />
              <div className='p-2.5 grid gap-1'>
                <button type='button' onClick={() => copiar(f.nome)} className='text-left text-[13px] font-mono break-all hover:text-folha'>
                  {f.nome}
                </button>
                <div className='flex items-center justify-between gap-2'>
                  <small className='text-[13px] text-mudo truncate'>{uso.length ? `usada em ${uso.join(', ')}` : 'sem uso'}</small>
                  <button
                    type='button'
                    onClick={() => setApagar(f)}
                    className='w-9 h-9 grid place-items-center rounded-lg text-tomate hover:bg-tomate-claro shrink-0'
                    aria-label={`Apagar ${f.nome}`}
                  >
                    <Icone nome='lixo' className='w-[18px] h-[18px]' />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {!lista.length && <Vazio>Nenhuma imagem neste filtro.</Vazio>}

      <Confirmacao
        dados={
          apagar && {
            titulo: 'Apagar imagem?',
            texto: emUso(apagar.nome).length
              ? `${apagar.nome} está em uso por ${emUso(apagar.nome).join(', ')}. A imagem some do site.`
              : `${apagar.nome} será apagada do armazenamento.`,
            confirmar: 'Apagar',
            perigo: true,
          }
        }
        aoFechar={() => setApagar(null)}
        aoConfirmar={() => {
          apagarFoto(apagar).catch(() => {});
          setApagar(null);
        }}
      />
    </>
  );
}
