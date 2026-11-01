import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../store/AuthContext';
import FooterMenu from './Components/FooterMenu';
import PainelDados from './Components/PainelDados';

function Menu() {
  const [option, setOption] = useState('preparo');
  const { user, googleSignOut } = useContext(AuthContext);
  const handleOption = (opt) => setOption(opt);

  useEffect(() => {
    return;
  }, [option]);

  return (
    <body className='flex flex-col min-h-screen justify-between'>
      <nav className='flex justify-between fixed w-full bg-[#1b4332] text-white top-0 flex-col md:flex-row items-center py-2'>
        <img src='adminlogo.png' className='h-auto md:h-18' />
        <div className='flex flex-col items-center justify-center gap-y-2'>
          <div className='text-sm'>
            Olá, <span>{user.email}</span>.{' '}
            <button onClick={googleSignOut}>Logout</button>
          </div>
        </div>
      </nav>
      <main className='w-screen mt-28 pb-8 overflow-y-scroll overflow-x-clip'>
        <PainelDados option={option} />
      </main>
      <footer className='flex flex-row align-center justify-center sticky bottom-0 left-0 w-screen min-h-24'>
        <FooterMenu handleOption={handleOption} option={option} />
      </footer>
    </body>
  );
}

export default Menu;
