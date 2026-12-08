
import { lazy, Suspense, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./AvisosPage.css";

const MapaColeta = lazy(() => import("./MapaColeta"));

function AvisosPage({ onNavigate, somenteMapaEAvisos = false }) {
  const [avisos, setAvisos] = useState([]);
  const [avisoAberto, setAvisoAberto] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarAvisos() {
      const { data, error } = await supabase
        .from("avisos")
        .select("*")
        .order("criado_em", { ascending: false });

      if (error) {
        setErro("Não foi possível carregar os avisos.");
        console.error(error);
      } else {
        setAvisos(data || []);
      }

      setCarregando(false);
    }

    carregarAvisos();
  }, []);

  function formatarData(data) {
    return new Date(data)
      .toLocaleString("pt-BR", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      })
      .toUpperCase();
  }

  return (
    <div className="avisos-page">
      <main>
        {!somenteMapaEAvisos && (
          <section className="banner">
            <div className="banner-texto">
              <h1>Avisos da coleta</h1>

              <p>
                Acompanhe atualizações, mudanças
                e comunicados oficiais.
              </p>

              <button
                className="banner-link"
                onClick={() =>
                  document
                    .getElementById("lista-comunicados")
                    ?.scrollIntoView({
                      behavior: "smooth"
                    })
                }
              >
                Ver avisos ›
              </button>
            </div>
          </section>
        )}

        <Suspense
          fallback={<p>Carregando mapa de coletas...</p>}
        >
          <MapaColeta onNavigate={onNavigate} />
        </Suspense>

        <section
          className="lista-avisos"
          id="lista-comunicados"
        >
          <h2>Comunicados da coleta</h2>

          {!somenteMapaEAvisos && (
            <button
              className="banner-link"
              onClick={() => onNavigate("ocorrencias")}
            >
              Registrar ocorrência
            </button>
          )}

          {carregando && (
            <p>Carregando avisos...</p>
          )}

          {erro && <p>{erro}</p>}

          {!carregando && !erro && avisos.length === 0 && (
            <p>Nenhum aviso publicado no momento.</p>
          )}

          {avisos.map((aviso) => (
            <article
              key={aviso.id}
              className={`aviso aviso-${aviso.cor}`}
            >
              <div className="barra-lateral"></div>

              <div className="aviso-conteudo">
                <span className="aviso-data">
                  {formatarData(aviso.criado_em)}
                </span>

                <h2>{aviso.titulo}</h2>

                <p>{aviso.descricao}</p>
              </div>

              <button
                className="ler-comunicado"
                onClick={() => setAvisoAberto(aviso)}
              >
                Ler comunicado →
              </button>
            </article>
          ))}
        </section>
      </main>

      {avisoAberto && (
        <div
          className="modal-fundo"
          onClick={() => setAvisoAberto(null)}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-titulo"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="fechar"
              aria-label="Fechar comunicado"
              onClick={() => setAvisoAberto(null)}
            >
              ×
            </button>

            <h2 id="modal-titulo">
              {avisoAberto.titulo}
            </h2>

            <p>{avisoAberto.comunicado}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default AvisosPage;
