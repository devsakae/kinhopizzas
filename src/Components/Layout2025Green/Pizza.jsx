import { useContext, useEffect, useState } from 'react';
import { PizzaContext } from '../../store/PizzaContext';
import ModalImage from 'react-modal-image';

const get_img_url = (pizzaimg) => `https://firebasestorage.googleapis.com/v0/b/delivery-44e03.appspot.com/o/pizzas%2F${pizzaimg}?alt=media&token=${import.meta.env.VITE_APP_STORAGEKEY}`;

const buttonClass =
  'border-[#47573D] border-[1px] px-2 py-[8px] rounded-md text-[#47573D] dark:text-[#d3d8d0] font-semibold text-base';

const Pizza = ({ sabor }) => {
  const [pizzaToHandle, setPizzasToHandle] = useState(0);
  const [disponivel, setDisponibilidade] = useState({});
  const { handleCart, cart } = useContext(PizzaContext);

  const handleList = (e) => {
    e.preventDefault();
    if (e.target.name === 'add') {
      if (pizzaToHandle === sabor.qty) return alert(`Infelizmente não temos mais de ${sabor.qty} "${sabor.name}" disponível(is)`);
      return handleCart({ sabor, items: +1 });
    }
    if (pizzaToHandle === 0) return;
    return handleCart({ sabor, items: -1 });
  };

  useEffect(() => {
    const pizzaOnCart = cart.find((s) => s.id === sabor.id)?.qty || 0
    setPizzasToHandle(pizzaOnCart);
    setDisponibilidade(sabor);
  }, [cart])

  return (
    <div className='flex flex-row w-full rounded-xl bg-white bg-opacity-80 dark:bg-[#6a7862] shadow-[4px_4px_2px_-3px_rgba(0,_0,_0,_0.1)]'>
      <div className='flex items-center justify-evenly w-5/12 px-2'>
        <ModalImage
          small={get_img_url(sabor.thumb)}
          large={get_img_url(sabor.photo)}
          alt={sabor.name + ' - ' + sabor.ingredients?.map((ing) => ' ' + ing)}
          imageBackgroundColor={'transparent'}
          className='drop-shadow-md shadow-slate-700'
        />
      </div>
      <div className='mt-1 flex flex-col justify-start w-7/12 pl-3 pizzaCardShadow'>
        <div className='flex flex-col items-start pr-2'>
          <h1 className='text-xl md:text-2xl md:mt-2 font-semibold uppercase tracking-tight'>
            {sabor.name}
          </h1>
          <legend className='text-[10px] md:text-xs font-semibold leading-3'>
            {(sabor.ingredients || []).map((ing, idx) =>
              idx > 0
                ? `, ${ing.toLowerCase()}`
                : ing.charAt(0).toUpperCase() + ing.substring(1),
            )}
          </legend>
        </div>
        <div className='flex flex-col mt-2 h-full gap-2 items-start justify-end md:justify-between w-full'>
          <div className='text-xl md:text-xl font-semibold tracking-tighter md:mt-10'>
            {sabor.price.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </div>
          <form className='flex flex-row gap-[1px] pr-2 pb-2 w-full'>
            <div className='flex flex-row gap-[2px]'>
              <button
                name='remove'
                className={buttonClass}
                onClick={(e) => handleList(e)}
              >
                -
              </button>
              <input
                type='number'
                value={pizzaToHandle}
                className='border-[1px] border-[#47573D] text-[#47573D] dark:text-[#d3d8d0] font-bold py-[8px] rounded-md w-7 text-center placeholder:text-[#47573D] placeholder:font-bold text-base dark:bg-[#6a7862]'
                disabled
              />
              <button
                name='add'
                className={buttonClass}
                onClick={(e) => handleList(e)}
              >
                +
              </button>
            </div>
            <div className='flex flex-row w-full'>
              {disponivel.qty > 0
              ? (<div className='text-[10px] md:text-sm font-medium text-center flex ml-2 px-3 py-[9px] md:py-[10px] rounded-md bg-[#47573D] text-white w-full items-center justify-center dark:text-[#d3d8d0]'>
                {sabor.qty} {sabor.qty > 1 ? "disponíveis" : "disponível"}
              </div>)
              : (<div className='text-[10px] md:text-sm font-medium text-center flex ml-2 px-3 py-[9px] md:py-[10px] rounded-md bg-[#CC6633] text-white w-full items-center justify-center dark:text-[#d3d8d0]'>
                Indisponível
              </div>)}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Pizza;
