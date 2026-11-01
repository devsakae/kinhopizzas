import GaleriaFotos from "./GaleriaFotos";
import Pedidos from "./Pedidos";
import NovaPizza from "./NovaPizza";
import Preparo from "./Preparo";

export default function PainelDados({ option }) {
  return (<section>
        {option === 'preparo' && <Preparo />}
        {option === 'pedidos' && <Pedidos />}
        {option === 'novapizza' && <NovaPizza />}
        {option === 'fotos' && <GaleriaFotos uploadBox={true} />}
      </section>)
};