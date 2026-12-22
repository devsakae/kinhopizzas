import { useContext, useState } from 'react';
import { AuthContext } from '../../store/AuthContext';
import { papelDoEmail } from './util';

const mensagensErro = {
  'auth/popup-closed-by-user': 'A janela de login foi fechada antes de terminar.',
  'auth/cancelled-popup-request': 'A janela de login foi fechada antes de terminar.',
  'auth/popup-blocked': 'O navegador bloqueou a janela de login. Libere pop-ups para este site e tente de novo.',
  'auth/unauthorized-domain': 'Este domínio não está autorizado no Firebase (Authentication > Settings > Authorized domains).',
  'auth/network-request-failed': 'Sem conexão com o Google. Verifique a internet e tente de novo.',
};

const GoogleIcon = () => (
  <svg viewBox='0 0 48 48' className='w-5 h-5' aria-hidden='true'>
    <path fill='#FFC107' d='M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z' />
    <path fill='#FF3D00' d='m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z' />
    <path fill='#4CAF50' d='M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z' />
    <path fill='#1976D2' d='M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z' />
  </svg>
);

const Check = ({ children }) => {
  const { user, carregando, googleSignIn, googleSignOut } = useContext(AuthContext);
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState('');

  const temAcesso = !!papelDoEmail(user?.email);

  const handleGoogleSignIn = async () => {
    setErro('');
    setEntrando(true);
    try {
      if (user) await googleSignOut();
      await googleSignIn();
    } catch (err) {
      console.error(err);
      setErro(mensagensErro[err?.code] || 'Não foi possível entrar. Tente de novo.');
    } finally {
      setEntrando(false);
    }
  };

  if (user && temAcesso) return children;

  return (
    <div className='fixed inset-0 flex items-center justify-center bg-verde px-4 font-admin [color-scheme:light]'>
      <div className='w-full max-w-sm bg-white rounded-3xl shadow-xl p-8 flex flex-col items-center gap-6 text-center text-[#17201b]'>
        <img src='/logo.png' alt='Kinho Pizzas' className='h-20 w-auto' />
        <div className='flex flex-col gap-1'>
          <h1 className='text-2xl font-bold'>Painel administrativo</h1>
          <p className='text-sm text-[#5f6b64]'>
            {carregando
              ? 'Verificando sua sessão...'
              : user
                ? `A conta ${user.email} não tem acesso ao painel.`
                : 'Entre com a conta Google cadastrada para acessar.'}
          </p>
        </div>

        {!carregando && (
          <button
            type='button'
            onClick={handleGoogleSignIn}
            disabled={entrando}
            className='w-full min-h-12 flex items-center justify-center gap-3 rounded-xl border border-[#dadce0] bg-white px-4 font-medium text-[#3c4043] hover:bg-[#f8f9fa] focus-visible:outline-3 focus-visible:outline-[#e4432d] disabled:opacity-60 disabled:cursor-wait'
          >
            <GoogleIcon />
            {entrando ? 'Entrando...' : user ? 'Entrar com outra conta Google' : 'Entrar com Google'}
          </button>
        )}

        {erro && (
          <p role='alert' className='text-sm text-[#b3261e] bg-[#fde5e0] rounded-lg px-3 py-2 w-full'>
            {erro}
          </p>
        )}
      </div>
    </div>
  );
};

export default Check;
