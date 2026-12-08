
const paths = {
  inicio: "M3 10 12 3l9 7v11h-6v-7H9v7H3z",
  horarios: "M12 3 2 8l10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5",
  avisos: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
  ocorrencias: "M12 9v4 M12 17h.01 M10.3 3.9 1.8 19.1h20.4L13.7 3.9a2 2 0 0 0-3.4 0z"
};

export default function Header({ onNavigate, pagina }) {
  return (
    <header className="header">
      <a
        className="logo"
        href="#inicio"
        onClick={(e) => {
          e.preventDefault();
          onNavigate("inicio");
        }}
      >
        <span className="logo-symbol">♻</span>

        <div>
          <div className="logo-titulo">
            <h2>
              Coleta<span>+</span>
            </h2>
          </div>

          <p>Serviço de coleta urbana</p>
        </div>
      </a>

      <nav
        className="menu"
        aria-label="Navegação principal"
      >
        {Object.entries({
          inicio: "Início",
          horarios: "Bairros",
          avisos: "Avisos",
          ocorrencias: "Ocorrência"
        }).map(([id, label]) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={
              pagina === id ? "page" : undefined
            }
            onClick={(e) => {
              e.preventDefault();
              onNavigate(id);
            }}
          >
            <svg
              viewBox="0 0 24 24"
              width="25"
              height="25"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={paths[id]} />
            </svg>

            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
