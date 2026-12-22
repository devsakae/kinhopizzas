import { AuthProvider } from "../store/AuthProvider";
import Check from "../Components/AdminPanel2026/Check";
import Layout from "../Components/AdminPanel2026/Layout";
import { AdminProvider } from "../Components/AdminPanel2026/AdminContext";

const Admin = () => {
  return (
    <AuthProvider>
      <Check>
        <AdminProvider>
          <Layout />
        </AdminProvider>
      </Check>
    </AuthProvider>
  )
}

export default Admin;
