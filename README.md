<div align="center">

<img src="src/art/colonia.webp" alt="Colonia romana junto a un río, con templo, puente de arcos, olivos y viñedos" width="100%" />

# 🏛️ Aurea Pax — Constructor Romano

**Traza calzadas, abastece los mercados y convierte una pequeña colonia en una próspera ciudad romana.**

[![CI](https://github.com/guillermo259/Aurea-Pax/actions/workflows/ci.yml/badge.svg)](https://github.com/guillermo259/Aurea-Pax/actions/workflows/ci.yml)
[![Deploy](https://github.com/guillermo259/Aurea-Pax/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/guillermo259/Aurea-Pax/actions/workflows/deploy-pages.yml)

![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

### ▶️ [Jugar en el navegador](https://guillermo259.github.io/Aurea-Pax/)

</div>

Aurea Pax es un juego de construcción y logística en vista isométrica 2D. Conectas edificios con calzadas, mantienes la economía en marcha y buscas la **Laurea del Senado**. Todo corre en el navegador, sin servidor ni variables de entorno.

## ✨ Características

| Función | Qué ocurre en la partida |
|---|---|
| 🛣️ **Logística con carretas** | Carretas y ciudadanos recorren tus calzadas. Un taller sin calzada no recibe materia prima. |
| 🌾 **Cadenas de producción** | Trigo → harina → pan, uva → vino, arcilla → cerámica, además de madera y piedra. |
| 🏛️ **Una ciudad que crece** | Puedes ascender una Casa Plebeya a Insula Romana si tiene calzada, Fuente, Mercado, pan y Ambiente 0 o mayor. |
| 🏘 **Vecindario** | Lo que rodea una casa le da Ambiente: cada punto mueve sus impuestos un 10 % (máximo 40 %). Los talleres rinden un 10 % más por cada vivienda cercana (máximo 30 %). |
| 📜 **Encargos del Emperador** | Con un Puerto junto al agua, Roma pide madera, piedra, pan, vino o cerámica con plazo. Cumplir paga denarios y da favor; fallar o rechazar lo resta. Con 50 de favor desbloqueas el Arco de Triunfo, y sin él no hay laurea. |
| 🔥 **Crisis que atender** | Incendios (apagar a mano cuesta 15 denarios, un Cuartel de Bomberos cercano lo hace solo por 5, y un fuego sin apagar destruye el edificio), escasez de pan prolongada que mata habitantes, calzadas cortadas y bancarrota. |
| 🌦️ **Clima y día y noche** | La lluvia sube un 12 % el rendimiento de las granjas y el viento lo baja un 10 %. Un día dura 600 segundos de simulación. |
| 🌫️ **Niebla de guerra** | No puedes construir en terreno inexplorado. Las calzadas y las Torres de Vigía despejan la niebla. |
| ⏳ **Recursos finitos** | Bosques, canteras y vetas se agotan y dejan el terreno baldío. |
| 🗺️ **Mapas por semilla** | Cada semilla (de 0 a 4 294 967 295) genera un relieve, una costa y unos lagos propios. El mismo número produce el mismo mapa. |
| 💾 **Guardado con copia de seguridad** | Autoguardado cada 25 segundos, copia de seguridad y exportar o importar partidas en JSON con validación. |
| 🔊 **Sonido sintetizado** | Los efectos se generan con Web Audio API. El proyecto no incluye archivos de audio. |

## 🎯 Cómo se juega

1. **Conecta la colonia.** Une viviendas y talleres con calzadas hasta el Horreum, tu almacén, para que las carretas circulen.
2. **Produce pan.** Lleva el trigo al Molino y la harina a la Panadería. El Mercado reparte el pan a las viviendas cercanas.
3. **Revisa tus objetivos.** El panel de objetivos muestra qué le falta a la colonia. El libro de cuentas muestra existencias y gastos.

```mermaid
flowchart LR
    A[Granja de Trigo] -->|trigo| B[Molino]
    B -->|harina| C[Panadería]
    C -->|pan| D[Mercado]
    D -->|reparte| E[Casa Plebeya]
    E -->|ascenso| F[Insula Romana]
```

El ascenso exige calzada, Fuente, Mercado, pan y Ambiente 0 o mayor.

### 🏘 Vecindario

| Edificio o terreno | Radio | Ambiente | Riesgo de fuego |
|---|---|---|---|
| Foro | 5 | +3 | |
| Templo | 5 | +2 | |
| Arco de Triunfo | 4 | +3 | |
| Fuente, Mercado, Viñedo | 3 | +1 | |
| Panadería | 3 | +1 | doble |
| Molino, Lagar, Leñador, Pozo de Arcilla | 3 | −1 | |
| Cantera | 4 | −2 | |
| Alfarería | 4 | −2 | doble |
| Agua o bosque | 3 | +1 | |

Cada tipo cuenta una sola vez. Un edificio sin calzada o con el yacimiento agotado no afecta a sus vecinos.

## 📜 Encargos del Emperador

Los encargos empiezan cuando tienes un Puerto conectado. Solo piden bienes que ya produces, de uno en uno, y el siguiente llega 3 minutos después. La oferta espera tu respuesta; el plazo de 5 minutos corre desde que la aceptas y se detiene al pausar. Los Mercados tienen prioridad sobre el envío.

| Roma pide | Recompensa |
|---|---|
| 30 de madera | 120 denarios |
| 20 de piedra | 120 denarios |
| 30 de pan | 150 denarios |
| 20 de vino | 180 denarios |
| 20 de cerámica | 180 denarios |

Empiezas con 30 de favor sobre 100. Cumplir suma 10, fallar resta 15 y rechazar resta 5.

| Favor | Efecto |
|---|---|
| 50 o más | Puedes construir el Arco de Triunfo y aspirar a la Laurea del Senado |
| 75 o más | Los impuestos suben un 10 % |
| Menos de 10 | Los impuestos bajan un 10 % |

## 🏆 Objetivos del Senado

| Objetivo | Cómo se consigue |
|---|---|
| Pan en la mesa | Construye Granja de Trigo, Molino y Panadería, y conecta cada taller con calzada |
| Primera cosecha | Siembra una Granja de Trigo y deja que madure |
| 40 habitantes | Amplía Casas Plebeyas junto a calzada, Fuente y Mercado |
| Una Insula de Cives | Asciende una Casa Plebeya con calzada, Fuente, Mercado, pan y Ambiente 0 o mayor |
| Un Templo | Los Cives exigen un Templo o un Foro a menos de 9 casillas de su vivienda |
| El Foro Romano | Construye el Foro y conéctalo a la calzada |
| Explorar la isla | Despeja el 30 % del mapa |
| **Laurea del Senado** | 150 habitantes, 60 Cives, Foro, 50 de favor y balance de denarios positivo |

## 🏗️ Edificios y bienes

| Categoría | Edificios (tecla) |
|---|---|
| Logística | Calzada (1), Horreum (2), Mercado (3), Puerto |
| Cívico | Casa Plebeya (4), Fuente (5), Templo (6), Foro Romano (7), Torre de Vigía, Cuartel de Bomberos, Arco de Triunfo, Insula Romana (por ascenso) |
| Alimentos | Granja de Trigo (8), Molino (9), Panadería (0), Viñedo, Lagar |
| Industria | Leñador, Cantera, Pozo de Arcilla, Alfarería |

Bienes: madera, piedra, trigo, harina, pan, uva, vino, arcilla y cerámica.

## ⌨️ Controles

| Acción | Tecla |
|---|---|
| Mover la cámara | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> o flechas |
| Acercar y alejar | <kbd>+</kbd> / <kbd>−</kbd> |
| Centrar la vista | <kbd>C</kbd> |
| Pausar o reanudar | <kbd>Espacio</kbd> |
| Cambiar velocidad (1×, 2×, 3×) | <kbd>V</kbd> |
| Abrir o cerrar el menú de pausa | <kbd>Esc</kbd> / <kbd>P</kbd> |
| Guardar partida | <kbd>G</kbd> o <kbd>Ctrl</kbd> + <kbd>S</kbd> / <kbd>⌘</kbd> + <kbd>S</kbd> |
| Objetivos · Libro de cuentas | <kbd>O</kbd> · <kbd>B</kbd> |
| Silenciar sonido | <kbd>M</kbd> |
| Guía | <kbd>H</kbd> |
| Cambiar categoría · Siguiente construcción | <kbd>F</kbd> · <kbd>E</kbd> |
| Elegir edificio | <kbd>1</kbd> a <kbd>9</kbd> y <kbd>0</kbd>, según la tabla de edificios |
| Inspeccionar · Ascender vivienda · Demoler | <kbd>Q</kbd> · <kbd>U</kbd> · <kbd>X</kbd> |

## 🚀 Instalación

Necesitas **Node.js 22**, la versión que usa el CI.

```bash
git clone https://github.com/guillermo259/Aurea-Pax.git
cd Aurea-Pax
npm ci
npm run dev
```

Abre **http://127.0.0.1:3000** en el navegador.

Para generar la versión de producción:

```bash
npm run build     # genera dist/, lista para cualquier servidor de archivos estáticos
npm run preview   # sirve el build para revisarlo
```

## 🧪 Calidad y CI

```bash
npm run lint      # comprobación de tipos con tsc --noEmit
npm test          # pruebas de reglas del juego con node:test
```

El workflow **CI** ejecuta `tsc --noEmit`, `npm test` y `npm run build` en cada push a `main` y `remoto`, y en cada pull request.

## 🧱 Arquitectura

```text
src/
├── App.tsx                 # Interfaz principal, bucle de juego y atajos
├── components/             # HUD, paneles y modales en React
└── game/
    ├── simulation.ts       # Reglas y avance de la simulación
    ├── neighborhood.ts     # Ambiente, ayuda de vecinos y riesgo de fuego
    ├── emperor.ts          # Encargos y favor del Emperador
    ├── catalog.ts          # Edificios, bienes, costes y cadenas de producción
    ├── mapGen.ts           # Mapa generado a partir de una semilla
    ├── isoRenderer.ts      # Render isométrico en canvas 2D
    ├── pathfinding.ts      # Rutas entre edificios por la red de calzadas (BFS)
    ├── persistence.ts      # Guardado, copia de seguridad e importación validada
    ├── dayCycle.ts         # Ciclo de día y noche
    ├── weatherParticles.ts # Partículas de lluvia y viento
    ├── audio.ts            # Sonidos generados con Web Audio API
    └── *.test.ts           # Pruebas de reglas del juego
```

| Capa | Tecnología |
|---|---|
| Interfaz | React 19, Tailwind CSS 4, iconos de Lucide y HugeIcons |
| Mapa | Canvas 2D con vista isométrica |
| Sonido | Web Audio API |
| Build y tipos | Vite 8, TypeScript |
| Pruebas | node:test con tsx |

## 🚢 Despliegue

Cada push a `main` ejecuta el workflow de GitHub Pages. Compila con `--base=/Aurea-Pax/` y publica la versión en [guillermo259.github.io/Aurea-Pax](https://guillermo259.github.io/Aurea-Pax/). Cualquier servidor de archivos estáticos que sirva la carpeta `dist/` también funciona.

## 🤝 Contribuir

Abre un issue o un pull request. Antes de enviarlo, ejecuta `npm run lint` y `npm test`.

## 📄 Licencia

Cualquiera puede usar, modificar y distribuir este proyecto, con la condición de que toda versión se siga llamando **AUREA-PAX**. Consulta [LICENSE](LICENSE).

## 🙏 Inspiración

Aurea Pax se inspira en *Anno 117: Pax Romana*. Es un proyecto independiente, sin relación con Ubisoft.
