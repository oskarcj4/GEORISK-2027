// Quetzal en SVG puro. No usa hooks, así que se renderiza en el servidor
// y se reutiliza en la landing y en el checkout.
//
// Anatomía (de atrás hacia adelante): tres coberteras largas de la cola, cada
// una en dos segmentos para que la punta llegue tarde (follow-through); la cola
// blanca inferior; el ala de atrás; el cuerpo iridiscente con escamas de pluma
// y el vientre carmesí; la cabeza con su cresta de cerdas, el pico amarillo
// medio oculto y el ojo con párpado; y el ala de adelante, que tiene "brazo"
// (coberteras doradas) y "mano" (primarias oscuras) por separado: la mano se
// pliega en la subida del aleteo, como en un ave real.
// Todo el movimiento es CSS sobre transform, en el compositor.

type Props = {
  className?: string;
  /** "flying" aletea; "perched" pliega las alas y mece la cola despacio */
  mode?: "flying" | "perched";
  title?: string;
  /** prefijo de ids de degradados, por si hay dos quetzales en la misma página */
  id?: string;
};

// escamas del dorso: pequeños arcos en filas desplazadas
const scales = (() => {
  let d = "";
  for (let r = 0; r < 3; r++) {
    for (let k = 0; k < 5 - r; k++) {
      const x = 146 + k * 9 + r * 6;
      const y = 60 + r * 7 - k * 1.2;
      d += `M${x} ${y.toFixed(1)}q4.5 4 9 0`;
    }
  }
  return d;
})();

