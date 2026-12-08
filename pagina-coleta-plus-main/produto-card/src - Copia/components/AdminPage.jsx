import GerenciarAvisos from "./GerenciarAvisos";
import GerenciarHorarios from "./GerenciarHorarios";
import { lazy, Suspense, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./AdminPage.css";

const GerenciarAvisosMapa = lazy(() => import("./GerenciarAvisosMapa"));


const statusDisponiveis = [
  "Pendente",
  "Em andamento",
  "Resolvido"
];

function AdminPage() {
  const [filtro, setFiltro] = useState("Todos");
  const [aba, setAba] = useState("ocorrencias");
  const [ocorrencias, setOcorrencias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [usuario, setUsuario] = useState(null);
  const [autorizado, setAutorizado] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [salvandoId, setSalvandoId] = useState(null);

  useEffect(() => {
    let ativo = true;

    async function verificarAcesso() {
      setCarregando(true);

      const { data: dadosUsuario, error: erroUsuario } =
        await supabase.auth.getUser();

      const usuarioAtual = dadosUsuario?.user;

      if (erroUsuario || !usuarioAtual) {
        if (ativo) {
          setUsuario(null);
          setAutorizado(false);
          setOcorrencias([]);
          setCarregando(false);
        }
        return;
      }

      const { data: administrador, error: erroAdmin } =
        await supabase
          .from("administradores")
          .select("usuario_id")
          .eq("usuario_id", usuarioAtual.id)
          .maybeSingle();

      if (!ativo) return;

      const temAcesso = !erroAdmin && !!administrador;

      setUsuario(usuarioAtual);
      setAutorizado(temAcesso);

      if (temAcesso) {
        await carregarOcorrencias();
      } else {
        setOcorrencias([]);
      }

      if (ativo) setCarregando(false);
    }

    verificarAcesso();

    const { data: assinatura } =
      supabase.auth.onAuthStateChange(() => {
        verificarAcesso();
      });

    return () => {
      ativo = false;
      assinatura.subscription.unsubscribe();
    };
  }, []);

  async function carregarOcorrencias() {
    const { data, error } = await supabase
      .from("ocorrencias")
      .select("*")
      .order("criado_em", { ascending: false });

    if (error) {
      setMensagem("Erro ao carregar ocorrências: " + error.message);
      return;
    }

    setOcorrencias(data || []);
  }

  async function entrar(evento) {
    evento.preventDefault();
    setMensagem("");
    setCarregando(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha
    });

    if (error) {
      setMensagem("Não foi possível entrar: " + error.message);
      setCarregando(false);
    }

    setSenha("");
  }

  async function sair() {
    await supabase.auth.signOut();
    setUsuario(null);
    setAutorizado(false);
    setOcorrencias([]);
  }

  async function atualizarStatus(id, novoStatus) {
    setSalvandoId(id);
    setMensagem("");

    const { data, error } = await supabase
      .from("ocorrencias")
      .update({ status: novoStatus })
      .eq("id", id)
      .select("id, status")
      .single();

    if (error) {
      setMensagem("Erro ao atualizar: " + error.message);
    } else {
      setOcorrencias((anteriores) =>
        anteriores.map((ocorrencia) =>
          ocorrencia.id === id
            ? { ...ocorrencia, status: data.status }
            : ocorrencia
        )
      );
      setMensagem("Status atualizado com sucesso!");
    }

    setSalvandoId(null);
  }

  const total = ocorrencias.length;
  const pendentes = ocorrencias.filter(
    (item) => item.status === "Pendente"
  ).length;
  const andamento = ocorrencias.filter(
    (item) => item.status === "Em andamento"
  ).length;
  const resolvidas = ocorrencias.filter(
    (item) => item.status === "Resolvido"
  ).length;

  const ocorrenciasFiltradas = ocorrencias.filter(
    (item) => filtro === "Todos" || item.status === filtro
  );

  if (carregando) {
    return (
      <main className="admin-page">
        <p>Verificando acesso administrativo...</p>
      </main>
    );
  }

  if (!usuario) {
    return (
      <main className="admin-page">
        <div className="admin-header">
          <h1>Acesso Administrativo</h1>
          <p>Entre com sua conta para gerenciar as ocorrências.</p>
        </div>

        <form className="admin-login" onSubmit={entrar}>
          <label htmlFor="admin-email">E-mail</label>
          <input
            id="admin-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="admin-senha">Senha</label>
          <input
            id="admin-senha"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
          />

          <button type="submit">Entrar</button>
          {mensagem && <p role="alert">{mensagem}</p>}
        </form>
      </main>
    );
  }

  if (!autorizado) {
    return (
      <main className="admin-page">
        <h1>Acesso não autorizado</h1>
        <p>Sua conta não possui permissão administrativa.</p>
        <button onClick={sair}>Sair da conta</button>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="admin-header">
        <h1>Painel Administrativo</h1>
        <p>
          Gerencie as ocorrências registradas
          pela comunidade de Esteio.
        </p>
        <button onClick={sair}>Sair da conta</button>
      </div>

<div className="admin-abas">
  <button
    className={aba === "ocorrencias" ? "ativa" : ""}
    onClick={() => setAba("ocorrencias")}
  >
    Ocorrências
  </button>

  <button
    className={aba === "avisos" ? "ativa" : ""}
    onClick={() => setAba("avisos")}
  >
    Gerenciar avisos
  </button>

  <button
    className={aba === "mapa" ? "ativa" : ""}
    onClick={() => setAba("mapa")}
  >
    Avisos no mapa
  </button>

  <button
    className={aba === "horarios" ? "ativa" : ""}
    onClick={() => setAba("horarios")}
  >
    Gerenciar horários
  </button>
</div>
{aba === "avisos" && <GerenciarAvisos />}
{aba === "mapa" && (
  <Suspense fallback={<p>Carregando gerenciamento do mapa...</p>}>
    <GerenciarAvisosMapa />
  </Suspense>
)}
{aba === "horarios" && <GerenciarHorarios />}

{aba === "ocorrencias" && (
 <>
      <div className="admin-cards">
        <div className="admin-card">
          <span>Total de ocorrências</span>
          <h2>{total}</h2>
        </div>

        <div className="admin-card">
          <span>Pendentes</span>
          <h2>{pendentes}</h2>
        </div>

        <div className="admin-card">
          <span>Em andamento</span>
          <h2>{andamento}</h2>
        </div>

        <div className="admin-card">
          <span>Resolvidas</span>
          <h2>{resolvidas}</h2>
        </div>
      </div>

      <section className="admin-tabela">
        <div className="admin-tabela-topo">
          <h2>Ocorrências recebidas</h2>

          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          >
            <option>Todos</option>
            {statusDisponiveis.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>

        {mensagem && <p role="status">{mensagem}</p>}

        {ocorrenciasFiltradas.length === 0 ? (
          <div className="admin-vazio">
            <p>Nenhuma ocorrência encontrada.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="admin-lista">
              <thead>
                <tr>
                  <th>Bairro</th>
                  <th>Endereço</th>
                  <th>Tipo</th>
                  <th>Descrição</th>
                  <th>Data da coleta</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {ocorrenciasFiltradas.map((item) => (
                  <tr key={item.id}>
                    <td>{item.bairro}</td>
                    <td>{item.endereco}</td>
                    <td>{item.tipo}</td>
                    <td>{item.descricao}</td>
                    <td>{item.data_coleta || "—"}</td>
                    <td>
                      <select
                        value={item.status}
                        disabled={salvandoId === item.id}
                        onChange={(e) =>
                          atualizarStatus(item.id, e.target.value)
                        }
                      >
                        {statusDisponiveis.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      </>
)}
    </main>
  );
}

export default AdminPage;
