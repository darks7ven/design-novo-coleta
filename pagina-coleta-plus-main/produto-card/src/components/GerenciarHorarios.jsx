import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./GerenciarHorarios.css";

const diasSemana = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo"
];

function GerenciarHorarios() {
  const [horarios, setHorarios] = useState([]);
  const [bairro, setBairro] = useState("");
  const [dia, setDia] = useState("Segunda-feira");
  const [horario, setHorario] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarHorarios();
  }, []);

  async function carregarHorarios() {
    setCarregando(true);

    const { data, error } = await supabase
      .from("horarios")
      .select("*")
      .order("horario", { ascending: true });

    if (error) {
      setMensagem("Erro ao carregar: " + error.message);
    } else {
      const ordenados = (data || []).sort(
        (a, b) =>
          diasSemana.indexOf(a.dia) -
          diasSemana.indexOf(b.dia)
      );

      setHorarios(ordenados);
    }

    setCarregando(false);
  }

  function limparFormulario() {
    setBairro("");
    setDia("Segunda-feira");
    setHorario("");
    setEditandoId(null);
  }

  async function salvarHorario(evento) {
    evento.preventDefault();
    setMensagem("");

    if (!bairro.trim() || !horario) {
      setMensagem("Preencha todos os campos.");
      return;
    }

    setSalvando(true);

    const dados = {
      bairro: bairro.trim(),
      dia,
      horario
    };

    const editando = editandoId !== null;

    const { error } = editando
      ? await supabase
          .from("horarios")
          .update(dados)
          .eq("id", editandoId)
          .select("id")
          .single()
      : await supabase
          .from("horarios")
          .insert(dados);

    if (error) {
      setMensagem("Erro ao salvar: " + error.message);
    } else {
      setMensagem(
        editando
          ? "Horário atualizado com sucesso!"
          : "Horário cadastrado com sucesso!"
      );

      limparFormulario();
      await carregarHorarios();
    }

    setSalvando(false);
  }

  function editarHorario(item) {
    setEditandoId(item.id);
    setBairro(item.bairro);
    setDia(item.dia);
    setHorario(item.horario.slice(0, 5));
    setMensagem("");

    document
      .getElementById("form-horarios")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  async function excluirHorario(id) {
    const confirmar = window.confirm(
      "Tem certeza de que deseja excluir este horário?"
    );

    if (!confirmar) return;

    setMensagem("");
    setSalvando(true);

    const { error } = await supabase
      .from("horarios")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error) {
      setMensagem("Erro ao excluir: " + error.message);
    } else {
      setMensagem("Horário excluído com sucesso!");

      if (editandoId === id) {
        limparFormulario();
      }

      await carregarHorarios();
    }

    setSalvando(false);
  }

  return (
    <div className="gerenciar-horarios">
      <section className="gh-card">
        <h2>
          {editandoId !== null
            ? "Editar horário de coleta"
            : "Cadastrar horário de coleta"}
        </h2>

        <p className="gh-subtitulo">
          Organize os dias e horários de coleta dos bairros.
        </p>

        <form
          id="form-horarios"
          className="gh-form"
          onSubmit={salvarHorario}
        >
          <label htmlFor="gh-bairro">Bairro</label>

          <input
            id="gh-bairro"
            type="text"
            placeholder="Digite o nome do bairro"
            value={bairro}
            onChange={(e) => setBairro(e.target.value)}
            required
          />

          <div className="gh-grid">
            <div>
              <label htmlFor="gh-dia">
                Dia da semana
              </label>

              <select
                id="gh-dia"
                value={dia}
                onChange={(e) => setDia(e.target.value)}
              >
                {diasSemana.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="gh-horario">
                Horário
              </label>

              <input
                id="gh-horario"
                type="time"
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            className="gh-btn-salvar"
            type="submit"
            disabled={salvando}
          >
            {salvando
              ? "Aguarde..."
              : editandoId !== null
              ? "Salvar alterações"
              : "+ Cadastrar horário"}
          </button>

          {editandoId !== null && (
            <button
              className="gh-btn-cancelar"
              type="button"
              onClick={limparFormulario}
              disabled={salvando}
            >
              Cancelar edição
            </button>
          )}
        </form>

        {mensagem && (
          <p className="gh-mensagem" role="status">
            {mensagem}
          </p>
        )}
      </section>

      <section className="gh-card">
        <h2>Horários cadastrados</h2>

        <p className="gh-subtitulo">
          Total de horários: {horarios.length}
        </p>

        {carregando ? (
          <p>Carregando horários...</p>
        ) : horarios.length === 0 ? (
          <p>Nenhum horário cadastrado.</p>
        ) : (
          <div className="gh-tabela-container">
            <table className="gh-tabela">
              <thead>
                <tr>
                  <th>Bairro</th>
                  <th>Dia da semana</th>
                  <th>Horário</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {horarios.map((item) => (
                  <tr key={item.id}>
                    <td>{item.bairro}</td>
                    <td>{item.dia}</td>
                    <td>{item.horario.slice(0, 5)}</td>

                    <td>
                      <div className="gh-acoes">
                        <button
                          className="gh-btn-editar"
                          disabled={salvando}
                          onClick={() => editarHorario(item)}
                        >
                          Editar
                        </button>

                        <button
                          className="gh-btn-excluir"
                          disabled={salvando}
                          onClick={() => excluirHorario(item.id)}
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default GerenciarHorarios;