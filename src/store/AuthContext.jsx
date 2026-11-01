import { createContext } from "react";

const values = {
  user: {},
  googleSignIn: () => undefined,
  googleSignOut: () => undefined,
}

export const AuthContext = createContext(values)