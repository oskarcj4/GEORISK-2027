export default function CampusScene() {
  return (
    <div className="campus-scene" aria-hidden="true">
      {/* El lienzo y la ilustración comparten el encuadre de la misma capa. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="campus-background" src="/img/facultad-antigua.webp"
        alt="" width={1672} height={941} fetchPriority="high" />
      <div className="campus-scrim campus-scrim--intro" />
      <div className="campus-scrim campus-scrim--light" />
      <div className="campus-scrim campus-scrim--dark" />
      <canvas className="campus-weather" />
    </div>
  );
}
