import { createContext } from "react";

const values = {
  user: {},
  carregando: true,
  googleSignIn: () => undefined,
  googleSignOut: () => undefined,
}

export const AuthContext = createContext(values)