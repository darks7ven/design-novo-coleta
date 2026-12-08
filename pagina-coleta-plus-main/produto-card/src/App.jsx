import { useEffect, useState } from "react";
import Header from "./components/Header";
import OcorrenciaForm from "./components/Ocorrência";
import ComoFunciona from "./components/ComoFunciona";
import HomePage from "./components/HomePage";
import HorariosPage from "./components/HorariosPage";
import AvisosPage from "./components/AvisosPage";
import AdminPage from "./components/AdminPage";
import Chatbot from "./components/Chatbot";
import "./App.css";

const rotas = [
  "inicio",
  "horarios",
  "avisos",
  "ocorrencias",
  "admin"
];

function obterPagina() {
  const rota = window.location.hash.slice(1);
  if (rota === "mapa") {
    return "avisos";
  }
  if (rota === "sobre") {
    return "ocorrencias";
  }

  return rotas.includes(rota) ? rota : "inicio";
}

function App() {
  const [pagina, setPagina] = useState(obterPagina);

  function navegar(destino) {
    const rota = destino === "mapa"
      ? "avisos"
      : destino === "sobre"
        ? "ocorrencias"
        : destino;
    const proximaPagina = rotas.includes(rota)
      ? rota
      : "inicio";

    window.location.hash = proximaPagina;
    setPagina(proximaPagina);
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    function restaurarPagina() {
      setPagina(obterPagina());
      window.scrollTo(0, 0);
    }

    window.addEventListener("hashchange", restaurarPagina);

    return () => {
      window.removeEventListener(
        "hashchange",
        restaurarPagina
      );
    };
  }, []);

  return (
    <div className="app">
      <Header onNavigate={navegar} pagina={pagina} />

      {pagina === "inicio" && (
        <HomePage onNavigate={navegar} />
      )}

      {pagina === "horarios" && (
        <HorariosPage />
      )}

      {pagina === "avisos" && (
        <AvisosPage
          key={pagina}
          onNavigate={navegar}
        />
      )}

      {pagina === "ocorrencias" && (
        <main className="conteudo" id="ocorrencias">
          <div className="titulo-pagina">
            <h1>Registrar ocorrência</h1>
            <p>
              Nos ajude a identificar e resolver
              problemas na coleta.
            </p>
          </div>

          <div className="layout-ocorrencia">
            <OcorrenciaForm />
            <ComoFunciona />
          </div>
        </main>
      )}

      {pagina === "admin" && (
        <AdminPage />
      )}

      <Chatbot />
    </div>
  );
}

export default App;