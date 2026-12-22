'use strict';
import { useContext } from 'react';
import { PizzaContext } from '../../store/PizzaContext';

const buttonClass =
  'border-[#F9F5E9] border-[1px] text-[#47573D] w-full rounded-md py-1 font-semibold border-opacity-40 bg-[#b4bfae] hover:bg-[#47573d] disabled:bg-[#47573d] disabled:text-white hover:text-white hover:cursor-pointer shadow-[4px_4px_2px_-3px_rgba(0,_0,_0,_0.1)]';

function Header({ portalFunction, chooseFlavor, flavor, portalVariable }) {
  const { cardapio } = useContext(PizzaContext);
  const temCombo = cardapio?.some((p) => p.categoria === 'combo' && p.ativo !== false);

  return (
    <header className='flex flex-col z-30 w-full fixed dark:text-black'>
      <div className='flex flex-row bg-[#F9F5E9] items-center justify-center w-full px-4 h-28'>
        <a href='/'>
          <img
            src='/logo.png'
            alt='Kinho Pizzas, since 2023'
            role='button'
            className='h-24'
          />
        </a>
      </div>
      {!portalVariable && portalFunction && chooseFlavor && flavor && (
        <div className='flex flex-row items-center justify-evenly w-full gap-1 px-4 py-2'>
          <button
            className={buttonClass}
            onClick={() => {
              chooseFlavor('todas');
              portalFunction(false);
            }}
            disabled={flavor === 'todas'}
          >
            TODAS
          </button>
          <button
            className={buttonClass}
            onClick={() => {
              chooseFlavor('salgada');
              portalFunction(false);
            }}
            disabled={flavor === 'salgada'}
          >
            SALGADAS
          </button>
          <button
            className={buttonClass}
            onClick={() => {
              chooseFlavor('doce');
              portalFunction(false);
            }}
            disabled={flavor === 'doce'}
          >
            DOCES
          </button>
          {temCombo && (
            <button
              className={buttonClass}
              onClick={() => {
                chooseFlavor('combo');
                portalFunction(false);
              }}
              disabled={flavor === 'combo'}
            >
              COMBOS
            </button>
          )}
        </div>
      )}
    </header>
  );
}

export default Header;
