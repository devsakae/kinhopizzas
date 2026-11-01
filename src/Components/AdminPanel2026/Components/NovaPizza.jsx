import { useContext, useEffect, useState } from 'react';
import { WithContext as ReactTags } from 'react-tag-input';
import Pizza from '../../Layout2025Green/Pizza';
import { PizzaContext } from '../../../store/PizzaContext';
import GaleriaFotos from './GaleriaFotos';

const inputclass =
  'block w-full p-2 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 sm:text-md active:ring-blue-500 focus:border-blue-500 dark:bg-gray-600 dark:border-gray-800 dark:placeholder-gray-400 dark:text-[#F9F5E9] dark:focus:ring-blue-500 dark:focus:border-blue-500 text-left';

const NovaPizza = () => {
  const { cardapio, savePizza } = useContext(PizzaContext);
  const [pizza, setPizza] = useState();
  const [ingredients, setIngredients] = useState([]);
  const [allPizzaHave, setAllPizzaHave] = useState([]);
  const [nextOrder, setNextOrder] = useState(0)
  const [modo, setModo] = useState("nova");

  const handlePizza = (e) => {
    setModo(e.target.value);
    if (cardapio.some(pizza => pizza.id == e.target.value)) {
      setPizza(cardapio.find(pizza => pizza.id == e.target.value))
    } else {
      setPizza({ categoria: 'salgada', description: '', id: '', name: '', ordem: nextOrder, photo: '', price: 38, qty: 0, thumb: '', vegana: false, ingredients: [] })
    }
  }

  useEffect(() => {
    const allIngs = cardapio && cardapio.reduce((acc, curr) => {
      acc.push(...curr.ingredients);
      return acc;
    }, []);
    const allIngsClean = [...new Set(allIngs)];
    setAllPizzaHave(
      allIngsClean.map((el, idx) => ({
        id: JSON.stringify(idx),
        text: el,
        className: '',
      })),
    );
  }, [cardapio]);

  useEffect(() => {
    setNextOrder(Math.max(...cardapio.map(p => p.ordem)) + 10)
    setPizza({ categoria: 'salgada', description: '', id: '', name: '', ordem: nextOrder, photo: '', price: 38, qty: 0, thumb: '', vegana: false, ingredients: [] })
  }, [])

  const handlePizzaChange = (e) => {
    e.target.name === 'name'
      ? setPizza((prev) => ({
        ...prev,
        [e.target.name]: e.target.value,
        id: e.target.value.normalize('NFD').replace(/[\u0300-\u036f]/g, "").split(" ").join("").toLowerCase(),
        ingredients: ingredients.map(i => i?.text),
      }))
      : e.target.name === 'price' || e.target.name === 'qty'
        ? setPizza((prev) => ({
          ...prev,
          [e.target.name]: Number(e.target.value),
        }))
        : setPizza((prev) => ({
          ...prev,
          [e.target.name]: e.target.value,
        }));
  };

  const handleCheckboxChange = (e) => {
    setPizza((prev) => ({ ...prev, [e.target.name]: e.target.checked }));
  };

  const handleDeleteIng = (i) => {
    setIngredients(ingredients?.filter((_, idx) => idx !== i));
  };

  const handleAddIng = (tag) => {
    setPizza((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients, tag.text]
    }));
    setIngredients(old => [...old, tag]);
  };

  const handleDragIng = (i, oldPos, newPos) => {
    const newOrder = ingredients?.slice();
    newOrder?.splice(oldPos, 1);
    newOrder?.splice(newPos, 0, i);
  };

  return (
    <section className='w-full flex flex-col flex-wrap items-center justify-start gap-4'>
      <select className='w-2/3 p-2 border-2 border-[#47573d] rounded-md' onChange={e => handlePizza(e)}>
        <option value="nova">Criar uma nova Pizza</option>
        {
          cardapio.sort((a, b) => a.ordem - b.ordem).map(pizza => (<option value={pizza.id} key={pizza.id}>[{pizza.ordem}] - {pizza.name}</option>))
        }
      </select>
      <div className='flex flex-row flex-wrap justify-evenly items-start w-full'>
        <form className='flex flex-col items-center justify-center gap-3 w-[45%]'>
          <div className={`flex flex-col items-center justify-center ${modo !== 'nova' && 'px-2 border-l-orange-700 border-l-8'}`}>
            <h1>{ modo === 'nova' ? 'Cadastrando uma nova pizza' : `Editando ${modo}` }</h1>
          </div>
          <div className='w-full flex flex-col lg:flex-row items-center lg:items-start justify-center gap-y-4 lg:gap-y-0 md:gap-x-4'>
            <div className='flex flex-col gap-3'>
              <label className='text-xs -mb-2' htmlFor='name'>Nome</label>
              <input
                name='name'
                type='text'
                defaultValue={pizza?.name}
                maxLength={50}
                required
                onChange={handlePizzaChange}
                placeholder='Nome da pizza*'
                className={inputclass}
              />
              <label className='text-xs -mb-2' htmlFor='description'>Descrição</label>
              <input
                name='description'
                type='text'
                required
                defaultValue={pizza?.description}
                maxLength={100}
                onChange={handlePizzaChange}
                placeholder='Descrição*'
                className={inputclass}
              />
              <div className='flex flex-row w-[320px] justify-between gap-x-2'>
                <div>
                  <label className='text-xs -mb-2' htmlFor='ordem'>Ordem</label>
                  <input
                    name='ordem'
                    type='number'
                    required
                    value={pizza?.ordem}
                    onChange={handlePizzaChange}
                    placeholder='Ordem'
                    className={inputclass + ' w-1/2'}
                  />
                </div>
                <div>
                  <label className='text-xs -mb-2' htmlFor='price'>Preço</label>
                  <input
                    name='price'
                    type='number'
                    required
                    defaultValue={pizza?.price}
                    onChange={handlePizzaChange}
                    placeholder='Preço*'
                    className={inputclass + ' w-1/2'}
                  />
                </div>
                <div>
                  <label className='text-xs -mb-2' htmlFor='qty'>Quantidade</label>
                  <input
                    name='qty'
                    type='number'
                    required
                    defaultValue={pizza?.qty}
                    onChange={handlePizzaChange}
                    placeholder='Quantidade'
                    className={inputclass + ' w-1/2'}
                  />
                </div>
              </div>
              <div className='flex flex-col w-[320px]'>
                <label htmlFor='categoria' className='text-xs'>Categoria</label>
                <select
                  id='categoria'
                  name='categoria'
                  className={inputclass}
                  onChange={handlePizzaChange}
                  defaultValue={pizza?.categoria}
                >
                  <option value='salgada'>Salgada</option>
                  <option value='doce'>Doce</option>
                </select>
              </div>
              <div className='flex flex-row w-[320px] justify-evenly gap-x-2'>
                <label htmlFor='vegana' className='flex gap-2'>
                  <input
                    type='checkbox'
                    id='vegana'
                    name='vegana'
                    onChange={handleCheckboxChange}
                  />
                  Vegana?
                </label>
              </div>
              <ReactTags
                autocomplete
                tags={ingredients}
                suggestions={allPizzaHave}
                handleDelete={handleDeleteIng}
                handleAddition={handleAddIng}
                handleDrag={handleDragIng}
                inputFieldPosition='top'
                placeholder='Digite ingrediente...'
                classNames={{
                  tags: 'flex flex-col flex-wrap mb-2 w-[370px] gap-2 align-center justify-center',
                  tag: 'px-1 bg-gradient-to-br from-green-300 to-green-500 mr-2',
                  tagInputField: inputclass,
                  suggestions: 'bg-neutral-100 p-2',
                  tagInput: 'react-tags__tag-input',
                  selected: 'react-tags__selected',
                  remove: 'react-tags__remove',
                  activeSuggestion: 'react-tags__active-suggestion'
                }}
              />
              <input
                name='thumb'
                type='text'
                defaultValue={pizza?.thumb}
                maxLength={50}
                required
                onChange={handlePizzaChange}
                placeholder='thumb-pizza.png'
                className={inputclass}
              />
              <input
                name='photo'
                type='text'
                defaultValue={pizza?.photo}
                maxLength={50}
                required
                onChange={handlePizzaChange}
                placeholder='image-pizza.jpg'
                className={inputclass}
              />
            </div>
          </div>
          <button
            onClick={(e) => savePizza(e, pizza)}
            className='mt-3 retro-button bg-orange-400 font-bold text-sm uppercase disabled:bg-gray-400 disabled:text-neutral-700 disabled:font-normal disabled:cursor-not-allowed'
            disabled={
              !pizza?.name &&
              !pizza?.description &&
              !pizza?.ingredients &&
              !pizza?.price
            }
          >
            { modo === 'nova' ? 'Registrar nova pizza' : 'Salvar alterações' }
          </button>
        </form>
        <div className='w-[55%]'>
          <GaleriaFotos uploadBox={false} />
        </div>
      </div>

      <div className='flex flex-col items-center justify-center w-full lg:w-1/2 px-4 gap-4'>
        <div className='flex flex-col items-center'>
          <h2 className='font-bold'>Pré-visualização</h2>
          <legend>Preencha todos os campos para visualizar</legend>
        </div>
        {pizza?.name && pizza?.description && pizza?.price && (
          <Pizza sabor={pizza} />
        )}
      </div>
    </section>
  );
};

export default NovaPizza;
