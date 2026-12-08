import { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polygon,
  GeoJSON,
  useMap,
  useMapEvents
} from "react-leaflet";

import L from "leaflet";
import { supabase } from "../lib/supabaseClient";
import "leaflet/dist/leaflet.css";
import "./MapaColeta.css";

import esteio from "./esteio.json";
import bairrosEsteio from "./bairrosEsteio.json";

// LIMITES TERRITORIAIS DE ESTEIO

const coordenadas =
  esteio.features[0].geometry.coordinates[0];

const limiteEsteio = coordenadas.map(
  ([lng, lat]) => [lat, lng]
);

const limites = L.latLngBounds(limiteEsteio);

const mundo = [
  [-85, -180],
  [-85, 180],
  [85, 180],
  [85, -180]
];

function dentroDoPoligono(lat, lng, pontos) {
  let dentro = false;

  for (let i = 0, j = pontos.length - 1; i < pontos.length; j = i++) {
    const [xi, yi] = pontos[i];
    const [xj, yj] = pontos[j];
    const cruzamento =
      (yi > lat) !== (yj > lat) &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;

    if (cruzamento) dentro = !dentro;
  }

  return dentro;
}

function dentroDeEsteio(lat, lng) {
  return dentroDoPoligono(lat, lng, coordenadas);
}

function identificarBairro(lat, lng) {
  for (const bairro of bairrosEsteio.features) {
    const geometria = bairro.geometry;
    if (!geometria) continue;

    const poligonos =
      geometria.type === "Polygon"
        ? [geometria.coordinates]
        : geometria.type === "MultiPolygon"
          ? geometria.coordinates
          : [];

    for (const poligono of poligonos) {
      const dentro = dentroDoPoligono(lat, lng, poligono[0]);
      const dentroDeBuraco = poligono
        .slice(1)
        .some((anel) => dentroDoPoligono(lat, lng, anel));

      if (dentro && !dentroDeBuraco) {
        return bairro.properties.nm_bairro;
      }
    }
  }

  return "Bairro não identificado";
}

// CORES DOS BAIRROS

const paletaBairros = [
  "#22c55e",
  "#3b82f6",
  "#f59e0b",
  "#a855f7",
  "#ec4899",
  "#14b8a6",
  "#ef4444",
  "#6366f1",
  "#84cc16",
  "#f97316",
  "#06b6d4",
  "#8b5cf6",
  "#eab308",
  "#64748b",
  "#d946ef",
  "#0d9488"
];

const coresBairros = {};

bairrosEsteio.features.forEach((bairro, index) => {
  const nome = bairro.properties.nm_bairro;

  coresBairros[nome] =
    paletaBairros[index % paletaBairros.length];
});

// CONFIGURAÇÃO AUTOMÁTICA DO MAPA

function ConfigurarMapa() {
  const map = useMap();

  useEffect(() => {
    map.fitBounds(limites, {
      padding: [20, 20]
    });

    map.setMaxBounds(limites.pad(0.15));

    map.setMinZoom(
      map.getBoundsZoom(limites)
    );
  }, [map]);

  return null;
}

// TIPOS DE OCORRÊNCIA

const tipos = {
  atraso: {
    nome: "Coleta atrasada",
    cor: "#f59e0b",
    simbolo: "!"
  },

  interrompida: {
    nome: "Coleta interrompida",
    cor: "#dc2626",
    simbolo: "×"
  },

  alteracao: {
    nome: "Alteração de horário",
    cor: "#2563eb",
    simbolo: "↻"
  },

  normal: {
    nome: "Coleta normalizada",
    cor: "#16a34a",
    simbolo: "✓"
  }
};

const formularioInicial = {
  titulo: "",
  descricao: "",
  tipo: "atraso"
};

// MARCADORES PERSONALIZADOS

function criarIcone(tipo) {
  const info = tipos[tipo] || tipos.atraso;

  return L.divIcon({
    className: "marcador-coleta",

    html: `
      <div style="background:${info.cor}">
        ${info.simbolo}
      </div>
    `,

    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20]
  });
}

function CliqueMapa({ ativo, selecionarLocal }) {
  useMapEvents({
    click(evento) {
      if (ativo) selecionarLocal(evento.latlng);
    }
  });

  return null;
}

// COMPONENTE PRINCIPAL

