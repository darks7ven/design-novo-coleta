import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./Chatbot.css";

const MENSAGEM_INICIAL = {
  tipo: "bot",
  texto: "Olá! Sou o ColetaBot ♻️ Como posso ajudar você?"
};

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function distanciaDeEdicao(a, b) {
  const linha = Array.from({ length: b.length + 1 }, (_, indice) => indice);

  for (let indiceA = 1; indiceA <= a.length; indiceA += 1) {
    let diagonalAnterior = linha[0];
    linha[0] = indiceA;

    for (let indiceB = 1; indiceB <= b.length; indiceB += 1) {
      const valorAcima = linha[indiceB];
      linha[indiceB] = Math.min(
        linha[indiceB] + 1,
        linha[indiceB - 1] + 1,
        diagonalAnterior + (a[indiceA - 1] === b[indiceB - 1] ? 0 : 1)
      );
      diagonalAnterior = valorAcima;
    }
  }

  return linha[b.length];
}

function perguntaSobreSignificadoDaReciclagem(texto) {
  const tokens = texto.replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/);
  const mencionaReciclagem = tokens.some((token) =>
    ["reciclagem", "reciclar", "reciclavel"].some(
      (termo) => distanciaDeEdicao(token, termo) <= 2
    )
  );
  const perguntaConceito =
    /\b(o que|oq|oque)\b/.test(texto) ||
    texto.includes("quer dizer") ||
    texto.includes("como funciona") ||
    tokens.some(
      (token) =>
        /^(signific|defin|explic)/.test(token) ||
        ["significa", "significado", "definicao", "definir", "explique"].some(
          (termo) => distanciaDeEdicao(token, termo) <= 2
        )
    );

  return mencionaReciclagem && perguntaConceito;
}

