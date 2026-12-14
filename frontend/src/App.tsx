import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { RotaProtegida } from './components/RotaProtegida';
import { AuthProvider } from './context/AuthContext';
import { AdminDashboard } from './pages/AdminDashboard';
import { Cadastro } from './pages/Cadastro';
import { Home } from './pages/Home';
import { ImportarPdf } from './pages/ImportarPdf';
import { Login } from './pages/Login';
import { MeusTreinos } from './pages/MeusTreinos';
import { Progresso } from './pages/Progresso';
import { ResumoSemana } from './pages/ResumoSemana';
import { TreinoDoDia } from './pages/TreinoDoDia';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route
            element={
              <RotaProtegida>
                <Layout />
              </RotaProtegida>
            }
          >
            <Route path="/" element={<Home />} />
            <Route path="/treinos" element={<MeusTreinos />} />
            <Route path="/treinos/importar-pdf" element={<ImportarPdf />} />
            <Route path="/treino-do-dia" element={<TreinoDoDia />} />
            <Route path="/progresso" element={<Progresso />} />
            <Route path="/resumo-semana" element={<ResumoSemana />} />
            <Route
              path="/admin"
              element={
                <RotaProtegida papelExigido="ADMIN">
                  <AdminDashboard />
                </RotaProtegida>
              }
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