export default function Quetzal({ className, mode = "flying", title = "Quetzal", id = "q" }: Props) {
  const u = (n: string) => `url(#${id}-${n})`;
  return (
    <svg className={`quetzal quetzal--${mode} ${className ?? ""}`} viewBox="0 0 260 160" role="img" aria-label={title}>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9AF0B4" />
          <stop offset=".35" stopColor="#2DB97B" />
          <stop offset=".75" stopColor="#11785A" />
          <stop offset="1" stopColor="#0B4E44" />
        </linearGradient>
        <radialGradient id={`${id}-head`} cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#7CEBA6" />
          <stop offset=".6" stopColor="#1FA670" />
          <stop offset="1" stopColor="#0D5C49" />
        </radialGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E3FF8F" stopOpacity="0" />
          <stop offset=".5" stopColor="#E3FF8F" stopOpacity=".85" />
          <stop offset="1" stopColor="#7FE9FF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-breast`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF6176" />
          <stop offset=".6" stopColor="#E0243F" />
          <stop offset="1" stopColor="#A10F2C" />
        </linearGradient>
        <linearGradient id={`${id}-tail`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3FD08F" />
          <stop offset=".45" stopColor="#179465" />
          <stop offset="1" stopColor="#135E70" />
        </linearGradient>
        <linearGradient id={`${id}-tail2`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1C9A69" />
          <stop offset="1" stopColor="#0C4B4F" />
        </linearGradient>
        <linearGradient id={`${id}-covert`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B8F27E" />
          <stop offset=".4" stopColor="#4CCB86" />
          <stop offset="1" stopColor="#168A60" />
        </linearGradient>
        <linearGradient id={`${id}-primary`} x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#134F42" />
          <stop offset="1" stopColor="#06231F" />
        </linearGradient>
      </defs>

      {/* cola: tres coberteras largas; la punta de cada una se mueve aparte */}
      <g className="quetzal__tail">
        <g className="quetzal__streamer quetzal__streamer--3">
          <path d="M129 90C117 98 105 106 92 112L95 116C108 110 120 102 132 94Z" fill={u("tail2")} />
          <g className="quetzal__streamer-tip">
            <path d="M92 112C76 121 58 131 40 142 60 135 78 126 95 116Z" fill={u("tail2")} />
          </g>
        </g>
        <g className="quetzal__streamer quetzal__streamer--2">
          <path d="M128 86C112 96 98 106 82 116L88 121C104 111 118 101 132 92Z" fill={u("tail2")} />
          <g className="quetzal__streamer-tip">
            <path d="M82 116C64 128 44 142 20 157C46 147 68 134 88 121Z" fill={u("tail2")} />
            <path d="M85 118C66 131 46 144 24 155" stroke="#5FE0A2" strokeOpacity=".35" strokeWidth="1" fill="none" />
          </g>
        </g>
        <g className="quetzal__streamer">
          <path d="M130 83C112 86 92 92 72 100L77 106C96 99 114 93 132 89Z" fill={u("tail")} />
          <path d="M130 86C112 89 94 95 75 103" stroke="#B8F27E" strokeOpacity=".45" strokeWidth="1.2" fill="none" />
          <g className="quetzal__streamer-tip">
            <path d="M72 100C50 110 26 125 1 143C28 133 52 121 77 106Z" fill={u("tail")} />
            <path d="M75 103C52 114 28 128 4 141" stroke="#B8F27E" strokeOpacity=".35" strokeWidth="1" fill="none" />
          </g>
        </g>
        {/* cola blanca inferior con barras */}
        <path d="M128 87c-9 6-15 14-17 22 4-1 7-4 9-6 1 3 3 5 6 6 0-7 3-13 8-18Z" fill="#F7F8F4" />
        <path d="M116 102l5-3M119 106l5-4M114 97l5-2" stroke="#C9CFC6" strokeWidth="1.4" strokeLinecap="round" />
      </g>

      {/* ala de atrás: solo asoma la silueta oscura */}
      <g className="quetzal__wing quetzal__wing--back">
        <path d="M168 64C154 36 130 18 100 18c14 8 24 18 30 28-8-2-16-2-22 0 14 6 26 16 34 30Z" fill="#083B32" />
      </g>

      {/* patas: solo se ven cuando está posado */}
      <g className="quetzal__feet" stroke="#5B5A55" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M166 102v9m0 0l-6 4m6-4l2 6m-2-6l6 3" />
        <path d="M180 101v9m0 0l-6 4m6-4l2 6m-2-6l6 3" />
      </g>

      {/* cuerpo: dorso iridiscente, escamas de pluma y vientre carmesí */}
      <path d="M124 84C128 60 150 46 174 46c20 0 32 10 34 24 2 16-10 30-28 34-24 6-46-2-56-20Z" fill={u("body")} />
      <path d={scales} stroke="#B8F27E" strokeOpacity=".4" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <path className="quetzal__sheen" d="M138 64c14-10 36-12 52-5" stroke={u("sheen")} strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M138 92c12 13 34 16 52 9 11-5 18-14 18-24-17 13-43 19-70 15Z" fill={u("breast")} />
      <path d="M150 98c10 5 24 6 36 2" stroke="#FF9AA6" strokeOpacity=".5" strokeWidth="1.5" fill="none" strokeLinecap="round" />

      {/* cabeza: cresta de cerdas, pico medio oculto y ojo con párpado */}
      <circle cx="198" cy="55" r="18" fill={u("head")} />
      <path
        d="M181 52c-3-14 6-25 20-26 11-1 19 6 22 15-6-5-13-7-20-5 5 1 9 4 11 8-7-3-15-3-21 0 4 1 7 3 8 6-7-2-14-1-20 2Z"
        fill="#3FD592"
      />
      <path d="M187 34l-3-6M193 30l-1-7M200 28l1-7M207 29l3-6M213 32l4-5" stroke="#7CEBA6" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M213 55c6-2 12-1 18 3-5 4-11 6-18 5Z" fill="#F6C846" />
      <path d="M214 59.5h14" stroke="#C48E14" strokeWidth="1.1" />
      <path d="M210 52c3-3 7-4 10-2-3 1-6 3-8 6Z" fill="#2DBB80" />
      <circle cx="204" cy="52" r="5.2" fill="#0A1E2C" />
      <circle cx="205.8" cy="50.4" r="1.6" fill="#fff" />
      <circle cx="204" cy="52" r="5.8" fill="none" stroke="#0B4E44" strokeWidth="1" />
      <rect className="quetzal__lid" x="198" y="46" width="12" height="12" rx="6" fill="#1FA670" />

      {/* ala de adelante: brazo (secundarias + coberteras doradas) y mano (primarias) */}
      <g className="quetzal__wing">
        <g className="quetzal__hand">
          <path d="M136 40C120 26 104 18 86 16c14 6 28 14 42 28Z" fill={u("primary")} />
          <path d="M134 44C118 32 100 25 82 26c16 4 30 12 44 22Z" fill={u("primary")} />
          <path d="M132 48C116 40 100 35 84 37c15 3 28 9 40 15Z" fill={u("primary")} />
          <path d="M130 52C117 47 102 45 89 49c13 1 25 5 35 7Z" fill={u("primary")} />
          <path d="M128 42C114 30 100 23 88 19M126 46C112 36 98 30 86 28M124 50C112 43 100 39 88 39" stroke="#2E8A6E" strokeOpacity=".7" strokeWidth=".9" fill="none" />
        </g>
        <path d="M168 66C156 52 144 44 130 40L122 56C138 62 152 68 166 73Z" fill="#11654D" />
        <path d="M171 62C157 50 142 43 127 44c12 6 22 14 28 24Z" fill={u("covert")} />
        <path d="M169 66C155 58 140 56 125 58c12 4 22 10 28 16Z" fill={u("covert")} opacity=".92" />
        <path d="M167 70C153 66 139 66 126 70c11 2 21 6 29 11Z" fill={u("covert")} opacity=".85" />
        <path d="M160 58c-8-6-18-10-28-12M158 66c-9-4-19-6-29-6" stroke="#E3FF8F" strokeOpacity=".55" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}
