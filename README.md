# GEORISK 2027 · Landing con scroll animado

Landing en Next.js 15 (App Router) para el I Congreso Internacional de Amenazas Naturales y Evaluación de Riesgos. Termina en un checkout de registro.

## Correr

```bash
npm install
npm run dev        # desarrollo en http://localhost:3000
npm run build && npm start   # producción
```

Opcional: define `NEXT_PUBLIC_SITE_URL=https://tu-dominio` para que las imágenes de Open Graph usen el dominio real.

## Cómo está armado

| Archivo | Qué hace |
|---|---|
| `components/Story.tsx` | El recorrido completo: un escenario fijo (`position: sticky`) y **una sola** línea de tiempo GSAP ligada al scroll |
| `lib/scenes.ts` | Textos, colores, cielo y pose del quetzal de cada escena. Para cambiar el contenido se edita aquí |
| `lib/terrain.ts` | Los perfiles del campo de barras (volcán, sequía, inundación, sismo, erupción, océano, bosque, ciudad) |
| `components/Quetzal.tsx` | El quetzal en SVG, compartido por la landing y el checkout |
| `components/SmoothScroll.tsx` | Lenis sincronizado con el reloj de GSAP |
| `app/checkout/*` | Checkout en tres pasos (Framer Motion) con validación en una Server Action |
| `lib/tickets.ts` | Entradas y métodos de pago. **Los precios son de ejemplo** |

### Por qué estas decisiones

- **El terreno son barras verticales, igual que el volcán del logo.** Las mismas 64 barras cambian de forma en cada escena en vez de cambiar de imagen. Por eso las escenas se sienten conectadas, y además es barato: solo se anima `scaleY`, que corre en la GPU.
- **Una sola línea de tiempo para todo.** Con varias animaciones separadas sobre el mismo elemento (el quetzal, por ejemplo), cada una guarda su propio estado inicial y chocan al hacer scroll hacia atrás. Una sola línea de tiempo con `fromTo` explícitos hace que retroceder devuelva exactamente cada estado anterior.
- **Solo se animan `transform` y `opacity`.** Son las dos propiedades que el navegador puede animar sin recalcular el layout ni volver a pintar, y eso es lo que sostiene los 60 fps.
- **Los bucles (lluvia, temblor, ceniza, fuego, sensores) son CSS y solo corren dentro de su escena.** Una clase en el escenario los activa y los pausa, así no consumen CPU cuando no se ven.
- **Renderizado en el servidor.** La home se pre-genera estática (`force-static`), así el HTML con textos, logo y la primera escena llega antes que el JavaScript. El checkout se renderiza en el servidor en cada visita, para leer `?tipo=estudiante|publico|profesional`.
- **Accesibilidad.** Se respeta `prefers-reduced-motion`: sin Lenis ni bucles, y el scroll sigue funcionando. El foco es visible, los textos de las escenas tienen un índice para lectores de pantalla y el formulario tiene errores asociados a cada campo.

## Pendiente antes de publicar

1. Poner los precios oficiales en `lib/tickets.ts`.
2. En `app/checkout/actions.ts`: guardar el registro en una base de datos, crear la sesión en la pasarela de pago y enviar el correo. Nunca recibas datos de tarjeta en tu servidor: redirige a la pasarela.
