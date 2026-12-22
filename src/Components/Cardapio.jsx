import Loading from './Loading';
import { useContext, useEffect } from 'react';
import { PizzaContext } from '../store/PizzaContext';
import Finalizacao from './Layout2025Green/Finalizacao';
import Pizza from './Layout2025Green/Pizza';

const Cardapio = ({ flavor }) => {
  const { cardapio, loading } = useContext(PizzaContext);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, [loading, flavor]);

  return (
    <section className='w-full flex flex-col items-center justify-center pt-36 pb-10 z-0 px-4'>
      {loading
        ? (<Loading />)
        : (
          <div className='mt-4 flex flex-col gap-y-2 gap-4 items-center justify-around md:grid md:grid-cols-2 w-full'>
            {cardapio
              ?.filter((pie) => pie.ativo !== false)
              .filter((pie) =>
                flavor === 'todas'
                  ? pie
                  : flavor === 'vegana'
                    ? pie.vegana === true
                    : pie.categoria === flavor,
              )
              .sort((a, b) => a.ordem - b.ordem)
              .map((pizza) => (
                 <Pizza sabor={pizza} key={pizza.id} />
              ))}
              <Finalizacao />
          </div>
        )}
    </section>
  );
}
 
export default Cardapio;