export default function MapaColeta({ administrativo = false, onNavigate }) {
  const [avisos, setAvisos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [filtro, setFiltro] = useState("todos");
  const [mensagem, setMensagem] = useState("");
  const [mostrarBairros, setMostrarBairros] =
    useState(true);
  const [bairroSelecionado, setBairroSelecionado] =
    useState("todos");
  const [selecionandoLocal, setSelecionandoLocal] = useState(false);
  const [local, setLocal] = useState(null);
  const [avisoEditando, setAvisoEditando] = useState(null);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function carregarAvisos() {
      const { data, error } = await supabase
        .from("avisos_mapa")
        .select("*")
        .order("criado_em", { ascending: false });

      if (!ativo) return;

      if (error) {
        console.error("Erro ao carregar avisos do mapa:", error);
        setMensagem(
          "Não foi possível carregar os avisos do mapa. Verifique a migração e as permissões do banco de dados."
        );
      } else {
        setAvisos(data || []);
        setMensagem("");
      }

      setCarregando(false);
    }

    carregarAvisos();

    const canal = supabase
      .channel("avisos-mapa-alteracoes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "avisos_mapa"
        },
        carregarAvisos
      )
      .subscribe((status, error) => {
        if (error) {
          console.error("Erro na atualização em tempo real do mapa:", error);
        }

        if (status === "CHANNEL_ERROR") {
          console.error("Canal de atualizações do mapa indisponível.");
        }
      });

    return () => {
      ativo = false;
      supabase.removeChannel(canal);
    };
  }, []);

  function selecionarLocal(coordenadas) {
    if (!dentroDeEsteio(coordenadas.lat, coordenadas.lng)) {
      setMensagem("Selecione um local dentro do município de Esteio.");
      return;
    }

    setLocal(coordenadas);
    setSelecionandoLocal(false);
    setMensagem("");
  }

  function iniciarNovoAviso() {
    setAvisoEditando(null);
    setFormulario(formularioInicial);
    setLocal(null);
    setMensagem("");
    setSelecionandoLocal(true);
  }

  function editarAviso(aviso) {
    setAvisoEditando(aviso);
    setFormulario({
      titulo: aviso.titulo,
      descricao: aviso.descricao,
      tipo: aviso.tipo
    });
    setLocal({
      lat: aviso.latitude,
      lng: aviso.longitude
    });
    setMensagem("");
  }

  function cancelarEdicao() {
    setAvisoEditando(null);
    setFormulario(formularioInicial);
    setLocal(null);
    setSelecionandoLocal(false);
  }

  function alterarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
  }

  async function salvarAviso(evento) {
    evento.preventDefault();
    if (!local || !formulario.titulo.trim() || !formulario.descricao.trim()) {
      return;
    }

    setSalvando(true);
    setMensagem("");

    const dadosAviso = {
      titulo: formulario.titulo.trim(),
      descricao: formulario.descricao.trim(),
      tipo: formulario.tipo,
      latitude: local.lat,
      longitude: local.lng,
      bairro: identificarBairro(local.lat, local.lng)
    };

    const resultado = avisoEditando
      ? await supabase
          .from("avisos_mapa")
          .update(dadosAviso)
          .eq("id", avisoEditando.id)
          .select("id")
          .single()
      : await supabase
          .from("avisos_mapa")
          .insert(dadosAviso)
          .select("id")
          .single();

    if (resultado.error) {
      console.error("Erro ao salvar aviso do mapa:", resultado.error);
      setMensagem(`Não foi possível salvar o aviso: ${resultado.error.message}`);
    } else {
      setMensagem(
        avisoEditando
          ? "Aviso do mapa atualizado."
          : "Aviso do mapa publicado."
      );
      cancelarEdicao();
      const { data, error } = await supabase
        .from("avisos_mapa")
        .select("*")
        .order("criado_em", { ascending: false });

      if (error) {
        console.error("Erro ao atualizar avisos do mapa:", error);
        setMensagem(
          "O aviso foi salvo, mas não foi possível atualizar a lista do mapa."
        );
      } else {
        setAvisos(data || []);
      }
    }

    setSalvando(false);
  }

  async function removerAviso(id) {
    if (!window.confirm("Deseja excluir este aviso do mapa?")) return;

    const { error } = await supabase
      .from("avisos_mapa")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error) {
      console.error("Erro ao excluir aviso do mapa:", error);
      setMensagem(`Não foi possível excluir o aviso: ${error.message}`);
      return;
    }

    setAvisos((atuais) => atuais.filter((aviso) => aviso.id !== id));
    setMensagem("Aviso do mapa excluído.");
  }

  // FILTRAR AVISOS

  const avisosEsteio = avisos.filter(
    (aviso) =>
      Number.isFinite(aviso.latitude) &&
      Number.isFinite(aviso.longitude) &&
      dentroDeEsteio(aviso.latitude, aviso.longitude)
  );

  const avisosFiltrados = avisosEsteio.filter(
    (aviso) => {
      const bairro =
        aviso.bairro ||
        identificarBairro(
          aviso.latitude,
          aviso.longitude
        );

      return (
        (filtro === "todos" || aviso.tipo === filtro) &&
        (
          bairroSelecionado === "todos" ||
          bairro === bairroSelecionado
        )
      );
    }
  );

  // ESTILO ORIGINAL DOS BAIRROS

  function estiloBairro(feature) {
    const nome = feature.properties.nm_bairro;

    return {
      color: coresBairros[nome] || "#64748b",
      weight: 2,
      opacity: 0.9,
      fillColor: coresBairros[nome] || "#64748b",

      fillOpacity:
        bairroSelecionado === "todos" ||
        bairroSelecionado === nome
          ? 0.23
          : 0.05
    };
  }

  // INTERAÇÃO COM OS BAIRROS

  function configurarBairro(feature, layer) {
    const nome = feature.properties.nm_bairro;

    const quantidade = avisosEsteio.filter(
      (aviso) =>
        (
          aviso.bairro ||
          identificarBairro(
            aviso.latitude,
            aviso.longitude
          )
        ) === nome
    ).length;

    const tooltip = document.createElement("strong");
    tooltip.textContent = nome;

    layer.bindTooltip(tooltip, {
      sticky: true,
      direction: "top"
    });

    const conteudo = document.createElement("div");

    const tituloBairro = document.createElement("h3");
    tituloBairro.textContent = nome;

    const total = document.createElement("p");

    total.textContent =
      `Ocorrências registradas: ${quantidade}`;

    conteudo.append(tituloBairro, total);

    layer.bindPopup(conteudo);

    // CONTORNO PRETO EXCLUSIVAMENTE EXTERNO

    let contorno = null;
    let mascara = null;
    let recorte = null;
    let observer = null;

    const ns = "http://www.w3.org/2000/svg";

    function restaurar() {
      observer?.disconnect();

      observer = null;

      contorno?.remove();
      mascara?.remove();

      contorno = null;
      mascara = null;
      recorte = null;

      layer.setStyle(estiloBairro(feature));
    }

    function destacar() {
      const elemento = layer.getElement();

      if (!elemento || !elemento.ownerSVGElement) {
        return;
      }

      elemento.style.outline = "none";

      layer.setStyle(estiloBairro(feature));

      layer.bringToFront();

      if (!contorno) {
        const id = `bairro-mask-${L.stamp(layer)}`;

        mascara = document.createElementNS(
          ns,
          "mask"
        );

        mascara.setAttribute("id", id);

        mascara.setAttribute(
          "maskUnits",
          "userSpaceOnUse"
        );

        mascara.setAttribute(
          "maskContentUnits",
          "userSpaceOnUse"
        );

        mascara.setAttribute(
          "style",
          "mask-type: luminance"
        );

        const fundo = document.createElementNS(
          ns,
          "rect"
        );

        fundo.setAttribute("fill", "white");

        mascara.appendChild(fundo);

        recorte = document.createElementNS(
          ns,
          "path"
        );

        recorte.setAttribute("fill", "black");

        recorte.setAttribute(
          "fill-rule",
          "evenodd"
        );

        recorte.setAttribute("stroke", "black");

        recorte.setAttribute(
          "stroke-width",
          "2"
        );

        recorte.setAttribute(
          "stroke-linejoin",
          "round"
        );

        mascara.appendChild(recorte);

        elemento.ownerSVGElement.appendChild(
          mascara
        );

        contorno = document.createElementNS(
          ns,
          "path"
        );

        contorno.setAttribute("fill", "none");

        contorno.setAttribute(
          "stroke",
          "#111111"
        );

        contorno.setAttribute(
          "stroke-width",
          "8"
        );

        contorno.setAttribute(
          "stroke-linejoin",
          "round"
        );

        contorno.setAttribute(
          "pointer-events",
          "none"
        );

        contorno.setAttribute(
          "mask",
          `url(#${id})`
        );

        contorno.setAttribute(
          "aria-hidden",
          "true"
        );

        elemento.parentNode.insertBefore(
          contorno,
          elemento
        );

        function sincronizar() {
          const d =
            elemento.getAttribute("d") || "";

          contorno.setAttribute("d", d);

          recorte.setAttribute("d", d);

          const caixa = elemento.getBBox();

          for (const alvo of [mascara, fundo]) {
            alvo.setAttribute(
              "x",
              caixa.x - 12
            );

            alvo.setAttribute(
              "y",
              caixa.y - 12
            );

            alvo.setAttribute(
              "width",
              caixa.width + 24
            );

            alvo.setAttribute(
              "height",
              caixa.height + 24
            );
          }
        }

        sincronizar();

        observer = new MutationObserver(
          sincronizar
        );

        observer.observe(elemento, {
          attributes: true,
          attributeFilter: ["d"]
        });
      } else {
        elemento.parentNode.insertBefore(
          contorno,
          elemento
        );
      }
    }

    layer.on({
      mouseover: destacar,

      mouseout() {
        if (!layer.isPopupOpen()) {
          restaurar();
        }
      },

      popupopen: destacar,

      popupclose: restaurar,

      add() {
        const elemento = layer.getElement();

        if (elemento) {
          elemento.style.outline = "none";
        }
      },

      remove: restaurar
    });
  }

  return (
    <section className="mapa-coleta" id="mapa">

      {/* CABEÇALHO */}

      <div className="mapa-cabecalho">

        <div>
          <span className="mapa-etiqueta">
            MONITORAMENTO URBANO
          </span>

          <h2>Mapa de Coletas de Esteio</h2>

          <p>
            Acompanhe avisos e ocorrências da coleta urbana.
          </p>
        </div>

        {!administrativo && onNavigate && (
  <button
    type="button"
    className="mapa-botao"
    onClick={() => onNavigate("admin")}
  >
    + Adicionar aviso
  </button>
)}

{administrativo && (
          <button
            type="button"
            className="mapa-botao"
            onClick={iniciarNovoAviso}
            disabled={selecionandoLocal || salvando}
          >
            + Adicionar aviso no mapa
          </button>
        )}
      </div>

      {/* ESTATÍSTICAS */}

      <div className="mapa-estatisticas">

        <div>
          <strong>{avisosEsteio.length}</strong>
          <span>Avisos no mapa</span>
        </div>

        <div>
          <strong style={{ color: "#f59e0b" }}>
            {avisosEsteio.filter(
              a => a.tipo === "atraso"
            ).length}
          </strong>

          <span>Atrasos</span>
        </div>

        <div>
          <strong style={{ color: "#dc2626" }}>
            {avisosEsteio.filter(
              a => a.tipo === "interrompida"
            ).length}
          </strong>

          <span>Interrupções</span>
        </div>

        <div>
          <strong style={{ color: "#16a34a" }}>
            {avisosEsteio.filter(
              a => a.tipo === "normal"
            ).length}
          </strong>

          <span>Normalizadas</span>
        </div>

      </div>

      {/* FILTROS */}

      <div
        className="mapa-filtros"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "12px"
        }}
      >

        <label>Filtrar ocorrências:</label>

        <select
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        >
          <option value="todos">
            Todos os avisos
          </option>

          {Object.entries(tipos).map(([chave, info]) => (
            <option key={chave} value={chave}>
              {info.nome}
            </option>
          ))}
        </select>

        <label>Bairro:</label>

        <select
          value={bairroSelecionado}
          onChange={(e) =>
            setBairroSelecionado(e.target.value)
          }
        >
          <option value="todos">
            Todos os bairros
          </option>

          {Object.keys(coresBairros)
            .sort((a, b) => a.localeCompare(b, "pt-BR"))
            .map((bairro) => (
              <option key={bairro} value={bairro}>
                {bairro}
              </option>
            ))}
        </select>

        <button
          className="mapa-botao"
          onClick={() =>
            setMostrarBairros(!mostrarBairros)
          }
        >
          {mostrarBairros
            ? "Ocultar bairros"
            : "Mostrar bairros"}
        </button>

      </div>

      {/* MENSAGENS */}

      {carregando && (
        <p className="mapa-instrucao" role="status">
          Carregando avisos do mapa...
        </p>
      )}

      {mensagem && (
        <div className="mapa-instrucao" role="status">
          {mensagem}
        </div>
      )}

      {selecionandoLocal && (
        <div className="mapa-instrucao" role="status">
          Clique em uma localização dentro de Esteio para adicionar o aviso.
          <button
            type="button"
            className="mapa-cancelar-selecao"
            onClick={() => setSelecionandoLocal(false)}
          >
            Cancelar
          </button>
        </div>
      )}

      {/* MAPA INTERATIVO */}

      <MapContainer
        center={[-29.8516, -51.1799]}
        zoom={13}
        maxZoom={19}
        maxBounds={limites.pad(0.15)}
        maxBoundsViscosity={1}
        className={`mapa-interativo ${selecionandoLocal ? "mapa-selecionando" : ""}`}
      >

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <ConfigurarMapa />

        {/* DIVISÃO DOS BAIRROS */}

        {mostrarBairros && (
          <GeoJSON
            key={`${selecionandoLocal}-${bairroSelecionado}-${JSON.stringify(avisosEsteio)}`}
            data={bairrosEsteio}
            style={estiloBairro}
            interactive={!selecionandoLocal}
            onEachFeature={configurarBairro}
          />
        )}

        {/* OCULTAR CIDADES VIZINHAS */}

        <Polygon
          positions={[mundo, limiteEsteio]}
          pathOptions={{
            stroke: false,
            fillColor: "#e5e7eb",
            fillOpacity: 1,
            fillRule: "evenodd"
          }}
          interactive={false}
        />

        {/* CONTORNO MUNICIPAL */}

        <GeoJSON
          data={esteio}
          style={{
            color: "#15803d",
            weight: 3,
            opacity: 1,
            fillOpacity: 0
          }}
          interactive={false}
        />

        <CliqueMapa
          ativo={administrativo && selecionandoLocal}
          selecionarLocal={selecionarLocal}
        />

        {/* MARCADORES DE OCORRÊNCIAS */}

        {avisosFiltrados.map((aviso) => (

          <Marker
            key={aviso.id}
            position={[
              aviso.latitude,
              aviso.longitude
            ]}
            icon={criarIcone(aviso.tipo)}
          >

            <Popup>

              <div className="mapa-popup">

                <span
                  style={{
                    color: (tipos[aviso.tipo] || tipos.atraso).cor,
                    fontWeight: "bold"
                  }}
                >
                  {(tipos[aviso.tipo] || tipos.atraso).nome}
                </span>

                <h3>{aviso.titulo}</h3>

                <p>
                  <strong>Bairro: </strong>{aviso.bairro}
                </p>

                <p>{aviso.descricao}</p>

                <small>
                  {new Date(aviso.criado_em).toLocaleString("pt-BR")}
                </small>

                {administrativo && (
                  <div className="mapa-acoes-aviso">
                    <button
                      type="button"
                      className="mapa-editar"
                      onClick={() => editarAviso(aviso)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="mapa-excluir"
                      onClick={() => removerAviso(aviso.id)}
                    >
                      Excluir aviso
                    </button>
                  </div>
                )}

              </div>

            </Popup>

          </Marker>

        ))}

      </MapContainer>

      {administrativo && local && (
        <div className="mapa-modal-fundo">
          <form
            className="mapa-formulario"
            onSubmit={salvarAviso}
            role="dialog"
            aria-modal="true"
            aria-labelledby="aviso-mapa-titulo"
          >
            <div className="mapa-formulario-topo">
              <h2 id="aviso-mapa-titulo">
                {avisoEditando ? "Editar aviso do mapa" : "Novo aviso no mapa"}
              </h2>
              <button
                type="button"
                className="mapa-fechar"
                aria-label="Fechar formulário"
                onClick={cancelarEdicao}
                disabled={salvando}
              >
                ×
              </button>
            </div>

            <p className="mapa-localizacao">
              📍 {identificarBairro(local.lat, local.lng)} — Esteio, RS
            </p>

            <label htmlFor="aviso-mapa-titulo-input">Título</label>
            <input
              id="aviso-mapa-titulo-input"
              name="titulo"
              value={formulario.titulo}
              onChange={alterarCampo}
              maxLength={100}
              required
            />

            <label htmlFor="aviso-mapa-tipo">Tipo</label>
            <select
              id="aviso-mapa-tipo"
              name="tipo"
              value={formulario.tipo}
              onChange={alterarCampo}
            >
              {Object.entries(tipos).map(([chave, tipo]) => (
                <option key={chave} value={chave}>
                  {tipo.nome}
                </option>
              ))}
            </select>

            <label htmlFor="aviso-mapa-descricao">Descrição</label>
            <textarea
              id="aviso-mapa-descricao"
              name="descricao"
              value={formulario.descricao}
              onChange={alterarCampo}
              rows={4}
              maxLength={500}
              required
            />

            <button
              className="mapa-botao"
              type="submit"
              disabled={salvando}
            >
              {salvando ? "Salvando..." : "Salvar aviso"}
            </button>
          </form>
        </div>
      )}

      {/* LEGENDA DE OCORRÊNCIAS */}

      <div className="mapa-legenda">

        {Object.entries(tipos).map(([chave, info]) => (

          <span key={chave}>
            <i style={{ background: info.cor }} />
            {info.nome}
          </span>

        ))}

        <span>
          <i style={{ background: "#15803d" }} />
          Limite municipal de Esteio
        </span>

      </div>

    </section>
  );
}