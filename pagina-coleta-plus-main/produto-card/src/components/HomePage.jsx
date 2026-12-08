import "./HomePage.css";

function HomePage({ onNavigate }) {
  function navegarPara(event, destino) {
    event.preventDefault();
    onNavigate(destino);
  }

  return (
    <div className="coleta-container">
      <main className="coleta-main">
        <section className="hero-section">
          <div className="hero-banner">
            <div className="hero-card">
              <span className="card-tag">CIDADE LIMPA,</span>
              <h2>começa com informação.</h2>
              <p>Consulte a coleta do seu bairro e acompanhe os serviços.</p>
              <button
                className="btn-primary"
                onClick={() => onNavigate("horarios")}
              >
                Consultar horários <span className="arrow">→</span>
              </button>
            </div>
          </div>
        </section>

        <section className="services-section" id="horarios">
          <h3>O que você precisa?</h3>
          <div className="services-grid">
            <article className="service-card">
              <h4>Horários de coleta</h4>
              <p>Descubra quando o caminhão passa.</p>
              <a
                className="card-link"
                href="#horarios"
                onClick={(event) => navegarPara(event, "horarios")}
              >
                Acessar →
              </a>
            </article>

            <article className="service-card">
              <h4>Avisos</h4>
              <p>Veja comunicados e mudanças.</p>
              <a
                className="card-link"
                href="#avisos"
                onClick={(event) => navegarPara(event, "avisos")}
              >
                Acessar →
              </a>
            </article>

            <article className="service-card">
              <h4>Registrar ocorrência</h4>
              <p>Informe uma coleta não realizada.</p>
              <a
                className="card-link"
                href="#ocorrencias"
                onClick={(event) => navegarPara(event, "ocorrencias")}
              >
                Acessar →
              </a>
            </article>
          </div>
        </section>

        <section className="info-banner">
          <h4>Coleta consciente, cidade melhor.</h4>
          <p>
            Em caso de falha, registre uma ocorrência para a equipe responsável.
          </p>
        </section>
      </main>
    </div>
  );
}

export default HomePage;
