import { Dispatch, SetStateAction, useContext, useEffect, useState } from 'react';
import { PizzaContext } from '../../store/PizzaContext';
import PedidoItem from './PedidoItem';
import { OrderCalculated } from '../../Interfaces/Types';
import { FaWhatsapp } from "react-icons/fa";
import { child, get, getDatabase, ref } from 'firebase/database';

const buttonClass =
  'border-[#47573D] dark:border-[#d3d8d0] border-[1px] px-6 py-2 rounded-md text-[#47573D] dark:text-[#d3d8d0] font-semibold text-base';

function Pedido({ showCardapio }) {
  const [nameAlert, setNameAlert] = useState(false);
  const [diaAlert, setDiaAlert] = useState(false);
  const [retiradias, setRetiradias] = useState([]);
  const [dia, setDia] = useState('');
	const [savedData, setSavedData] = useState(false);
  const [orderResume, setOrderResume] = useState({
    price: 0,
    qty: 0,
    updates: {},
  });
  const {
    cart,
    notes,
		userPhone,
    finishWithWhatsApp,
    updatePiesInDatabase,
    calculateOrder,
    handleNotes,
    handlePhone,
    handleInfo
  } = useContext(PizzaContext);

	useEffect(() => {
		const getDataLocalStorage = localStorage.getItem('kinhopizza')
		if (getDataLocalStorage) {
			const localData = JSON.parse(getDataLocalStorage);
			handleNotes(localData.nome);
			handlePhone(localData.numero);
      handleInfo(old => ({ ...old, nome: localData.nome }))
		}
	}, [savedData])

  useEffect(() => {
    const getOrder = calculateOrder();
    setOrderResume(getOrder);
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, [cart]);

  useEffect(() => {
    setNameAlert(false);
  }, [notes])

  useEffect(() => {
    setDiaAlert(false);
  }, [dia])

  const fetchDias = async () => {
    get(child(ref(getDatabase()), 'dias'))
      .then((snapshot) => {
        let semana = [];
        for (const key in snapshot.val()) {
          if (snapshot.val()[key].entrega) semana.push(snapshot.val()[key]);
        }
        setRetiradias(semana);
      })
      .catch((err) => alert(err));
  }

  fetchDias();

  const placeOrder = () => {
    if (dia.length === 0) {
      setDiaAlert(true);
      setTimeout(() => setDiaAlert(false), 10000);
      return alert('Escolha um dia para retirada!');
    }
    if (!notes) {
      setNameAlert(true);
      setTimeout(() => setNameAlert(false), 10000)
      return alert('Favor preencher o seu nome!');
    }
    if (notes && cart.length > 0 && dia.length > 0) {
      updatePiesInDatabase();
      const zaplink = finishWithWhatsApp(dia);
      return window.open(zaplink);
    }
    else alert("Ocorreu um erro ao enviar seu pedido.");
  };

  const nameWithEnter = (e) => {
    handleNotes(e.target.value);
    handleInfo((old) => ({ ...old, nome: e.target.value }))
    if (e.key === 'Enter') e.target.blur()
  }

	const checkWhatsFormat = (num) => {
		return /^\s*(\d{2}|\d{0})[-.]?(\d{5}|\d{4})[-.]?(\d{4})[-.]?\s*$/.test(num);
	}

  const handleDia = (data) => {
    setDia(data);
    handleInfo((old) => ({ ...old, dia: data }))
  }

	const saveMyDados = (e) => {
		if (e.target.checked) {
			if (notes.length < 1) return alert("Informe o seu nome");
			if (!checkWhatsFormat(userPhone)) return alert("Informe seu número de WhatsApp no seguinte formato: 48999129595");
			const personalData = { "nome": notes, "numero": userPhone };
			localStorage.removeItem('kinhopizza');
			localStorage.setItem('kinhopizza', JSON.stringify(personalData));
			setSavedData(!savedData)
			return;
		}
		setSavedData(!savedData)
		return localStorage.removeItem('kinhopizza');
	}
  
  // const copyPix = () => {
  //   navigator.clipboard.writeText(chavePix);
  //   return alert('Chave copiada para o clipboard!')
  // }

  return (
    <section className='pt-28 pb-10 gap-4 mx-auto flex flex-col items-center justify-center'>
      <div className={`w-11/12 md:w-96 rounded-md px-3 py-2 mt-4 flex flex-row flex-nowrap items-center gap-1 transition-all ${nameAlert ? 'border-2 border-red-500 bg-red-100 dark:bg-red-900' : 'border-[#6a7862] border-[1px] '}`}>
        <span className='font-semibold'>NOME: </span>
        <input
					id='nome'
          type='text'
					value={notes || ''}
          className={ `w-full transition-all bg-transparent dark:text-white ml-1 placeholder:text-[#6a7862] dark:placeholder:text-white placeholder:font-light rounded-lg p-1 ${nameAlert && 'bg-red-100 dark:bg-red-900'}` }
          placeholder='(obrigatório)'
          required
          onChange={ (e) => (handleNotes(e.target.value), handleInfo((old) => ({ ...old, nome: e.target.value }))) }
          onKeyDown={(e) => nameWithEnter(e)}
        />
      </div>
      <div className={`w-11/12 md:w-96 rounded-md px-3 py-2 flex flex-row flex-nowrap items-center gap-1 transition-all ${diaAlert ? 'border-2 border-red-500 bg-red-100 dark:bg-red-900' : 'border-[#6a7862] border-[1px] '}`}>
        <span className='font-semibold'>RETIRAR: </span>
        <div className={`flex items-left ml-2 justify-left gap-2 w-full ${diaAlert && 'bg-red-100 dark:bg-red-900'}`}>
          { retiradias.map((d, idx) => (
            <label htmlFor={d.id} key={"label" + idx}>
              <input
                id={d.id}
                name='diapararetirada'
                type='radio'
                key={idx}
                onChange={ () => handleDia(d.nome) }
                className='mr-1'
              />
              { d.nome }
            </label>
            )) }
        </div>
      </div>

      <div className='w-11/12 md:w-96 rounded-md px-3 py-2 flex flex-row flex-nowrap items-center gap-1 transition-all border-[#6a7862] border-[1px]'>
          <FaWhatsapp />
          <input
						id='numero'
            type='text'
						value={ userPhone || '' }
            className={ `w-full transition-all bg-transparent dark:text-white placeholder:text-[#6a7862] dark:placeholder:text-white placeholder:font-light ml-1 rounded-lg p-1 ${nameAlert && 'bg-red-100 dark:bg-red-900'}` }
            placeholder='Somente números (incluir DDD)'
            onChange={ (e) => handlePhone(e.target.value) }
          />
      </div>

    	<div className='w-11/12 md:w-96 rounded-md px-3 flex flex-row flex-nowrap gap-1 transition-all'>
					<input
						id='saveDados'
						type='checkbox'
						onChange={ (e) => saveMyDados(e) }
						checked={ savedData }
					/>
					<label htmlFor='saveDados' className='ml-2 text-xs'>
						Salvar meus dados para os próximos pedidos
					</label>
      </div>

      <div className='flex flex-col w-11/12 md:wd-96 items-center mt-4'>
        <h1 className='font-semibold text-lg text-center mb-2'>SEU PEDIDO</h1>
        <div className='flex flex-col w-full'>
          {cart.map((item, idx) => (
            <PedidoItem item={item} key={idx} index={idx} />
          ))}
        </div>
      </div>
      <div className='w-11/12 md:w-96 border-[1px] rounded-md px-3 py-2 flex flex-row flex-nowrap items-center justify-between gap-1'>
        <div className='flex flex-col text-xs font-semibold'>
          <div className='flex gap-1'>
            TOTAL:
            <span className='font-bold'>
              { orderResume?.qty }
            </span>
            { orderResume && orderResume?.qty > 1 ? 'PIZZAS' : 'PIZZA' }
          </div>
          <h2 className='text-xl font-semibold tracking-tighter'>
            {' '}
            {orderResume?.price.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </h2>
        </div>
        <button className='bg-[#6a7862] rounded-md px-4 py-3' onClick={ placeOrder }>
          <div className='w-20 text-white font-semibold text-sm'>
            ENVIAR PEDIDO
          </div>
        </button>
      </div>
      <button
        className={ buttonClass }
        // className='border-[#6a7862] text-[#6a7862] border-[1px] py-2 px-6 rounded-md font-semibold text-sm w-60'
        onClick={ () => showCardapio() }
      >
        ADICIONAR MAIS ITENS
      </button>
    </section>
  );
}

export default Pedido;