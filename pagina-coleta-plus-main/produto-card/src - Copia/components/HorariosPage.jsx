import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./HorariosPage.css";

const diasSemana = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo"
];

const ecopontoInfo = {
  nome: "Vila Olímpica",
  descricao:
    "O Ecoponto Vila Olímpica é um ponto de entrega voluntária para materiais recicláveis, pensado para incentivar a separação correta dos resíduos.",
  local:
    "Local destinado à entrega de materiais recicláveis e itens de descarte seletivo.",
  uso:
    "Ajuda a organizar a separação de resíduos e facilita a coleta de materiais recicláveis.",
  importancia:
    "Contribui para a limpeza urbana e para a consciência ambiental da cidade."
};

const orientacoes = [
  "Separe papéis, plásticos, metais e vidros em recipientes diferentes.",
  "Lave garrafas e potes antes de colocar no reciclável.",
  "Evite misturar resíduos orgânicos com materiais recicláveis.",
  "Use bolsas ou sacos apropriados para facilitar a coleta e evitar sujeira.",
  "Confira o dia da coleta do seu bairro antes de levar os materiais para a rua."
];

function HorariosPage() {
  const [termoBusca, setTermoBusca] = useState("");
  const [coletaEsteio, setColetaEsteio] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarHorarios() {
      const { data, error } = await supabase
        .from("horarios")
        .select("id, bairro, dia, horario")
        .order("horario", { ascending: true });

      if (error) {
        setErro("Erro ao carregar horários: " + error.message);
        setCarregando(false);
        return;
      }

      const horariosOrganizados = diasSemana
        .map((dia) => ({
          dia,
          bairros: (data || [])
            .filter((item) => item.dia === dia)
            .map((item) => ({
              id: item.id,
              nome: item.bairro,
              horario: item.horario.slice(0, 5)
            }))
        }))
        .filter((dia) => dia.bairros.length > 0);

      setColetaEsteio(horariosOrganizados);
      setCarregando(false);
    }

    carregarHorarios();
  }, []);

  const busca = termoBusca.trim().toLocaleLowerCase("pt-BR");

  const diasFiltrados = busca
    ? coletaEsteio
        .map((dia) => ({
          ...dia,
          bairros: dia.bairros.filter((bairro) =>
            bairro.nome.toLocaleLowerCase("pt-BR").includes(busca)
          )
        }))
        .filter((dia) => dia.bairros.length > 0)
    : coletaEsteio;

  return (
    <main className="horarios-page">
      <header className="horarios-hero">
        <p className="horarios-kicker">
          Coleta+ — Informação que transforma a cidade.
        </p>

        <h1>Agenda de coleta seletiva de Esteio</h1>

        <p>
          Consulte os dias e bairros atendidos pela coleta seletiva da cidade
          com rapidez, clareza e organização.
        </p>
      </header>

      <section className="horarios-busca" aria-label="Busca de bairro">
        <label htmlFor="busca-bairro">Buscar bairro</label>

        <div className="horarios-input">
          <span aria-hidden="true">🔎</span>

          <input
            id="busca-bairro"
            type="search"
            placeholder="Digite o nome do bairro"
            value={termoBusca}
            onChange={(event) => setTermoBusca(event.target.value)}
          />
        </div>

        {carregando && (
          <p className="horarios-sem-resultados" role="status">
            Carregando horários...
          </p>
        )}

        {erro && (
          <p className="horarios-sem-resultados" role="alert">
            {erro}
          </p>
        )}

        {!carregando && !erro && busca && diasFiltrados.length === 0 && (
          <p className="horarios-sem-resultados" role="status">
            Nenhum bairro encontrado para “{termoBusca}”.
          </p>
        )}

        {!carregando && !erro && !busca && coletaEsteio.length === 0 && (
          <p className="horarios-sem-resultados">
            Nenhum horário cadastrado.
          </p>
        )}
      </section>

      {diasFiltrados.length > 0 && (
        <section className="horarios-coleta">
          <header className="horarios-titulo">
            <p>Coleta seletiva</p>

            <h2>
              {busca
                ? "Resultados da busca"
                : "Confira os bairros por dia"}
            </h2>
          </header>

          <div className="horarios-grid">
            {diasFiltrados.map((dia) => (
              <article className="horario-card" key={dia.dia}>
                <div className="horario-card-titulo">
                  <span aria-hidden="true">♻️</span>
                  <h3>{dia.dia}</h3>
                </div>

                <ul>
                  {dia.bairros.map((bairro) => (
                    <li key={bairro.id}>
                      <span>{bairro.nome}</span>
                      <time>{bairro.horario}</time>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <p className="horarios-nota">
            Os horários são estimativas e podem sofrer alterações.
          </p>
        </section>
      )}

      <section className="horarios-info">
        <article className="horarios-info-card">
          <div className="horarios-info-titulo">
            <span aria-hidden="true">♻️</span>
            <h2>Ecoponto {ecopontoInfo.nome}</h2>
          </div>

          <p>{ecopontoInfo.descricao}</p>

          <ul>
            <li>{ecopontoInfo.local}</li>
            <li>{ecopontoInfo.uso}</li>
            <li>{ecopontoInfo.importancia}</li>
          </ul>
        </article>

        <article className="horarios-info-card">
          <div className="horarios-info-titulo">
            <span aria-hidden="true">🌱</span>
            <h2>Orientações para reciclar</h2>
          </div>

          <ul>
            {orientacoes.map((orientacao) => (
              <li key={orientacao}>{orientacao}</li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  );
}

export default HorariosPage;