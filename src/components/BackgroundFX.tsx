/** Ambient light behind every page. Pure CSS, driven by the active palette. */
export function BackgroundFX() {
  return (
    <div
      aria-hidden="true"
      data-chrome=""
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="fx-orb fx-orb-a" />
      <div className="fx-orb fx-orb-b" />
      <div className="fx-grid" />
    </div>
  );
}
