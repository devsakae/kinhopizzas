import ReactDOM from 'react-dom/client'
import './index.css'
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import App from './App.jsx'
import Admin from './Pages/Admin.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
  },
  {
    path: '/admin',
    element: <Admin />,
  }
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <RouterProvider router={ router } />
)
