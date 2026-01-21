import { NavLink, Route, Routes } from "react-router-dom";
import PessoasPage from "./pages/PessoasPage/PessoasPage.tsx";
import CategoriasPage from "./pages/CategoriasPage/CategoriasPage.tsx";
import MovimentacoesPage from "./pages/MovimentacoesPage/MovimentacoesPage.tsx";
import RelatorioPessoaPage from "./pages/RelatorioPessoaPage/RelatorioPessoaPage.tsx";
import RelatorioCategoriaPage from "./pages/RelatorioCategoriaPage/RelatorioCategoriaPage.tsx";
import "./App.css"

export default function App() {
  return (
    <div className="App">

      <nav>
        <div className="logo"></div>
        <h2>Controle de Gastos Residenciais</h2>
        <NavLink to="/pessoas">Pessoas</NavLink>
        <NavLink to="/categorias">Categorias</NavLink>
        <NavLink to="/movimentacoes">Movimentações</NavLink>
        <NavLink to="/relatorios/pessoa">Relatório por Pessoa</NavLink>
        <NavLink to="/relatorios/categoria">Relatório por Categoria</NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<PessoasPage />} />
        <Route path="/pessoas" element={<PessoasPage />} />
        <Route path="/categorias" element={<CategoriasPage />} />
        <Route path="/movimentacoes" element={<MovimentacoesPage />} />
        <Route path="/relatorios/pessoa" element={<RelatorioPessoaPage />} />
        <Route path="/relatorios/categoria" element={<RelatorioCategoriaPage />} />
      </Routes>
    </div>
  );
}
