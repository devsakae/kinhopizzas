import { AuthProvider } from "../store/AuthProvider";
import Check from "../Components/AdminPanel2026/Check";
import Menu from "../Components/AdminPanel2026/Menu";
import { PizzaProvider } from "../store/PizzaProvider";

const Admin = () => {
  return (
    <AuthProvider>
      <PizzaProvider>
        <main className="flex flex-col items-center justify-center h-screen">
          hey
          <Check><Menu /></Check>
        </main>
      </PizzaProvider>
    </AuthProvider>
  )
}

export default Admin;