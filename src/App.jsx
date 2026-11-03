import { useState } from 'react';
import './App.css';
import Cardapio from './Components/Cardapio';
import Pedido from './Components/Layout2025Green/Pedido';
import Footer from './Components/Footer';
import Header from './Components/Layout2025Green/Header';
import { AuthProvider } from './store/AuthProvider';
import { PizzaProvider } from './store/PizzaProvider';

function App() {
  const [showPortal, setShowPortal] = useState(false);
  const [flavor, setFlavor] = useState('todas');
  return (
    <AuthProvider>
      <PizzaProvider portalFunction={() => setShowPortal((prev) => !prev)}>
        <Header
          portalFunction={setShowPortal}
          portalVariable={showPortal}
          chooseFlavor={setFlavor}
          flavor={flavor}
        />
        <div>
          {showPortal ? (
            <Pedido showCardapio={() => setShowPortal((prev) => !prev)} /> 
          ) : (
            <Cardapio flavor={flavor} />
          )}
          <Footer />
        </div>
      </PizzaProvider>
    </AuthProvider>
  );
}

export default App;
