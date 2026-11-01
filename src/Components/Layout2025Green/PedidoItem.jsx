import { useContext, useEffect, useState } from 'react';
import { PizzaContext } from '../../store/PizzaContext';

const buttonClass = 'border-[#6a7862] border-[1px] px-2 py-[8px] rounded-md text-[#6a7862] dark:text-[#d3d8d0] font-semibold text-base';

const PedidoItem = ({ item, index }) => {
  const { cart, cardapio, handlePizzaItem } = useContext(PizzaContext);
  const [price, setPrice] = useState(0);

  useEffect(() => {
    const pizzaPrice = cardapio.find((pizza) => pizza.id === item.id)?.price || 35;
    return setPrice(pizzaPrice * item.qty);
  }, [cart]);

  return (
    <div className='w-full flex flex-row justify-between border-[1px] rounded-md p-2 my-2'>
      <div className='flex flex-col sm:flex-row gap-x-2 gap-y-0 items-baseline w-1/2 md:w-4/5 ml-3'>
        <h3 className='text-sm font-semibold'>{ item.name.toUpperCase() }</h3>
        <div className='text-sm mt-2 font-semibold'>
          {
            price.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })
          }
        </div>
      </div>
      <div className='flex flex-row justify-end w-1/2'>
        <div className='flex flex-row justify-end gap-[1px]'>
          <button
            className={ buttonClass }
            onClick={() => handlePizzaItem({ type: 'remove', idx: index })}
            disabled={item.qty < 1}
          >
            -
          </button>
          <div className='border-[#6a7862] border-[1px] px-2 py-[10px] rounded-md text-[#6a7862] dark:text-[#d3d8d0] font-semibold text-base'>
            {item.qty}
          </div>
          <button
            className={ buttonClass }
            onClick={() => handlePizzaItem({ type: 'add', idx: index })}
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
};

export default PedidoItem;