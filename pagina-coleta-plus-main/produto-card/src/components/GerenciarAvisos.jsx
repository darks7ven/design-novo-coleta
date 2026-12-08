
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./GerenciarAvisos.css";

const formularioInicial = {
  titulo: "",
  descricao: "",
  comunicado: "",
  cor: "verde"
};

function GerenciarAvisos() {
  const [avisos, setAvisos] = useState([]);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [editandoId, setEditandoId] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    carregarAvisos();
  }, []);

  async function carregarAvisos() {
    const { data, error } = await supabase
      .from("avisos")
      .select("*")
      .order("criado_em", { ascending: false });

    if (error) {
      setMensagem("Erro ao carregar avisos: " + error.message);
      return;
    }

    setAvisos(data || []);
  }

  function alterarCampo(evento) {
    const { name, value } = evento.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  }

  async function salvarAviso(evento) {
    evento.preventDefault();
    setSalvando(true);
    setMensagem("");

    let resultado;

    if (editandoId !== null) {
      resultado = await supabase
        .from("avisos")
        .update(formulario)
        .eq("id", editandoId)
        .select("id")
        .single();
    } else {
      resultado = await supabase
        .from("avisos")
        .insert(formulario)
        .select("id")
        .single();
    }

    if (resultado.error) {
      setMensagem("Erro: " + resultado.error.message);
    } else {
      setMensagem(
        editandoId !== null
          ? "Aviso atualizado com sucesso!"
          : "Aviso publicado com sucesso!"
      );

      setFormulario(formularioInicial);
      setEditandoId(null);
      await carregarAvisos();
    }

    setSalvando(false);
  }

  function editarAviso(aviso) {
    setEditandoId(aviso.id);

    setFormulario({
      titulo: aviso.titulo,
      descricao: aviso.descricao,
      comunicado: aviso.comunicado,
      cor: aviso.cor
    });

    setMensagem("");

    document
      .getElementById("formulario-aviso")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setFormulario(formularioInicial);
    setMensagem("");
  }

  async function excluirAviso(id) {
    const confirmar = window.confirm(
      "Tem certeza de que deseja excluir este aviso?"
    );

    if (!confirmar) return;

    setSalvando(true);

    const { error } = await supabase
      .from("avisos")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error) {
      setMensagem("Erro ao excluir: " + error.message);
    } else {
      if (editandoId === id) {
        cancelarEdicao();
      }

      setMensagem("Aviso excluído com sucesso!");
      await carregarAvisos();
    }

    setSalvando(false);
  }

  return (
    <section className="gerenciar-avisos">
      <div className="ga-card" id="formulario-aviso">
        <h2>
          {editandoId !== null
            ? "Editar aviso"
            : "Publicar novo aviso"}
        </h2>

        <p className="ga-subtitulo">
          Informe a comunidade sobre mudanças e
          atualizações na coleta.
        </p>

        <form className="ga-form" onSubmit={salvarAviso}>
          <label>Título do aviso</label>
          <input
            name="titulo"
            value={formulario.titulo}
            onChange={alterarCampo}
            placeholder="Ex.: Alteração de rota no Centro"
            required
          />

          <label>Descrição resumida</label>
          <input
            name="descricao"
            value={formulario.descricao}
            onChange={alterarCampo}
            placeholder="Digite um breve resumo..."
            required
          />

          <label>Comunicado completo</label>
          <textarea
            name="comunicado"
            value={formulario.comunicado}
            onChange={alterarCampo}
            placeholder="Digite todas as informações..."
            rows={5}
            required
          />

          <label>Tipo de aviso</label>
          <select
            name="cor"
            value={formulario.cor}
            onChange={alterarCampo}
          >
            <option value="verde">Normal</option>
            <option value="laranja">Atenção</option>
          </select>

          <div className="ga-acoes">
            <button
              className="ga-publicar"
              type="submit"
              disabled={salvando}
            >
              {salvando
                ? "Salvando..."
                : editandoId !== null
                ? "Salvar alterações"
                : "Publicar aviso"}
            </button>

            {editandoId !== null && (
              <button
                className="ga-cancelar"
                type="button"
                onClick={cancelarEdicao}
                disabled={salvando}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        {mensagem && (
          <p className="ga-mensagem" role="status">
            {mensagem}
          </p>
        )}
      </div>

      <div className="ga-card">
        <h2>Avisos publicados</h2>

        {avisos.length === 0 && (
          <p className="ga-subtitulo">
            Nenhum aviso encontrado.
          </p>
        )}

        {avisos.map((aviso) => (
          <article
            key={aviso.id}
            className={`ga-aviso ga-${aviso.cor}`}
          >
            <div className="ga-informacoes">
              <small>
                {new Date(aviso.criado_em).toLocaleString("pt-BR")}
              </small>

              <h3>{aviso.titulo}</h3>
              <p>{aviso.descricao}</p>
            </div>

            <div className="ga-acoes">
              <button
                className="ga-editar"
                onClick={() => editarAviso(aviso)}
                disabled={salvando}
              >
                Editar
              </button>

              <button
                className="ga-excluir"
                onClick={() => excluirAviso(aviso.id)}
                disabled={salvando}
              >
                Excluir
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default GerenciarAvisos;
