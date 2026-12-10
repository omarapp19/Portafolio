export default function BackgroundNebulae() {
  return (
    <div
      id="background-nebulae"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {/* Crisp architectural dot grid */}
      <div className="absolute inset-0 architectural-dots opacity-75" />

      {/* Top calibrated chromatic canopy (pure radial gradient, zero GPU blur cost) */}
      <div
        className="absolute inset-x-0 top-0 h-[560px]"
        style={{
          background:
            "radial-gradient(62% 75% at 18% 0%, var(--accent-soft) 0%, transparent 70%), radial-gradient(50% 65% at 84% 4%, var(--tone-amber-soft) 0%, transparent 72%)",
        }}
      />

      {/* Subtle lower horizon depth */}
      <div
        className="absolute inset-x-0 bottom-0 h-[420px]"
        style={{
          background:
            "radial-gradient(60% 70% at 75% 100%, var(--tone-sky-soft) 0%, transparent 75%)",
        }}
      />
    </div>
  );
}
