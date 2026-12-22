import { useState } from 'react';
import { useAdmin } from '../AdminContext';
import { Botao, Cabecalho, campo, Cartao, Chave, Rotulo, Titulo } from '../ui';
import { CONFIG_PADRAO, mensagemPronta } from '../util';

const EXEMPLO = { usuario: 'Ana', total_pizzas: 3, total_valor: 114, pago: false };

const PAPEIS = [
  ['dono', 'VITE_APP_OWNER', 'tudo'],
  ['administrador', 'VITE_APP_ADMIN', 'tudo'],
  ['supervisor', 'VITE_APP_SUPERVISOR', 'painel, pedidos e estoque'],
];

export default function Ajustes() {
  const { config, salvarConfig } = useAdmin();
  const [rascunho, setRascunho] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const form = rascunho || config;
  const muda = (chave, valor) => setRascunho((f) => ({ ...(f || config), [chave]: valor }));
  const alterado = !!rascunho && JSON.stringify(rascunho) !== JSON.stringify(config);

  const salvar = async () => {
    setSalvando(true);
    try {
      await salvarConfig({ ...form, precoPadrao: Number(form.precoPadrao) || CONFIG_PADRAO.precoPadrao });
      setRascunho(null);
    } catch {
      /* aviso já exibido */
    } finally {
      setSalvando(false);
    }
  };

  return (
    <>
      <Cabecalho titulo='Ajustes' subtitulo='Dados da loja usados nas mensagens e no cadastro de pizzas.'>
        <Botao onClick={() => setRascunho(null)} disabled={!alterado}>Descartar</Botao>
        <Botao tipo='verde' onClick={salvar} disabled={!alterado || salvando}>
          {salvando ? 'Salvando...' : 'Salvar'}
        </Botao>
      </Cabecalho>

      <div className='grid gap-4 lg:grid-cols-2 items-start'>
        <Cartao className='grid gap-3.5'>
          <Titulo>Loja</Titulo>
          <Rotulo texto='Chave Pix'>
            <input id='cfg-pix' className={campo} value={form.pix} onChange={(e) => muda('pix', e.target.value)} />
          </Rotulo>
          <Rotulo texto='Titular do Pix'>
            <input id='cfg-titular' className={campo} value={form.titularPix} onChange={(e) => muda('titularPix', e.target.value)} />
          </Rotulo>
          <Rotulo texto='Endereço de retirada'>
            <input id='cfg-endereco' className={campo} value={form.endereco} onChange={(e) => muda('endereco', e.target.value)} />
          </Rotulo>
          <Rotulo texto='Preço padrão de nova pizza (R$)'>
            <input id='cfg-preco' type='number' min='0' className={campo} value={form.precoPadrao} onChange={(e) => muda('precoPadrao', e.target.value)} />
          </Rotulo>
          <div className='flex items-center justify-between gap-4 pt-1'>
            <span>
              Abrir WhatsApp ao marcar pronta
              <small className='block text-[13px] text-mudo'>Só para pedidos com telefone.</small>
            </span>
            <Chave ligado={form.avisarWhatsApp} rotulo='Abrir WhatsApp ao marcar pronta' aoMudar={() => muda('avisarWhatsApp', !form.avisarWhatsApp)} />
          </div>
        </Cartao>

        <Cartao className='grid gap-3.5'>
          <Titulo>Mensagem de pizza pronta</Titulo>
          <Rotulo texto='Mensagem'>
            <textarea id='cfg-msg' rows={5} className={campo} value={form.mensagemPronta} onChange={(e) => muda('mensagemPronta', e.target.value)} />
          </Rotulo>
          <Rotulo texto='Lembrete de pagamento (só se o pedido não estiver pago)'>
            <textarea id='cfg-msg-pgto' rows={4} className={campo} value={form.mensagemPagamento} onChange={(e) => muda('mensagemPagamento', e.target.value)} />
          </Rotulo>
          <p className='text-[13px] text-mudo'>Variáveis: {'{cliente} {pizzas} {valor} {endereco} {pix} {titular}'}</p>
          <div className='bg-fundo rounded-xl p-3 text-sm whitespace-pre-wrap'>
            <b className='block text-[13px] text-mudo mb-1'>Prévia (pedido de exemplo, não pago)</b>
            {mensagemPronta(EXEMPLO, form)}
          </div>
        </Cartao>

        <Cartao className='lg:col-span-2'>
          <Titulo>Quem acessa o painel</Titulo>
          <div className='grid'>
            {PAPEIS.map(([papel, variavel, acesso]) => (
              <div key={papel} className='flex flex-wrap justify-between gap-2 py-2.5 border-b border-linha last:border-0'>
                <span>
                  <b className='capitalize'>{papel}</b>
                  <small className='block text-[13px] text-mudo'>e-mail na variável {variavel} da Vercel</small>
                </span>
                <span className='text-sm text-folha font-semibold'>{acesso}</span>
              </div>
            ))}
          </div>
        </Cartao>
      </div>
    </>
  );
}
