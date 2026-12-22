import { PizzaContext } from './PizzaContext';
import { useEffect, useState } from 'react';
import { set, getDatabase, ref, child, get, push, update, onValue } from 'firebase/database';

export const PizzaProvider = ({ portalFunction, children }) => {
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState([]);
  const [cardapio, setCardapio] = useState([]);
  const [notes, setNotes] = useState('');
  const [userinfo, setUserinfo] = useState({});
  const [userPhone, setUserPhone] = useState('');
  const db = getDatabase();

  const fetchPizzas = async () => {
    const archDb = getDatabase();
    const dbPizzas = ref(archDb, '/pizzas');
    onValue(dbPizzas,(snapshot) => {
      setCardapio(Object.entries(snapshot.val()).map(entry => ({
        id: entry[0],
        ...entry[1]
      })));
    }, {
      onlyOnce: true
    });
  };

  useEffect(() => {
    fetchPizzas();
    return () => {};
  }, []);

  useEffect(() => {
    setLoading((curr) => !curr)
  }, [cardapio])

  const handleCart = addPack => {
    const pizzaOnCart = cart.findIndex((item) => item.id === addPack.sabor.id);
    if (pizzaOnCart !== -1) {
      cart[pizzaOnCart].qty += addPack.items
      addPack.items > 0
        ? cart[pizzaOnCart].price += Number(addPack.sabor.price)
        : cart[pizzaOnCart].qty === 0
          ? cart.splice(pizzaOnCart, 1)
          : cart[pizzaOnCart].price -= Number(addPack.sabor.price);
      return setCart([...cart]);
    }
    setCart((prev) => [
      ...prev,
      {
        name: addPack.sabor.name,
        description: addPack.sabor.description,
        id: addPack.sabor.id,
        price: addPack.sabor.price,
        qty: addPack.items,
        ...(Array.isArray(addPack.sabor.itens) ? { itens: addPack.sabor.itens } : {}),
      },
    ]);
  };

  const addToCart = sabor => {
    const pizzaOnCart = cart.findIndex((item) => item.id === sabor.id);
    if (pizzaOnCart !== -1) {
      if (cart[pizzaOnCart].qty === sabor.qty)
        return alert('Infelizmente não temos mais unidades deste sabor 😔');
      cart[pizzaOnCart].qty += 1;
      cart[pizzaOnCart].price += sabor.price;
      return setCart([...cart]);
    }
    setCart(prev => [
      ...prev,
      {
        name: sabor.name,
        description: sabor.description,
        id: sabor.id,
        price: sabor.price,
        qty: 1,
        ...(Array.isArray(sabor.itens) ? { itens: sabor.itens } : {}),
      },
    ]);
  };

  const handlePizzaItem = ({ type, idx }) => {
    const estoque = cardapio.find((pizza) => pizza.id === cart[idx].id);
    if (estoque) {
      if (type === 'remove') {
        if (cart[idx].qty === 1) {
          cart.splice(idx, 1);
          return setCart([...cart]);
        }
        cart[idx].qty -= 1;
        cart[idx].price -= estoque.price;
        return setCart([...cart]);
      }
      if (type === 'add' && cart[idx].qty < estoque.qty) {
        cart[idx].qty += 1;
        cart[idx].price += estoque.price;
        return setCart([...cart]);
      }
      return alert('Infelizmente não temos mais unidades deste sabor 😔');
    }
  };

  const finishOrder = () => portalFunction(true);

  const calculateOrder = () =>
    cart.reduce(
      (acc, curr) => {
        acc.updates[curr.id] = curr.qty;
        acc.price += curr.price;
        acc.qty += curr.qty;
        return acc;
      },
      { price: 0, qty: 0, updates: {} },
    );

  const updatePiesInDatabase = async () => {
    const orderResume = calculateOrder();
    const datemade = new Date().toJSON();
    await get(child(ref(db), 'pizzas'))
      .then((snapshot) => {
        const newOrderKey = push(child(ref(db), 'pedidos')).key;
        const updatePayload = {
          ['/pedidos/' + newOrderKey]: {
            data: datemade,
            total_pizzas: orderResume.qty,
            total_valor: orderResume.price,
            status: 'recente',
            detalhes: cart,
            pago: false,
            usuario: notes,
            email: 's',
            dia_retirada: userinfo.dia,
            nome_teste: userinfo.nome,
            phone: userPhone,
          },
        };
        for (const key in orderResume.updates) {
          if (snapshot.exists())
            updatePayload['/pizzas/' + key + '/qty'] =
              snapshot.val()[key].qty - orderResume.updates[key];
        }
        setCart([]);
        return update(ref(db), updatePayload);
      })
      .catch((err) => {
        console.error(err);
        return alert(
          'Tivemos um erro ao processar o seu pedido. Tente novamente.',
        );
      });
  };

  const savePizza = (e, pizza) => {
    e.preventDefault();
    const db = getDatabase();
    set(ref(db, 'pizzas/' + pizza?.id), pizza)
      .then(() => alert('Pizza salva!'))
      .catch((err) => {
        console.error(err);
        alert('Erro ao salvar pizza');
      })
  };

  const handleNotes = (obs) => setNotes(obs);

  const handlePhone = (phone) => setUserPhone(phone);

  const handleInfo = (info) => setUserinfo(info);

  const finishWithWhatsApp = dia => {
    if (cart.length === 0) return;
    const orderResume = calculateOrder();
    const orderId = new Date().toLocaleString('pt-BR');
    const myEncodedOrder =
      encodeURI('Pedido feito em') + '%0A' + orderId + '%0A';
    let fullOrder = '%0A';
    const encodedOrders = cart.map(
      (item) =>
        `${encodeURI('- ')} ${item.qty} ${encodeURI(
          'pizza(s) *',
        )}${item.name.replace(' ', '%20')}${encodeURI('*')}%0A`
    );
    for (let i = 0; i < encodedOrders.length; i++) {
      fullOrder += encodedOrders[i];
    }
    const separator = encodeURI('----------------------') + '%0A';
    const orderTotalPizzas = `%0A${encodeURI('Total:')} ${
      orderResume.qty
    } ${encodeURI('pizza(s)')}%0A`;
    const orderPrice = `Valor final: *${orderResume.price.toLocaleString(
      'pt-BR',
      { style: 'currency', currency: 'BRL' },
    )}*%0A`;
    const orderRetirada = `${encodeURI('Dia de retirada: ')} ${dia} %0A`;
    const orderPix = `${encodeURI('Pix/PicPay: 48999129595')}%0A${encodeURI(
      'Marcos Pulceno de Medeiros',
    )}%0A`;
    const orderThankYou =
      '%0A' +
      encodeURI(
        'Envie o comprovante para confirmação do seu pedido. *Obrigado!*',
      );
    const orderUser = `${encodeURI('Usuário:')} ${notes}%0A`;
    return (
      'https://wa.me/+5548996205153?text=' +
      myEncodedOrder +
      orderUser +
      fullOrder +
      orderTotalPizzas +
      orderPrice +
      orderRetirada +
      separator +
      orderPix +
      orderThankYou
    );
  };

  const value = {
    notes,
    loading,
    userPhone,
    cart,
    cardapio,
    userinfo,
    addToCart,
    finishWithWhatsApp,
    finishOrder,
    calculateOrder,
    handlePizzaItem,
    updatePiesInDatabase,
    savePizza,
    handleNotes,
    handleCart,
    handlePhone,
    handleInfo,
  };

  return (
    <PizzaContext.Provider value={value}>{children}</PizzaContext.Provider>
  );
};