function Chatbot() {
  const [aberto, setAberto] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [mensagens, setMensagens] = useState([MENSAGEM_INICIAL]);
  const mensagensRef = useRef(null);

  useEffect(() => {
    if (mensagensRef.current) {
      mensagensRef.current.scrollTop = mensagensRef.current.scrollHeight;
    }
  }, [mensagens, carregando]);

  async function gerarResposta(pergunta) {
    const texto = normalizar(pergunta);
    const dias = [
      "domingo",
      "segunda-feira",
      "terca-feira",
      "quarta-feira",
      "quinta-feira",
      "sexta-feira",
      "sabado"
    ];

    const agora = new Date();
    const diaAtual = normalizar(
      agora.toLocaleDateString("pt-BR", {
        weekday: "long",
        timeZone: "America/Sao_Paulo"
      })
    );
    const dataAtual = agora.toLocaleDateString("pt-BR", {
      timeZone: "America/Sao_Paulo"
    });
    const indiceHoje = dias.indexOf(diaAtual);
    const diaAmanha = dias[(indiceHoje + 1) % 7];

    if (
      texto.includes("atraso") ||
      texto.includes("nao passou") ||
      texto.includes("nao coletou")
    ) {
      return "Se o caminhão não passou no horário previsto, registre uma ocorrência no Coleta+.";
    }

    if (
      texto.includes("que dia e hoje") ||
      texto.includes("qual a data") ||
      texto.includes("data de hoje")
    ) {
      return `Hoje é ${diaAtual}, ${dataAtual}.`;
    }

    if (/^(oi|ola|bom dia|boa tarde|boa noite)[!?. ]*$/.test(texto)) {
      return "Olá! 😊 Posso informar os horários atualizados da coleta. Qual bairro ou dia você deseja consultar?";
    }

    if (texto.includes("obrigad")) return "Por nada! ♻️";
    if (texto.includes("tchau")) return "Até mais! 💚";

    if (
      texto.includes("prefeitura") &&
      /(contato|telefone|whatsapp|falar|ligar|atendimento)/.test(texto)
    ) {
      return "Para falar com a **Prefeitura Municipal de Esteio**, ligue para o telefone geral **(51) 2700-4350** (apenas chamadas de rede fixa) ou envie mensagem pelo WhatsApp oficial **(51) 2700-4395**, com atendimento de segunda a sexta-feira, das 12h30 às 18h.";
    }

    if (perguntaSobreSignificadoDaReciclagem(texto)) {
      return "**Reciclagem** é o processo de transformar materiais descartados em novos produtos ou matérias-primas por meio da alteração de suas propriedades físicas, físico-químicas ou biológicas";
    }

    const { data, error } = await supabase
      .from("horarios")
      .select("bairro, dia, horario");

    if (error) {
      console.error("Erro no Supabase:", error);
      return "Não consegui consultar os horários no banco de dados. Tente novamente mais tarde.";
    }

    const registros = data || [];
    const bairros = [
      ...new Set(registros.map((item) => item.bairro))
    ].sort((a, b) => b.length - a.length);

    const bairroEncontrado = bairros.find((bairro) =>
      texto.includes(normalizar(bairro))
    );

    let diaEncontrado = dias.find((dia) =>
      texto.includes(dia.split("-")[0])
    );

    if (/\bhoje\b/.test(texto)) diaEncontrado = diaAtual;
    if (/\bamanha\b/.test(texto)) diaEncontrado = diaAmanha;

    const perguntaColeta =
      bairroEncontrado ||
      diaEncontrado ||
      texto.includes("horario") ||
      texto.includes("caminhao") ||
      texto.includes("que horas") ||
      texto.includes("quando passa") ||
      texto.includes("proxima coleta") ||
      texto.includes("bairro");

    if (perguntaColeta) {
      let resultados = registros.filter((item) => {
        const bairroCorreto =
          !bairroEncontrado ||
          normalizar(item.bairro) === normalizar(bairroEncontrado);
        const diaCorreto =
          !diaEncontrado ||
          normalizar(item.dia) === diaEncontrado;

        return bairroCorreto && diaCorreto;
      });

      if (!bairroEncontrado && !diaEncontrado) {
        return "Qual bairro ou dia da semana você deseja consultar?";
      }

      if (resultados.length === 0) {
        return "Não encontrei coleta programada para o bairro ou dia informado no banco de dados.";
      }

      if (texto.includes("proxima") && !diaEncontrado) {
        const horaAtual = agora.toLocaleTimeString("pt-BR", {
          timeZone: "America/Sao_Paulo",
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });

        function distancia(item) {
          let diasAte =
            (dias.indexOf(normalizar(item.dia)) -
              indiceHoje +
              7) %
            7;

          if (diasAte === 0 && item.horario < horaAtual) {
            diasAte = 7;
          }

          return diasAte;
        }

        resultados.sort(
          (a, b) =>
            distancia(a) - distancia(b) ||
            a.horario.localeCompare(b.horario)
        );

        const proximo = resultados[0];
        return `A próxima coleta prevista em ${proximo.bairro} será ${proximo.dia}, às ${proximo.horario.slice(0, 5)}.`;
      }

      resultados.sort(
        (a, b) =>
          dias.indexOf(normalizar(a.dia)) -
            dias.indexOf(normalizar(b.dia)) ||
          a.horario.localeCompare(b.horario)
      );

      const lista = resultados
        .map(
          (item) =>
            `📍 ${item.bairro} — ${item.dia}, às ${item.horario.slice(0, 5)}`
        )
        .join("\n");

      return `Encontrei estes horários previstos de coleta:\n\n${lista}`;
    }

    if (
      texto.includes("reciclagem") ||
      texto.includes("reciclar") ||
      texto.includes("reciclavel") ||
      texto.includes("coleta seletiva")
    ) {
      return "Separe papel, plástico, vidro e metal dos resíduos orgânicos. Isso facilita a reciclagem! ♻️";
    }

    if (
      texto.includes("organico") ||
      texto.includes("restos de comida")
    ) {
      return "Resíduos orgânicos incluem restos de alimentos, cascas de frutas e verduras.";
    }

    if (texto.includes("descarte") || texto.includes("lixo")) {
      return "Separe corretamente os resíduos e nunca descarte lixo em ruas, terrenos ou rios.";
    }

    return "Não entendi sua pergunta. Você pode perguntar sobre horários, bairros, dias de coleta ou reciclagem.";
  }

  async function enviarMensagem() {
    if (!mensagem.trim() || carregando) return;

    const texto = mensagem.trim();
    setMensagens((atuais) => [
      ...atuais,
      { tipo: "usuario", texto }
    ]);
    setMensagem("");
    setCarregando(true);

    try {
      const resposta = await gerarResposta(texto);
      setMensagens((atuais) => [
        ...atuais,
        { tipo: "bot", texto: resposta }
      ]);
    } catch (error) {
      console.error(error);
      setMensagens((atuais) => [
        ...atuais,
        {
          tipo: "bot",
          texto:
            error instanceof Error
              ? error.message
              : "Ocorreu um erro ao consultar as informações."
        }
      ]);
    } finally {
      setCarregando(false);
    }
  }

  function fecharComEscape(event) {
    if (event.key === "Escape") setAberto(false);
  }

  return (
    <div
      className="chatbot-container"
      onKeyDown={fecharComEscape}
    >
      {aberto && (
        <section
          className="chatbot-janela"
          aria-label="Conversa com o ColetaBot"
        >
          <header className="chatbot-header">
            <div>
              <h3>♻️ ColetaBot</h3>
              <span>Assistente virtual</span>
            </div>
            <button
              type="button"
              aria-label="Fechar chat"
              onClick={() => setAberto(false)}
            >
              ×
            </button>
          </header>

          <div
            className="chatbot-mensagens"
            ref={mensagensRef}
            aria-live="polite"
          >
            {mensagens.map((item, index) => (
              <div
                key={`${item.tipo}-${index}`}
                className={`mensagem ${item.tipo}`}
              >
                {item.texto.split(/(\*\*[^*]+\*\*)/g).map((parte, parteIndex) =>
                  parte.startsWith("**") && parte.endsWith("**") ? (
                    <strong key={parteIndex}>
                      {parte.slice(2, -2)}
                    </strong>
                  ) : (
                    parte
                  )
                )}
              </div>
            ))}

            {carregando && (
              <div className="mensagem bot">
                Consultando informações... ♻️
              </div>
            )}
          </div>

          <form
            className="chatbot-input"
            onSubmit={(event) => {
              event.preventDefault();
              enviarMensagem();
            }}
          >
            <input
              type="text"
              aria-label="Mensagem para o ColetaBot"
              placeholder="Digite sua dúvida..."
              value={mensagem}
              onChange={(event) => setMensagem(event.target.value)}
            />
            <button type="submit" disabled={carregando}>
              Enviar
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="chatbot-botao"
        aria-expanded={aberto}
        onClick={() => setAberto((valorAtual) => !valorAtual)}
      >
        ♻️ {aberto ? "Fechar" : "Fale com o ColetaBot"}
      </button>
    </div>
  );
}

export default Chatbot;
