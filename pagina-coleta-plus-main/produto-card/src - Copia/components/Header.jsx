
function Header({ onNavigate }) {
  return (
    <header className="header">
      <div className="logo">
        <div className="logo-titulo">
          <span>♻️</span>
          <h2>Coleta+</h2>
        </div>
        <p>Serviço de coleta urbana</p>
      </div>

      <nav className="menu">
        <a href="#inicio" onClick={(event) => { event.preventDefault(); onNavigate("inicio"); }}>Início</a>
        <a href="#horarios" onClick={(event) => { event.preventDefault(); onNavigate("horarios"); }}>Horários</a>
        <a href="#avisos" onClick={(event) => { event.preventDefault(); onNavigate("avisos"); }}>Avisos</a>
        <a href="#ocorrencias" onClick={(event) => { event.preventDefault(); onNavigate("ocorrencias"); }}>Ocorrências</a>
      </nav>
    </header>
  );
}

export default Header;
