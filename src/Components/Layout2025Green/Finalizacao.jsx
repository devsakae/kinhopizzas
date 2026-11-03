import { useContext } from 'react';
import { HiShoppingCart } from 'react-icons/hi';
import { PizzaContext } from '../../store/PizzaContext';

function Finalizacao() {
  const { finishOrder, calculateOrder, cart } = useContext(PizzaContext);

  const total = calculateOrder();

  if (cart.length === 0) return;

  return (
    <div
      className={`flex flex-col w-full mt-6 p-2 ${cart.length > 0 && 'bg-white bg-opacity-60 shadow-[4px_4px_2px_-3px_rgba(0,0,0,0.1)] '} dark:bg-[#6a7862] rounded-lg`}
    >
      {cart?.map((item, idx) => (
        <div key={idx} className='flex flex-row px-2 w-full'>
          <div className='text-sm font-light w-1/12 text-center'>
            {item.qty}
          </div>
          <div className='text-sm font-light w-full'>{item.name}</div>
          <div className='text-sm font-light w-3/12 text-center'>
            {item.price.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </div>
        </div>
      ))}
      {cart.length > 0 && (
        <>
          <div className='flex flex-row w-full px-2 pb-2 border-b'>
            <div className='flex flex-row text-sm w-full ml-2 items-center justify-start font-semibold'>
              Total
            </div>
            <div className='text-sm font-semibold w-3/12 text-center'>
              {total?.price.toLocaleString('pt-BR', {
                style: 'currency',
                currency: 'BRL',
              })}
            </div>
          </div>
          <button
            onClick={() => finishOrder()}
            className='flex flex-row p-2 rounded-lg justify-left items-center w-full mt-2 hover:cursor-pointer'
          >
            <div className='w-1/6 relative'>
              <HiShoppingCart className='text-3xl' />
            </div>
            <span className='flex flex-row text-xl md:text-2xl text-[#47573D] dark:text-[#F9F5E9] font-semibold w-6/12 justify-end items-center'>
              CONCLUIR
            </span>
          </button>
        </>
      )}
    </div>
  );
}

export default Finalizacao;
