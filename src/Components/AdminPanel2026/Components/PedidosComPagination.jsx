import { useEffect } from 'react';
import OrderItem from './PedidosItem';

function Items({ currentItems, deletaPedido, changeStatus }) {
  return (
    <>
      {currentItems &&
        currentItems.map((item, idx) => (
        <OrderItem
          pedido={ item }
          key={ idx }
          deletaPedido={ deletaPedido }
          changeStatus={ changeStatus }
        />
        
        ))}
    </>
  );
}

function PaginatedItems({ itemsPerPage, pedidos, deletaPedido, changeStatus }) {
  useEffect(() => {
    return () => {}
  }, [pedidos])

  const endOffset = itemsPerPage;
  const currentItems = pedidos.slice(0, endOffset);

  return (
    <>
      <Items currentItems={currentItems} deletaPedido={ deletaPedido } changeStatus={ changeStatus } />
    </>
  );
}

export default PaginatedItems;