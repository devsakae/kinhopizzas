import { useState } from 'react';
import { useAdmin } from '../AdminContext';
import { Botao, Cabecalho, campo, Cartao, Chave, Etiqueta, Icone, Miniatura, Rotulo, Vazio } from '../ui';
import { brl, idDaPizza } from '../util';

const pizzaVazia = (ordem, preco, categoria = 'salgada', name = '') => ({
  id: idDaPizza(name), name, description: '', categoria, price: preco, qty: 0, ordem,
  vegana: false, ingredients: [], itens: [], thumb: '', photo: '', ativo: true,
});

const totalDoCombo = (itens) => (itens || []).reduce((s, i) => s + (Number(i.qty) || 0), 0);

function Composicao({ itens, sabores, aoMudar }) {
  const usados = itens.map((i) => i.id);
  const livres = sabores.filter((s) => !usados.includes(s.id));
  const muda = (idx, dados) => aoMudar(itens.map((i, n) => (n === idx ? { ...i, ...dados } : i)));

  return (
    <div className='grid gap-2 text-[13px] font-semibold text-mudo'>
      Pizzas do combo
      {itens.map((item, idx) => (
        <div key={idx} className='flex items-center gap-1.5'>
          <select
            id={`combo-sabor-${idx}`}
            aria-label='Sabor'
            className={campo}
            value={item.id}
            onChange={(e) => muda(idx, { id: e.target.value })}
          >
            {sabores
              .filter((s) => s.id === item.id || !usados.includes(s.id))
              .map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
          </select>
          <button type='button' aria-label='Uma a menos' onClick={() => muda(idx, { qty: Math.max(1, item.qty - 1) })} className='w-11 h-11 shrink-0 grid place-items-center rounded-xl border border-linha bg-white text-tinta'>
            <Icone nome='menos' />
          </button>
          <b className='w-7 text-center text-base text-tinta'>{item.qty}</b>
          <button type='button' aria-label='Uma a mais' onClick={() => muda(idx, { qty: item.qty + 1 })} className='w-11 h-11 shrink-0 grid place-items-center rounded-xl border border-linha bg-white text-tinta'>
            <Icone nome='mais2' />
          </button>
          <button type='button' aria-label='Tirar do combo' onClick={() => aoMudar(itens.filter((_, n) => n !== idx))} className='w-11 h-11 shrink-0 grid place-items-center rounded-xl text-tomate hover:bg-tomate-claro'>
            <Icone nome='lixo' />
          </button>
        </div>
      ))}
      {livres.length > 0 && (
        <Botao onClick={() => aoMudar([...itens, { id: livres[0].id, qty: 1 }])}>
          <Icone nome='mais2' /> Adicionar sabor
        </Botao>
      )}
    </div>
  );
}

function Editor({ inicial, nova, aoFechar }) {
  const { pizzas, fotos, urlDaFoto, salvarPizza } = useAdmin();
  const [pizza, setPizza] = useState(inicial);
  const [ingrediente, setIngrediente] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const todosIngredientes = [...new Set(pizzas.flatMap((p) => p.ingredients || []))].sort();
  const combo = pizza.categoria === 'combo';
  const sabores = pizzas.filter((p) => p.categoria !== 'combo' && p.id !== pizza.id);
  const itens = (pizza.itens || []).filter((i) => sabores.some((s) => s.id === i.id));
  const qtdCombo = totalDoCombo(itens);
  const somaAvulsa = itens.reduce((s, i) => s + (Number(sabores.find((p) => p.id === i.id)?.price) || 0) * i.qty, 0);
  const economia = somaAvulsa - (Number(pizza.price) || 0);
  const miniaturas = fotos.filter((f) => f.nome.startsWith('thumb-'));
  const fotosGrandes = fotos.filter((f) => !f.nome.startsWith('thumb-'));

  const muda = (campoNome, valor) =>
    setPizza((p) => {
      const nova_ = { ...p, [campoNome]: valor };
      if (nova && campoNome === 'name') nova_.id = idDaPizza(valor);
      return nova_;
    });

  const addIngrediente = () => {
    const texto = ingrediente.trim();
    if (texto && !(pizza.ingredients || []).includes(texto)) muda('ingredients', [...(pizza.ingredients || []), texto]);
    setIngrediente('');
  };

  const salvar = async (e) => {
    e.preventDefault();
    setErro('');
    if (!pizza.name.trim() || !pizza.description.trim()) return setErro('Preencha nome e descrição.');
    if (!(Number(pizza.price) > 0)) return setErro('Informe um preço maior que zero.');
    if (!pizza.id) return setErro('O nome precisa ter ao menos uma letra ou número.');
    if (combo && qtdCombo < 2) return setErro('Um combo precisa ter pelo menos 2 pizzas.');
    const nomeDe = (id) => sabores.find((s) => s.id === id)?.name || id;
    const extras = combo
      ? {
          itens: itens.map((i) => ({ id: i.id, name: nomeDe(i.id), qty: Number(i.qty) || 1 })),
          ingredients: itens.map((i) => `${i.qty} ${nomeDe(i.id)}`),
          vegana: itens.every((i) => sabores.find((s) => s.id === i.id)?.vegana === true),
        }
      : { itens: null };
    setSalvando(true);
    try {
      await salvarPizza(
        {
          ...pizza,
          ...extras,
          name: pizza.name.trim(),
          description: pizza.description.trim(),
          price: Number(pizza.price),
          qty: Number(pizza.qty) || 0,
          ordem: Number(pizza.ordem) || 0,
        },
        nova,
      );
      aoFechar();
    } catch (err) {
      setErro(err?.message?.startsWith('Já existe') ? err.message : 'Não foi possível salvar.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <form onSubmit={salvar} className='grid gap-3'>
      <div className='flex items-center gap-2'>
        <button type='button' onClick={aoFechar} className='lg:hidden w-10 h-10 grid place-items-center rounded-xl border border-linha' aria-label='Voltar'>
          <Icone nome='voltar' />
        </button>
        <h2 className='text-xl font-bold'>{nova ? (combo ? 'Novo combo' : 'Nova pizza') : `Editando ${inicial.name}`}</h2>
      </div>

      <div className='flex items-center gap-3.5 bg-fundo rounded-xl p-3'>
        <Miniatura url={urlDaFoto(pizza.thumb)} nome={pizza.name} className='w-20 h-20' />
        <div className='min-w-0'>
          <b className='text-[17px]'>{pizza.name || 'Nome da pizza'}</b>
          <p className='text-sm text-mudo'>{pizza.description || 'Descrição'}</p>
          {combo && qtdCombo > 0 && (
            <p className='text-[13px] text-folha font-semibold'>{itens.map((i) => `${i.qty} ${sabores.find((s) => s.id === i.id)?.name}`).join(', ')}</p>
          )}
          <b className='text-tomate'>{brl(pizza.price)}</b>
          {combo && <Etiqueta className='bg-ouro-claro text-ouro ml-2'>combo · {qtdCombo} pizzas</Etiqueta>}
          {!combo && pizza.vegana && <Etiqueta className='bg-menta text-folha ml-2'>vegana</Etiqueta>}
        </div>
      </div>

      <Rotulo texto='Nome'>
        <input id='pz-nome' className={campo} value={pizza.name} maxLength={50} onChange={(e) => muda('name', e.target.value)} />
      </Rotulo>
      {nova && pizza.id && <p className='text-[13px] text-mudo -mt-2'>Código: {pizza.id}</p>}
      <Rotulo texto='Descrição'>
        <input id='pz-desc' className={campo} value={pizza.description} maxLength={100} onChange={(e) => muda('description', e.target.value)} />
      </Rotulo>
      <div className='grid grid-cols-3 gap-2.5'>
        <Rotulo texto='Preço (R$)'>
          <input id='pz-preco' type='number' min='0' step='0.5' className={campo} value={pizza.price} onChange={(e) => muda('price', e.target.value)} />
        </Rotulo>
        <Rotulo texto='Estoque'>
          <input id='pz-qtd' type='number' min='0' className={campo} value={pizza.qty} onChange={(e) => muda('qty', e.target.value)} />
        </Rotulo>
        <Rotulo texto='Ordem'>
          <input id='pz-ordem' type='number' className={campo} value={pizza.ordem} onChange={(e) => muda('ordem', e.target.value)} />
        </Rotulo>
      </div>
      <div className='grid grid-cols-2 gap-2.5'>
        <Rotulo texto='Categoria'>
          <select id='pz-cat' className={campo} value={pizza.categoria} onChange={(e) => muda('categoria', e.target.value)}>
            <option value='salgada'>Salgada</option>
            <option value='doce'>Doce</option>
            <option value='combo'>Combo</option>
          </select>
        </Rotulo>
        {!combo && (
          <div className='grid gap-1 text-[13px] font-semibold text-mudo'>
            Vegana
            <span className='min-h-11 flex items-center'>
              <Chave ligado={pizza.vegana} rotulo='Vegana' aoMudar={() => muda('vegana', !pizza.vegana)} />
            </span>
          </div>
        )}
      </div>

      {combo && (
        <>
          <Composicao itens={itens} sabores={sabores} aoMudar={(novos) => muda('itens', novos)} />
          {qtdCombo > 0 && (
            <p className='text-sm bg-fundo rounded-xl px-3 py-2'>
              {qtdCombo} pizzas · avulsas custariam <b>{brl(somaAvulsa)}</b>
              {economia > 0 ? (
                <> · o cliente economiza <b className='text-folha'>{brl(economia)}</b></>
              ) : (
                <b className='text-tomate'> · o preço do combo não está abaixo do avulso</b>
              )}
            </p>
          )}
        </>
      )}
      <div className='grid grid-cols-2 gap-2.5'>
        <Rotulo texto='Miniatura'>
          <select id='pz-thumb' className={campo} value={pizza.thumb} onChange={(e) => muda('thumb', e.target.value)}>
            <option value=''>Nenhuma</option>
            {pizza.thumb && !miniaturas.some((f) => f.nome === pizza.thumb) && <option value={pizza.thumb}>{pizza.thumb}</option>}
            {miniaturas.map((f) => (
              <option key={f.nome} value={f.nome}>{f.nome}</option>
            ))}
          </select>
        </Rotulo>
        <Rotulo texto='Foto grande'>
          <select id='pz-foto' className={campo} value={pizza.photo} onChange={(e) => muda('photo', e.target.value)}>
            <option value=''>Nenhuma</option>
            {pizza.photo && !fotosGrandes.some((f) => f.nome === pizza.photo) && <option value={pizza.photo}>{pizza.photo}</option>}
            {fotosGrandes.map((f) => (
              <option key={f.nome} value={f.nome}>{f.nome}</option>
            ))}
          </select>
        </Rotulo>
      </div>

      <div className={`${combo ? 'hidden' : 'grid'} gap-1.5 text-[13px] font-semibold text-mudo`}>
        Ingredientes
        <div className='flex flex-wrap gap-1.5'>
          {(pizza.ingredients || []).map((ing) => (
            <button
              key={ing}
              type='button'
              onClick={() => muda('ingredients', pizza.ingredients.filter((x) => x !== ing))}
              className='bg-menta text-folha rounded-full px-2.5 py-0.5 text-[13px] font-semibold'
              aria-label={`Remover ${ing}`}
            >
              {ing} ×
            </button>
          ))}
        </div>
        <div className='flex gap-2'>
          <input
            id='pz-ing'
            list='pz-ing-lista'
            className={campo}
            value={ingrediente}
            placeholder='Digite e tecle Enter'
            onChange={(e) => setIngrediente(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addIngrediente();
              }
            }}
          />
          <Botao onClick={addIngrediente}>Adicionar</Botao>
        </div>
        <datalist id='pz-ing-lista'>
          {todosIngredientes.map((i) => (
            <option key={i} value={i} />
          ))}
        </datalist>
      </div>

      {erro && <p role='alert' className='text-sm text-tomate bg-tomate-claro rounded-lg px-3 py-2'>{erro}</p>}

      <div className='grid grid-cols-2 gap-2 sticky bottom-20 lg:static bg-white pt-2'>
        <Botao onClick={aoFechar}>Descartar</Botao>
        <Botao tipo='verde' type='submit' disabled={salvando}>
          {salvando ? 'Salvando...' : nova ? (combo ? 'Criar combo' : 'Criar pizza') : 'Salvar alterações'}
        </Botao>
      </div>
    </form>
  );
}

export default function Cardapio() {
  const { pizzas, config, urlDaFoto, alternarAtivo, carregado } = useAdmin();
  const [editando, setEditando] = useState(null);

  const proximaOrdem = Math.max(0, ...pizzas.map((p) => Number(p.ordem) || 0)) + 10;
  const abrirNova = () => setEditando({ nova: true, pizza: pizzaVazia(proximaOrdem, Number(config.precoPadrao) || 38) });
  const qtdCombos = pizzas.filter((p) => p.categoria === 'combo').length;
  const abrirNovoCombo = () =>
    setEditando({ nova: true, pizza: pizzaVazia(proximaOrdem, 0, 'combo', `Combo ${qtdCombos + 1}`) });
  const noSite = pizzas.filter((p) => p.ativo !== false).length;

  return (
    <>
      <Cabecalho
        className={editando ? 'hidden lg:flex' : ''}
        titulo='Cardápio'
        subtitulo={`${noSite} de ${pizzas.length} sabores aparecem no site.`}
      >
        <Botao onClick={abrirNovoCombo}>
          <Icone nome='mais2' /> Novo combo
        </Botao>
        <span className='hidden lg:block'>
          <Botao tipo='tomate' onClick={abrirNova}>
            <Icone nome='mais2' /> Nova pizza
          </Botao>
        </span>
      </Cabecalho>

      {!editando && (
        <button
          type='button'
          onClick={abrirNova}
          aria-label='Nova pizza'
          className='lg:hidden fixed right-4 bottom-24 z-30 w-14 h-14 rounded-2xl bg-tomate text-white grid place-items-center shadow-[0_8px_20px_rgba(228,67,45,0.4)]'
        >
          <Icone nome='mais2' className='w-7 h-7' />
        </button>
      )}

      <div className='grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-start'>
        <Cartao className={`${editando ? 'hidden lg:block' : 'mb-16 lg:mb-0'} p-0 lg:p-0 overflow-hidden`}>
          {!carregado.pizzas && <Vazio>Carregando cardápio...</Vazio>}
          {pizzas.map((p) => (
            <div
              key={p.id}
              className={`flex items-center gap-3 px-4 py-2.5 border-b border-linha last:border-0 ${editando?.pizza?.id === p.id && !editando.nova ? 'bg-menta' : ''}`}
            >
              <button type='button' onClick={() => setEditando({ nova: false, pizza: { ...pizzaVazia(0, 0), ...p } })} className='flex items-center gap-3 flex-1 min-w-0 text-left min-h-11'>
                <Miniatura url={urlDaFoto(p.thumb)} nome={p.name} />
                <span className='min-w-0'>
                  <b className='block truncate'>{p.name}</b>
                  <small className='text-[13px] text-mudo'>
                    {brl(p.price)}
                    {p.categoria === 'combo' ? (
                      <span className='text-ouro font-semibold'> · combo de {totalDoCombo(p.itens)}</span>
                    ) : (
                      <span className='hidden lg:inline'> · {p.categoria === 'doce' ? 'doce' : 'salgada'}</span>
                    )}
                    {p.vegana ? ' · vegana' : ''} ·{' '}
                    <span className={Number(p.qty) ? '' : 'text-tomate font-semibold'}>{Number(p.qty) ? `${p.qty} em estoque` : 'esgotada'}</span>
                  </small>
                </span>
              </button>
              <Chave ligado={p.ativo !== false} rotulo={`Mostrar ${p.name} no site`} aoMudar={() => alternarAtivo(p).catch(() => {})} />
            </div>
          ))}
        </Cartao>

        <Cartao className={`${editando ? '' : 'hidden lg:block'} lg:sticky lg:top-6`}>
          {editando ? (
            <Editor key={(editando.nova ? 'nova-' : '') + editando.pizza.id} inicial={editando.pizza} nova={editando.nova} aoFechar={() => setEditando(null)} />
          ) : (
            <Vazio>Escolha um sabor para editar ou crie uma nova pizza.</Vazio>
          )}
        </Cartao>
      </div>
    </>
  );
}
