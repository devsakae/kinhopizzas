import { createContext, SyntheticEvent } from "react";

const initial = {
  notes: '',
  loading: false,
  userPhone: '',
  cart: [],
  cardapio: [],
  userinfo: {},
  addToCart: () => undefined,
  handlePizzaItem: () => undefined,
  finishOrder: () => undefined,
  calculateOrder: () => undefined,
  updatePiesInDatabase: () => undefined,
  handleNotes: () => undefined,
  handlePhone: () => undefined,
  finishWithWhatsApp: () => '',
  handleCart: () => undefined,
  handleInfo: () => undefined,
  savePizza: () => undefined,
}

export const PizzaContext = createContext(initial)