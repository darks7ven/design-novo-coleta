import MapaColeta from "./MapaColeta";

function GerenciarAvisosMapa() {
  return (
    <section className="gerenciar-avisos-mapa">
      <header>
        <h2>Avisos geolocalizados</h2>
        <p>
          Publique, edite e remova avisos. As alterações aparecem no mapa
          público.
        </p>
      </header>
      <MapaColeta administrativo />
    </section>
  );
}

export default GerenciarAvisosMapa;
