
import { useState, useRef } from "react";
import { supabase } from "../lib/supabaseClient";

const formularioInicial = {
  tipo: "",
  bairro: "",
  endereco: "",
  data: "",
  descricao: ""
};

function OcorrenciaForm() {
  const [formulario, setFormulario] = useState(formularioInicial);
  const [foto, setFoto] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);

  const inputFotoRef = useRef(null);

  function atualizarCampo(evento) {
    const { name, value } = evento.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  }

  async function enviarOcorrencia(evento) {
    evento.preventDefault();

    if (enviando) return;

    setEnviando(true);
    setMensagem("");
    setSucesso(false);

    try {
      const { error } = await supabase
        .from("ocorrencias")
        .insert([
          {
            tipo: formulario.tipo,
            bairro: formulario.bairro,
            endereco: formulario.endereco.trim(),
            data_coleta: formulario.data,
            descricao: formulario.descricao.trim()
          }
        ]);

      if (error) {
        throw error;
      }

      setMensagem("Ocorrência enviada com sucesso!");
      setSucesso(true);

      // Limpa o formulário após o envio
      setFormulario({ ...formularioInicial });
      setFoto(null);

      if (inputFotoRef.current) {
        inputFotoRef.current.value = "";
      }

    } catch (erro) {
      console.error("Erro ao enviar ocorrência:", erro);

      setMensagem(
        "Erro ao enviar ocorrência. Tente novamente."
      );
      setSucesso(false);

    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="form-card">
      <h2>Dados da ocorrência</h2>

      <form onSubmit={enviarOcorrencia}>
        <div className="form-grid">

          {/* TIPO DE OCORRÊNCIA */}
          <div className="campo">
            <label htmlFor="tipo">Tipo de ocorrência</label>

            <select
              id="tipo"
              name="tipo"
              value={formulario.tipo}
              onChange={atualizarCampo}
              required
            >
              <option value="">Selecione uma opção</option>
              <option value="Coleta não realizada">
                Coleta não realizada
              </option>
              <option value="Atraso na coleta">
                Atraso na coleta
              </option>
              <option value="Lixo acumulado">
                Lixo acumulado
              </option>
              <option value="Outro">
                Outro
              </option>
            </select>
          </div>

          {/* BAIRRO */}
          <div className="campo">
            <label htmlFor="bairro">Bairro</label>

            <select
              id="bairro"
              name="bairro"
              value={formulario.bairro}
              onChange={atualizarCampo}
              required
            >
              <option value="">Selecione seu bairro</option>
              <option value="Centro">Centro</option>
              <option value="São José">São José</option>
              <option value="Primavera">Primavera</option>
              <option value="Outro">Outro</option>
            </select>
          </div>

          {/* ENDEREÇO */}
          <div className="campo campo-completo">
            <label htmlFor="endereco">
              Rua e número
            </label>

            <input
              id="endereco"
              type="text"
              name="endereco"
              placeholder="Ex.: Rua das Flores, 120"
              value={formulario.endereco}
              onChange={atualizarCampo}
              maxLength={200}
              required
            />
          </div>

          {/* DATA */}
          <div className="campo">
            <label htmlFor="data">
              Data da coleta não realizada
            </label>

            <input
              id="data"
              type="date"
              name="data"
              value={formulario.data}
              onChange={atualizarCampo}
              required
            />
          </div>

          {/* DESCRIÇÃO */}
          <div className="campo">
            <label htmlFor="descricao">
              Descrição
            </label>

            <textarea
              id="descricao"
              name="descricao"
              placeholder="Conte o que aconteceu..."
              value={formulario.descricao}
              onChange={atualizarCampo}
              maxLength={2000}
              required
            />
          </div>

          {/* FOTO - FUNCIONALIDADE FUTURA */}
          <div className="campo campo-completo">
            <label htmlFor="foto">
              Foto (opcional — em desenvolvimento)
            </label>

            <label className="upload-area" htmlFor="foto">
              + {foto ? foto.name : "Anexar imagem"}
            </label>

            <input
              id="foto"
              ref={inputFotoRef}
              type="file"
              accept="image/*"
              className="input-arquivo"
              disabled
              onChange={(e) =>
                setFoto(e.target.files[0] || null)
              }
            />
          </div>

        </div>

        {/* BOTÃO DE ENVIO */}
        <button
          className="botao-enviar"
          type="submit"
          disabled={enviando}
        >
          {enviando
            ? "Enviando..."
            : "Enviar ocorrência"}
        </button>

        {/* MENSAGEM DE RESULTADO */}
        {mensagem && (
          <p
            role="status"
            style={{
              marginTop: "15px",
              color: sucesso ? "#176B45" : "#C62828",
              fontWeight: "600"
            }}
          >
            {mensagem}
          </p>
        )}

        <p className="aviso-privacidade">
          Os dados informados serão utilizados apenas
          para acompanhamento da ocorrência.
        </p>

      </form>
    </section>
  );
}

export default OcorrenciaForm;
