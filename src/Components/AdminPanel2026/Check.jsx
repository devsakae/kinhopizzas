import { useContext } from 'react';
import { AuthContext } from '../../store/AuthContext';

const Check = ({ children }) => {
  const { user, googleSignIn } = useContext(AuthContext);

  const handleGoogleSignIn = async () => {
    try {
      await googleSignIn();
    } catch (err) {
      console.error(err);
    }
  };
  return user &&
    (user.email === import.meta.env.VITE_APP_ADMIN ||
      user.email === import.meta.env.VITE_APP_OWNER ||
      user.email === import.meta.env.VITE_APP_SUPERVISOR) ? (
    children
  ) : (
    <div className='border-red-950 w-3'>
      <input
        type='button'
        name='kinhologin'
        onClick={handleGoogleSignIn}
        value='Login'
        className='px-4 border-purple-900'
      />
    </div>
  );
};

export default Check;
