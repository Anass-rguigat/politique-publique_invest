import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes';
import { AdminRoutes } from './routes/adminRoutes';
import { ApiSectorsRegionsProvider } from './context/ApiSectorsRegionsContext';
import ScrollToTop from './components/common/ScrollToTop';

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <ApiSectorsRegionsProvider>
        <AdminRoutes />
        <AppRoutes />
      </ApiSectorsRegionsProvider>
    </BrowserRouter>
  );
}
