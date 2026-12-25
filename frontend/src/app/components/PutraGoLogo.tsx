export function PutraGoLogo({ size = 40, light = false }: { size?: number; light?: boolean }) {
  const C = {
    S: "#7B1C1C",
    gold: "#C9982A",
  };
  
  const circleFill = light ? "rgba(255,255,255,0.16)" : C.S;
  const ring1 = light ? "rgba(255,255,255,0.6)" : C.gold;
  const ring2 = light ? "rgba(255,255,255,0.2)" : "rgba(201,152,42,0.32)";
  const pinFill = light ? "rgba(255,255,255,0.95)" : C.gold;
  const pinHole = light ? "rgba(123,28,28,0.6)" : C.S;
  const labelClr = light ? "rgba(255,255,255,0.88)" : "#fff";
  const dotClr = light ? "rgba(255,255,255,0.45)" : "rgba(201,152,42,0.55)";

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Badge background */}
      <circle cx="50" cy="50" r="48" fill={circleFill} />
      {/* Outer ring */}
      <circle cx="50" cy="50" r="47" stroke={ring1} strokeWidth="2.5" />
      {/* Inner dashed decorative ring */}
      <circle cx="50" cy="50" r="41" stroke={ring2} strokeWidth="1" strokeDasharray="4.5 3" />

      {/* Map-pin / teardrop pointing down */}
      <path
        d="M50 13 C35.5 13 23 24 23 38 C23 57 50 79 50 79 C50 79 77 57 77 38 C77 24 64.5 13 50 13 Z"
        fill={pinFill}
      />
      {/* Pin inner hole */}
      <circle cx="50" cy="38" r="13.5" fill={pinHole} />
      {/* "P" inside pin hole */}
      <text x="50" y="44" textAnchor="middle" fontSize="16" fontWeight="900"
        fill={pinFill} fontFamily="'Plus Jakarta Sans', sans-serif">P</text>

      {/* Accent dots flanking pin base */}
      <circle cx="34" cy="79" r="2" fill={dotClr} />
      <circle cx="66" cy="79" r="2" fill={dotClr} />

      {/* "GO" wordmark */}
      <text x="50" y="96" textAnchor="middle" fontSize="11.5" fontWeight="900"
        letterSpacing="3.5" fill={labelClr} fontFamily="'Plus Jakarta Sans', sans-serif">GO</text>
    </svg>
  );
}
