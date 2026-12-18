// Marca de la app: poste de barbero estilizado sobre fondo oscuro.
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label="Turnos Barberías"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="32" height="32" rx="9" fill="#121316" />
      {/* tapas del poste */}
      <rect x="10" y="5.5" width="12" height="5" rx="2" fill="#ffffff" />
      <rect x="10" y="21.5" width="12" height="5" rx="2" fill="#ffffff" />
      {/* cuerpo rayado (el svg anidado recorta las rayas) */}
      <svg x="11" y="10" width="10" height="12" viewBox="0 0 10 12">
        <rect width="10" height="12" fill="#ffffff" />
        <g stroke="#d97706" strokeWidth="3">
          <line x1="-1" y1="4" x2="11" y2="-2" />
          <line x1="-1" y1="10" x2="11" y2="4" />
          <line x1="-1" y1="16" x2="11" y2="10" />
        </g>
      </svg>
    </svg>
  );
}
