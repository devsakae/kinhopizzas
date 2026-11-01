import {
  Pizza,
  UtensilsCrossed,
  Box,
  Receipt,
  Image as ImageIcon,
} from 'lucide-react';

export default function FooterMenu({ handleOption, option }) {
  const selBtn = 'bg-[#1b4332] text-white rounded-2xl px-4 py-1.5 shadow-md';
  const norBtn = 'hover:text-[#1b4332]';

  return (
    <nav className='fixed bottom-0 left-0 right-0 bg-white border-t border-[#e9ecef] px-4 py-2 flex justify-between items-center z-50 max-w-md mx-auto rounded-t-2xl shadow-[0_-4px_16px_rgba(0,0,0,0.04)]'>
      <button
        className={`flex flex-col items-center gap-1 text-[#6c757d] transition-colors py-1 px-2 ${option == 'preparo' ? selBtn : norBtn}`}
        onClick={() => handleOption('preparo')}
      >
        <UtensilsCrossed className='w-5 h-5' />
        <span className='text-[10px] font-medium'>Preparo</span>
      </button>

      <button
        className={`flex flex-col items-center gap-1 text-[#6c757d] transition-colors py-1 px-2 ${option == 'inventario' ? selBtn : norBtn}`}
        onClick={() => handleOption('inventario')}
      >
        <Box className='w-5 h-5' />
        <span className='text-[10px] font-medium'>Inventário</span>
      </button>

      <button
        className={`flex flex-col items-center gap-1 text-[#6c757d] transition-colors py-1 px-2 ${option == 'pedidos' ? selBtn : norBtn}`}
        onClick={() => handleOption('pedidos')}
      >
        <Receipt className='w-5 h-5' />
        <span className='text-[10px] font-medium'>Pedidos</span>
      </button>

      <button
        className={`flex flex-col items-center gap-1 text-[#6c757d] transition-colors py-1 px-2 ${option == 'novapizza' ? selBtn : norBtn}`}
        onClick={() => handleOption('novapizza')}
      >
        <Pizza className='w-5 h-5' />
        <span className='text-[10px] font-medium mt-0.5'>Pizzas</span>
      </button>

      <button
        className={`flex flex-col items-center gap-1 text-[#6c757d] transition-colors py-1 px-2 ${option == 'fotos' ? selBtn : norBtn}`}
      >
        <ImageIcon className='w-5 h-5' />
        <span className='text-[10px] font-medium'>Fotos</span>
      </button>
    </nav>
  );
}
