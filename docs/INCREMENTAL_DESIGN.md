# OVERCLOCK 9 — Capa incremental y bomba Nova

**Estado:** propuesta de diseño v2 (refactorización de voltaje-vida, tableros ampliados, Falso Final y jefes móviles). Todos los números son **iniciales** y deben ajustarse con telemetría real (Android gama media + navegador). La fuente única de verdad es `js/balance.js`; este documento explica la intención, no duplica constantes.
**Principio rector:** la habilidad del jugador (Golpes Perfectos, hitos de combo, jefes) es el multiplicador dominante. La capa incremental acorta el camino, nunca lo sustituye.

---

## 1. Bucle y economía

### 1.1 Monedas

| Moneda | Origen | Uso | Persistencia |
|---|---|---|---|
| Créditos (CR) | Cada ciclo arcade | Nodos, Chips, Cursores | Se borra al prestigiar |
| Fragmentos de Núcleo (FN) | Reinicio de Núcleo | Multiplicadores permanentes, ramas nuevas, Sectores | Permanente (empieza en **0**) |
| Chips | Botín de jefes, ciclo diario, hitos | Loadout de 2 (inicial) | Se borra al prestigiar |

### 1.2 Fórmulas base (iniciales, build v2)

**Valor de un golpe**

```
hitValue      = floor(100 × comboStep(combo) × (perfecto ? 2 : 1)
                      × chipMult × cursorMult × voltageTier)
comboStep     = 1 (<5), 1.5 (5–9), 2 (10–19), 3 (20–29), 4 (30–39),
                5 (40–49), 5 + 0.5×floor((combo−40)/10) (50–99), …
voltageTier   = 1…5, se gana llenando la barra y se conserva hasta el final de la run
```

El escalón se calcula **después** de sumar el golpe: el primero vale ×1 y el golpe que alcanza 5 ya vale ×1.5. Los hitos de combo son `5, 10, 20, 30, 40 … 10000` (`BALANCE.comboMilestones`); desde 100 el salto es +5 por centena y desde 1000, +10 por mil. Un fallo reinicia el combo; `Fantasma` y `Sincronía` solo conservan una fracción.

**Voltaje-vida**

```
drena/s       = (3.0 + 0.4×(sector−1)) × (jefeVivo ? 0.8 : 1)
                + 5 × núcleosRojosActivos
ganancia      = normal 2 / Perfecto 3 / enlazado 4 / rojo 0 / jefe 0
subirTier     = Voltage=100 y rearmado por debajo de 95 (una vez por llenado)
                → Voltage=15 (15 % de margen) y tier++ hasta ×5
vaciarse      = Voltage=0 → tier-- y Voltage=15 (margen): ×3→×2→×1→0
fin           = Voltage=0 en ×0 → cierra ciclo o run y liquida puntos
congelación   = Falso Final: 5 s sin drenaje
```

No hay temporizador: el voltaje es simultáneamente recurso, vida y medida de presión. Llenar la barra no reinicia el ciclo; sube un peldaño de multiplicador que se aplica también al botín del jefe. Al subir de peldaño la barra vuelve a `15`, no a `100`. Al vaciarse la barra **no termina de inmediato**: el multiplicador se desincrementa y la barra se recarga al mismo `15 %` de margen (`×3 → ×2 → ×1 → 0`); solo al vaciarse en `×0` termina el ciclo o la run y se liquidan los puntos.

**Cierre de ciclo y run**

```
hitValue    = 20 (estándar/rojo/jefe) · 40 (Crono) · 60 (Nova) · 100 (blanco) × multiplicadores
cycleScore  = Σ hitValue + bonoJefe + bonoNova + bonoFalsoFinal
bonoJefe    = 5000 × comboStep × voltageTier        // un jefe cada 5 ciclos, dentro de 999
bonoNova    = Σ valor real de los núcleos eliminados por una sola explosión
bonoBlanco  = 100 × comboStep × voltageTier         // una vez por ciclo

creditos    = floor(cycleScore × 0.1)
            × nodeCreditMult
            × (desenlaceAceptado ? 1.10 : 1)
            × (1 + 0.08 × fragmentos)
```

**Tableros y comparabilidad**

Toda run empieza en `3×3`. El **núcleo verde** (climax, 2,3 s, respawn 20/30/25/45 s) expande el tablero en directo: añade columnas hasta 9 y luego filas hasta 7. El tablero máximo es `9×7` y el Diario queda fijado en `3×3`.

| Tamaño | Uso previsto |
|---|---|
| `3×3` | Inicio de toda run y Diario forzado; comparación pura |
| `4×3 … 5×4` | Primeras expansiones; Nova y clústers lucen aquí |
| `6×5 … 9×7` | Climax de runs largas: más hoyos, núcleos más pequeños y más precisión |

Los récords se guardan por **tamaño alcanzado**, no por tablero elegido. La preparación ya no muestra selector de tableros.

El Diario además fuerza `pulso / sin chips / sin mejoras / sin habilidades`, sin jefe y sin núcleo blanco, con semilla derivada de la fecha. Es **una sola run oficial por fecha**: al terminar se publica la puntuación y el botón de reintento se sustituye por la tabla. La campaña queda como espacio de práctica y récords locales; no hay modo infinito.

### 1.3 HUD, pausa y tabla diaria

| Elemento | Intención | Criterio de salida |
|---|---|---|
| HUD diegético | Cabina/terminal: `puntos → combo → voltaje → contexto`. Iconos SVG inline para reducir texto; la barra incluye la escalera `×1…×5` con el peldaño activo iluminado. Chips/jefe/congelación/reglas aparecen solo cuando aplican. | En `390×844` y escritorio se leen los cuatro bloques sin solapes; el botón de pausa es alcanzable con el pulgar. |
| Desincrementación legible | Al vaciarse, la barra se llena durante `0,6 s` con el multiplicador perdido (`×3 → ×2`) y después vuelve al margen del 15 %. Es un flash visual: la economía y la regla `×3 → ×2 → ×1 → 0` no cambian. | Se ve el peldaño anterior antes de que la barra vuelva al 15 % y la run sigue viva hasta vaciarse en `×0`. |
| Menú compacto | Dos acciones principales y una fila de cinco accesos rápidos con icono; `CONTINUAR` sustituye a `CAMPAÑA` cuando hay partida guardada, que pasa a ser `NUEVA CAMPAÑA`. | Todas las funciones siguen accesibles con el mismo número de toques o menos, sin desbordamiento en `390×844`. |
| Pausa con guardado | `Esc` o el botón del HUD capturan `Game.getResumeState()` (run, ciclo, voltaje, hoyos, jefe, carga y opciones) y lo escriben en el datasave antes de mostrar el overlay. | Salir en pausa y pulsar **CONTINUAR PARTIDA** restaura el mismo ciclo, no una run nueva. |
| Tabla diaria | `datasave` para la columna offline; endpoint configurable con token para la columna mundial. Sin red se sirve caché y se encola la publicación. | La mejor run de cualquier usuario se muestra sin backend real; al configurar la URL se publica y sincroniza la cola. |
| CRUD de cuentas | Alta con foto opcional; lectura en tarjetas del launcher; edición de nombre/color/foto/contraseña; baja con doble confirmación. Toda mutación exige la contraseña actual. | Editar una cuenta cambia su tarjeta y su save sin afectar a otras; eliminar borra manifest, archivo, cachés y sesión activa. |
| Foto de perfil | Se recorta a `192×192` en canvas y se embebe como JPEG (≤`96 KB`) en el manifest; se validan MIME, firma binaria y tamaño antes de persistir. | La foto se ve en launcher y menú; un data URL inválido o demasiado grande se descarta sin romper el manifest. |

**Resonancia Nova (bomba de recompensa)**

| Parámetro | Valor inicial | Nota |
|---|---|---|
| Disparo | 3 ondas separadas `0,8 s` | La 4ª onda (Supernova) aparece si se limpian ≥ 6 núcleos en las 3 primeras |
| Objetivo | Los núcleos vivos en cada onda | Paga su valor real; no limpia núcleos que aparezcan después |
| Valores iniciales | estándar 20 · crono 40 · rojo 20 · Nova 60 · verde 40 · blanco 100 | Centralizados en `BALANCE.core` y reutilizados por `BALANCE.nova.coreValues` |
| Onda vacía | 0 puntos | Solo animación y voltaje base; nunca paga por una tabla vacía |
| Interacción | No cuenta como bomba, no rompe combo | Carga voltaje y quita el `5 %` de vida al jefe sin dar voltaje por golpe de jefe |
| Efectos | Un anillo con subanillo, destello y estelas | Reutiliza FX del antiguo Overdrive |

**Ritmo de aparición de núcleos**

| Parámetro | Valor inicial | Nota |
|---|---|---|
| Intervalo inicial | `2.2 s` | Muy lento al empezar la run |
| Intervalo mínimo | `0.35 s` | Muy rápido al final de la rampa |
| Rampa | `180 s` | Progreso lineal de la run; se detiene en el mínimo |
| Tope simultáneo | `85 %` de las celdas | Activos + telegrafiados; los clústers respetan el hueco restante |
Los valores viven en `BALANCE.spawn` (`kotlin-skeleton/Balance.kt` → `Balance.Spawn`). El objetivo es que la presión suba de forma continua, no que aparezcan muchos núcleos de golpe. Los clústers siguen su propia probabilidad y respetan el tope del 85 %.

**Costes**

```
costeNodo(nivel n)  = base × 1.6^n        (nivel máx. 5)
costeChip(nivel n)  = base × 1.8^n        (nivel máx. 3)
costeCursor(n)      = base × 2^n          (mejora repetible, máx. 4)
fragmentos(prestigio) = floor( sqrt(creditosLifetime / 10000) ) + bonusJefe
bonusJefe = 1 si se batió jefe de sector ≥2 en el ciclo previo
```

**Eco (único ingreso pasivo, deliberadamente débil)**

```
ecoPorSegundo = 0.05 × mejorCicloCR / 30        // 5 % del ritmo activo
ecoOffline    = ecoPorSegundo × min(horas, 4) × 0.50 × eficienciaMemoria
requisito     = nodo Eco I + partida activa en las últimas 24 h
```

Un jugador activo obtiene ≈120 ciclos/hora; el Eco aporta ≈6×mejorCiclo/hora (≈5 %). La habilidad sigue mandando.

### 1.3 Ritmo (recalcibrado con voltaje-vida)

| Horizonte | Estado esperado | Hitos |
|---|---|---|
| Primeros 15 s | Menú → preparación → primer núcleo cian | HUD diegético `V×1 · C1/999`, barra de voltaje visible, texto de arrastre rojo |
| Primera hora | Sectores 1–2, 8–12 ciclos, `V×2`–`V×3` | Primer tablero expandido a 4×3 con el núcleo verde, primer jefe móvil, primer Falso Final |
| Primer día | Sector 3, jefe de Espejo batido, tablero 5×4 | Nova y Supernova vistas, Eco I |
| Primera semana | Sector 5, Ascensión NV1, run larga hacia 999 | Tablero 9×7, duelo de sobrecarga, `V×5`, clústers de 3, hitos ≥100 de combo |

El jugador experto, no el incremental, decide cuánto dura la run: cada ciclo drena voltaje y solo los golpes precisos lo reponen.

---

## 2. Árbol de mejoras — 15 nodos (inicial)

| # | ID | Nombre | Rama | Coste base | Máx. | Efecto por nivel | Prerrequisito |
|---|---|---|---|---:|---:|---|---|
| 1 | `pulso_rapido` | Pulso Rápido | Pulso | 40 | 5 | +4 % ventana Perfecto | — |
| 2 | `mira_laser` | Mira Láser | Pulso | 120 | 5 | +5 % puntuación | — |
| 3 | `doble_toque` | Doble Toque | Pulso | 300 | 3 | +8 % de golpe doble | `mira_laser` 3 |
| 4 | `sincronia` | Sincronía | Pulso | 800 | 3 | −10 % decaimiento de combo | `doble_toque` 1 |
| 5 | `nucleo_denso` | Núcleo Denso | Núcleo | 60 | 5 | +8 % valor de golpe | — |
| 6 | `cadena` | Cadena | Núcleo | 180 | 3 | +1 objetivo de rayo | `nucleo_denso` 2 |
| 7 | `sobrecarga` | Sobrecarga | Núcleo | 450 | 4 | +10 % voltaje ganado | `cadena` 1 |
| 8 | `rompejefes` | Rompejefes | Núcleo | 1200 | 3 | +12 % daño a jefe | `sobrecarga` 2 |
| 9 | `eco_1` | Generador de Eco | Eco | 100 | 5 | +1 % del mejor ciclo / 30 s | — |
| 10 | `memoria_termica` | Memoria Térmica | Eco | 350 | 4 | +10 % eficiencia offline | `eco_1` 2 |
| 11 | `cache_chips` | Caché de Chips | Eco | 700 | 2 | +1 slot de Chip | `eco_1` 3 |
| 12 | `aegis` | Aegis | Supervivencia | 150 | 3 | Ignora 1 bomba por ciclo | — |
| 13 | `cronometro` | Cronómetro | Supervivencia | 400 | 3 | +0.5 s en Crono | `aegis` 1 |
| 14 | `escudo_nv` | Escudo NV | Supervivencia | 900 | 4 | +10 % pago de Nova | `cronometro` 2 |
| 15 | `sector_abierto` | Sector Abierto | Progresión | 2500 | 5 | +5 % multiplicador de sector | Jefe sector actual batido |

**Sinergias clave:** `pulso_rapido` + `veloz` (ventana ≈1.65×); `cadena` + `chain_master` (4 objetivos); `escudo_nv` + `nova_echo` (explosión ×1.55); `eco_1` + `eco_core` (pasivo ×1.25).

---

## 3. Chips — 15 (inicial)

Rareza multiplica el efecto: Común ×1, Raro ×1.5, Épico ×2, Legendario ×3.

| # | Chip | Rareza | Niveles | Efecto base | Sinergia | Obtención |
|---|---|---|---:|---|---|---|
| 1 | `veloz` | Común | 3 | +6 % ventana Perfecto | Pulso Rápido | Inicial |
| 2 | `mirada` | Común | 3 | +5 % puntuación | Mira Láser | Inicial |
| 3 | `volc_bomb` | Raro | 3 | Bomba → +20 voltaje | Sobrecarga | Ciclo 3 |
| 4 | `chrono_x3` | Raro | 3 | Crono +3 s | Cronómetro | Ciclo 5 |
| 5 | `perfect_window` | Raro | 3 | Ventana ×1.5 | `veloz` | Desenlace rechazado |
| 6 | `chain_master` | Épico | 3 | +2 objetivos de rayo | Cadena | Jefe sector 2 |
| 7 | `mirror_core` | Épico | 3 | Anula inversión del espejo | Jefe Espejo | Jefe sector 2 (sin fallos) |
| 8 | `reflejo` | Épico | 3 | Cada 3.º golpe replica al simétrico | Doble Toque | Ciclo diario ×3 |
| 9 | `criogenia` | Épico | 3 | Hielo −25 % duración | Sector 4 | Jefe sector 4 |
| 10 | `nucleo` | Épico | 3 | +15 % daño a jefe | Rompejefes | Jefe sector 5 |
| 11 | `nova_echo` | Épico | 3 | +15 % pago Nova | Escudo NV | Nova ×10 |
| 12 | `eco_core` | Legendario | 3 | +25 % Eco | Memoria Térmica | 5 h de juego activo |
| 13 | `doble_nucleo` | Legendario | 2 | Núcleos partidos valen ×2 | Ascensión NV2 | Ascensión NV2 |
| 14 | `resonancia` | Legendario | 2 | +10 % FN al prestigiar | — | 1.er prestigio |
| 15 | `racha_flash` | Legendario | 3 | +20 % CR con racha ≥10 | Sincronía | 7 días de racha diaria |

---

## 4. Cursores — 8 (inicial)

Reemplazan a los Martillos. Todos tienen estela, partículas y SFX propios; ninguno se compra con dinero real.

| # | Cursor | Diseño visual | Habilidad | Coste | Obtención |
|---|---|---|---|---|---|
| 1 | Pulso | Punto cian, estela circular corta | Equilibrado (baseline) | Gratis | Inicial |
| 2 | Tesla | Arco violeta, chispas zigzag | +1 objetivo de cadena | 800 CR | Tienda |
| 3 | Aegis | Escudo dorado, anillo al impactar | Ignora 1 bomba / ciclo | 1500 CR | Tienda (nodo `aegis` 1) |
| 4 | Crono | Reloj morado, estela de manecillas | +1 s en Crono | 2200 CR | Tienda |
| 5 | Nova | Estrella dorada, cola de chispas cálidas | +10 % pago Nova | — | Jefe sector 2 |
| 6 | Prisma | Rombo magenta, reflejo especular | +8 % golpe reflejado | — | Jefe sector 3 |
| 7 | Criogénico | Copo azul, escarcha al toque | −20 % hielo | — | Jefe sector 4 |
| 8 | Núcleo | Core blanco/dorado, halo pul-sante | +15 % todo, multiplicador final | 10 FN | Prestigio (no vendible por CR) |

---

## 5. Prestigio — «Reinicio de Núcleo»

1. **Requisitos iniciales:** jefe de sector ≥2 batido y `creditosLifetime ≥ 10 000`.
2. **Cálculo:** `FN ganados = floor(sqrt(creditosLifetime / 10000)) + (bonusJefe ? 1 : 0)`.
3. **Se conserva:** FN, historial de Sectores, Chips Legendarios desbloqueados, racha diaria, Archivo.
4. **Se reinicia:** Créditos, nodos, Chips comunes/raros/épicos, Cursores comprados, mejoras básicas.
5. **Se endurece:** cada prestigio suma `+0.12` al multiplicador de vida de jefes y `−0.03 s` a la telegrafía (suelo 0.55 s), como la Ascensión acumulativa actual.
6. **Narrativa:** la cabina se apaga; el núcleo se reinicia con fragmentos de la máquina anterior. Cada FN es un «recuerdo» que hace más rápida la siguiente lectura, no más lenta la máquina.
7. **Criterio de salida:** el prestigio nunca puede ejecutarse en pausa, durante un jefe vivo ni con automatización detectada.

---

## 6. Reglas anti-automatización

| Riesgo | Regla |
|---|---|
| Auto-tap / macro | Solo eventos `PointerEvent.isTrusted`; intervals <80 ms o desviación <5 ms se ignoran y muestran aviso |
| Bot de lectura perfecta | La ventana Perfecto depende del tiempo de reacción humano; se exige variabilidad mínima entre 5 toques |
| Eco offline | Tope 4 h, 50 % de eficiencia y requisito de partida activa en 24 h |
| Jefe pereza | Los jefes solo bajan vida con impactos válidos; Nova quita un `5 %`, nunca remata |
| Multi-cuenta | Sin IAP ni multijugador; el diario publica una sola run por fecha y usa firma `O9-...`; el servidor es opcional y configurable |
| Compra de ventaja | Cursores son cosmetic+mecánica, pero todos se obtienen jugando o con FN |

---

## 7. Revisión de balance (inicial)

| Palanca | Riesgo | Ajuste sugerido |
|---|---|---|
| Probabilidad Nova 3.5–11 % | Puede volver el cierre automático | Bajar a 2–7 % si >15 % de ciclos terminan con Nova |
| Pago Nova con tablero `5×4` | Inflación de CR | Reducir `BALANCE.core` / `BALANCE.nova.coreValues` (p. ej. 15/30/15) |
| Eco 5 % del ritmo activo | Juego idle | Mantener ≤5 % y cortar a 4 h offline |
| Fragmentos √escala | Prestigio demasiado rápido | Subir divisor 10 000 → 25 000 si <40 min por FN |
| Rareza Legendario ×3 | Rompe curva | Limitar a 2 copias y slots de Chip |
| Cursores de jefe | Pay-to-win percibido | Ningún cursor otorga ventaja exclusiva de jefe; solo estética+defensa |

**Criterios de salida del incremento:** 60 FPS estables en gama media, input→SFX <100 ms, nuevo jugador entiende Nova en <15 s (glifo de estrella + explosión visible), y la contribución pasiva nunca supera el 10 % de los CR totales en una sesión de 10 minutos.

---

## 8. Efectos avanzados implementados en la build web

| Efecto | Implementación | Coste estimado |
|---|---|---|
| Explosión Nova | 2 anillos desfasados con `lighter`, destello central, 0.75 s | 2 arcs/frame |
| Hit-stop | `hitStopTimer` congela `dt` 0.12 s | 0 |
| Screen shake | Intensidad 18 con decaimiento ×0.85 | 0 |
| Ripple de toque | 12 máx., 0.35 s, cian tenue | ≤12 arcs/frame |
| Partículas con estela | `px/py`, gravedad ligera, drag, tope 260 | 260 líneas máx. |
| Banda de escaneo Pesadilla | Rectángulo translúcido reutilizado del antiguo Overdrive; 5 s tras el Falso Final | 1 fill/frame |

`Overdrive` ya no existe como mecánica: su banda, destello y halo han abandonado el bucle y ahora pertenecen al Falso Final. Todos los efectos respetan `__reduceFlash` y el modo daltónico usa forma (estrella/diamante/copo) además de color.

---

## 9. Catálogo ampliado en la build web (20 / 5 / 10)

Las secciones 2–4 describen el diseño incremental original (15 nodos, 15 Chips, 8 Cursores). La build web incorpora además un catálogo jugable ampliado. **La fuente única de verdad es `js/content.js`; todos sus valores son iniciales y ajustables.**

| Bloque | Cantidad | Dónde se compra/equipa | Persistencia |
|---|---|---|---|
| Habilidades | 20 (`ABILITIES`) | Pantalla Mejoras → «20 HABILIDADES · ÁRBOL DE REFLEJOS» | `progress.abilities[id] = nivel` |
| Chips nuevos | 5 (`CHIPS_EXTRA`) | Pantalla Mejoras → «5 CHIPS NUEVOS» | `progress.unlocked[]` |
| Cursores | 10 (`CURSORS`) | Mejoras → «10 CURSORES» y prep → «CURSOR» | `progress.ownedCursors[]`, `selectedHammer` |

**Reglas de integridad**

- `resetModifiers()` + `applyModifiers()` se ejecutan en cada `startCycle()`: ningún modificador se filtra entre ciclos.
- El Ciclo Diario fuerza `pulso / sin chips / sin mejoras / sin habilidades`, preservando la comparabilidad por semilla.
- Caché de Chips (`ab_cache`) amplía los slots de 2 a 3/4; la UI lo refleja en `CHIPS (n)` y lo valida al seleccionar.
- Los Cursores no son pay-to-win: los de tienda se compran con CR, los de jefe exigen derrotar al Núcleo Espejo/Prisma/Criogenerador y el de prestigio exige una Ascensión.
- Cada Cursor tiene glifo/estela propia en `js/render.js`, timbre propio en `CURSOR_SOUND` (`js/audio.js`) y una habilidad mecánica distinta en `CURSOR_EFFECTS`.
- El combo es el multiplicador dominante: `1 + min(combo,50)·0.04`, aplicado **después** de puntuar cada golpe (primer golpe ×1). `Sincronía` conserva una fracción del combo, pero nunca lo crea desde cero.
- Nova sigue siendo recompensa: rara, nunca en Jackpot, limpia solo los núcleos presentes en la explosión, paga su valor real, no cuenta como bomba y conserva el combo. `SURGE NOVA` / `Resonancia Nova` aumentan pago y radio y añaden un tercer anillo visual.

**Criterio de salida del catálogo:** 83/83 tests (`game` + `accounts` + `leaderboard` + `mirror-nv3`), `node --check` limpio en todos los módulos, 0 errores de consola en navegador, compras y persistencia verificadas tras recarga, listas visibles y desplazables a 390×844, cuentas separadas por perfil en `datasave`, CRUD con foto validada y borrado de save/caché, layout fluido sin reglas por modelo, HUD separado del tablero en portrait/landscape/escritorio, desincrementación `×3→×2→×1→0` verificada en motor y HUD, purga de rojo con `+1 V`, y latencia input→SFX < 100 ms con evento humano confiable.

---

## 10. Refactorización v2 — reglas jugables y valores iniciales

La implementación reside en `js/balance.js` (constantes), `js/game.js` (motor y fuente de verdad), `js/render.js` (hit-test y FX), `js/input.js` (fases de puntero) y `js/main.js` (cableado tap/arrastre).

### 10.1 Voltaje como vida

| Regla | Valor inicial | Criterio de salida |
|---|---:|---|
| Voltaje máximo/inicial | `100 / 100` | El HUD muestra barra, escalera `×1…×5` y `Cn/999`, nunca un cronómetro |
| Drenaje base | `3.0/s + 0.4/s por sector` | Un ciclo sin golpes termina en ~33 s (menos en sectores altos) |
| Drenaje con jefe | `×0.8` | El jefe no castiga doblemente por ocupar un hoyo |
| Ganancia | normal `+2`, Perfecto `+3`, enlazado `+4`, jefe `0` | Golpear al jefe jamás recarga la barra |
| Subida de tier | al `100`, solo si se rearmó por debajo de `95` | Un llenado = un tier; tope `×5` |
| Reinicio de barra al subir | `100 × 0.15 = 15` | Margen de error antes del siguiente llenado; `0` sigue siendo derrota |
| Persistencia del tier | toda la run (hasta 999 ciclos) | `V×3` sigue vivo tras continuar desde resultados |
| Fin de run | voltaje `0` | Liquida `floor(score/10)` CR y muestra resultados |

### 10.2 Núcleos rojos y clústers

- Tocar un rojo: `−1` combo (`−2` si enlazado), `−8` V y RNG de error; **no** crea combo.
- Arrastrar `≥60 px` hacia un borde: purga y suma `+1 V`; si está enlazado, purga también al compañero con el mismo bonus.
- Dejar escapar un rojo: `−10` V, pero **no** rompe el combo.
- Clúster: ventana de `1.2 s`; el primer golpe trampa y amplía `+0.6 s` la vida de los demás; limpiarlos suma `+1` combo por extra, `+20` puntos por núcleo y conexión visual.
- Aegis absorbe el primer rojo del ciclo sin penalización.

### 10.3 Falso Final y Pesadilla

- Núcleo blanco neón: aparece como máximo una vez por ciclo, con combo ≥5 o voltaje ≤60; fuera del Diario.
- Al tocarlo: `+100 × comboStep × tier`, congela el voltaje `5 s`, activa skin/anuncio de Pesadilla y reutiliza los FX del antiguo Overdrive.
- Se consume en el momento del golpe (`fakeEndings` por ciclo), de modo que un segundo núcleo blanco inesperado no puede volver a activarlo.

### 10.4 Jefes móviles

- Un jefe cada `5` ciclos, dentro de una run de hasta `999`; `5000 × comboStep × tier` al caer. No hay botón de "Modo Jefe" en preparación.
- Rotación de **10 jefes**: Gólem, Espejo, Prisma, Criogenerador, Sobrecarga, Sifón, Taquígrafo, Enjambre, Apagón y Cerrojo. Cada vuelta completa sube el nivel del jefe (`NV1 → NV2 → …`) y endurece su efecto.
- Cada golpe válido quita exactamente `5 %` de la vida máxima (`BALANCE.boss.hitPercent`): 20 impactos lo derrotan. La barra muestra `NV · FASE · %` y baja en escalones constantes. Nova también quita un `5 %`.
- Efectos de entorno por tipo: Gólem aplasta filas; Espejo invierte la lectura; Prisma refleja golpes; Crio congela filas; Sobrecarga vuelve rojos los núcleos; Sifón drena voltaje extra por nivel; Taquígrafo acorta vida y telegrafía; Enjambre acelera los spawns; Apagón oscurece el tablero y acorta la telegrafía; Cerrojo bloquea columnas (2 a partir de NV3).
- Teletransporte cada `3 s` o tras `5` impactos: `0.25 s` desvanecimiento, `0.4 s` llegada, hoyo anterior limpio. Siempre exige juego activo: aparece en un hoyo real y tiene color/glifo propios; golpear al jefe nunca recarga voltaje.

### 10.5 QA de la refactorización

| Verificación | Resultado |
|---|---|
| `node --check` en 9 módulos | Limpio |
| `node --test tests/game.test.mjs tests/accounts.test.mjs` | 64/64 |
| Vaciado de barra | `×3 → ×2 → ×1 → 0` con recarga al 15 %; fin solo en `×0`; reinicio en `×1` |
| Viewport `390×844` (iframe real) | Launcher sin desbordamiento y tablero `5×4` centrado, 20 hoyos, HUD sin solapamiento, 0 errores de consola |
| Cuentas | Launcher con perfiles vinculados; registro/login con hash PBKDF2, sin contraseña en texto plano; dos perfiles con progreso y run independientes |
| Selector de tablero | Los tres `div[data-board]` responden a `pointerdown`; `boardId` persiste en `localStorage` |
| Tap / arrastre rojo | Tap resta combo y V; arrastre `70 px` purga y suma `+1 V`, también en clúster |
| Falso Final | Congela 5 s, activa Pesadilla, termina solo y **no** se dispara dos veces |
| Jefe | Golpe sin voltaje, teletransporte real, derrota notifica una vez, `5 %` por golpe y 20 impactos |
| Rotación de jefes | 10 tipos únicos; el ordinal 11 vuelve a Gólem en `NV2` |
| Entornos de jefe | Sifón drena extra, Taquígrafo/Enjambre aceleran, Apagón acorta telegrafía, Cerrojo bloquea columnas |
| Barra al subir tier | Reinicia en `15` (15 %); tope `×5` y `0` sigue cerrando la run |
| Valor de núcleos | Base mínima `20`; Crono `40`, Nova `60`, blanco `100`; clúster `+20` por núcleo |
| Preparación | Sin botón "MODO JEFE"; el jefe aparece solo cada 5 ciclos |
| Nova | Una explosión que paga el valor real de los núcleos eliminados; no limpia núcleos posteriores |
| Ritmo de aparición | `2.2 s → 0.35 s` entre núcleos a lo largo de 180 s |
| Resultados | Sin replay del error; tarjeta con informe completo de la run |
| Diario | `3×3`, sin jefe, sin blanco, `pulso` y carga vacía |

### 10.6 Responsive fluido y HUD sin solape

| Decisión | Implementación | Criterio |
|---|---|---|
| Viewport y zonas seguras | `100dvh` + `viewport-fit=cover` + `env(safe-area-inset-*)` en pantallas, overlay, editor y aviso flotante. | El contenido respeta marcas/notch sin recortar botones ni el inicio de listas. |
| Objetivos táctiles | Mínimo `44×44 px` en botones, pestañas de acceso, enlaces de carpeta y selector de foto. | Ningún control medible queda por debajo de `44 px` en `320×568`. |
| Tablero HUD-aware | `Renderer.computeBoard()` mide `hud.getBoundingClientRect().bottom` y reserva además una franja inferior; `ResizeObserver`, `resize`, `orientationchange` y `visualViewport` recalculan. | Separación HUD→tablero ≥ `40 px` y separación tablero→borde inferior ≥ `40 px` en los tamaños verificados. |
| Sin ajustes por modelo | Se eliminó el bloque por `max-height: 560px` que ocultaba el contexto del HUD y movía diversas pantallas; el layout crece con scroll y `justify-content: safe center`. | Los mismos estilos sirven para móvil estrecho, landscape y escritorio; no se recolocan pantallas completas. |

| Viewport | HUD | Tablero | Separación superior / inferior |
|---|---|---|---|
| `320×568` | 167 px | 285 px | 52 / 64 px |
| `390×844` | 170 px | 367 px | 141 / 165 px |
| `844×390` (landscape) | 193 px | 110 px | 45 / 42 px |
| `1280×720` | 193 px | 389 px | 57 / 81 px |

### 10.7 Ciclo 11: verificación ampliada

| Verificación | Severidad | Causa / reproducción | Corrección o evidencia | Criterio de salida |
|---|---|---|---|---|
| Medición en Android real (FPS y latencia) | **Alto** · pendiente de hardware | Sin dispositivo Android ni `kotlinc` en este entorno; Chromium headless no representa la GPU ni el audio de un móvil. | Panel opcional `?qa=1`: muestra FPS medio/mínimo, latencia evento→procesamiento, latencia audio y número de muestras; botón **COPIAR MÉTRICAS** y `window.__OVERCLOCK.getMetrics()`. En Chromium dio 143,9 FPS y 16 muestras de latencia: válido solo como comprobación del instrumento. | En gama media real: FPS medio ≥ 55, mínimo ≥ 45 y `p95` de input→SFX < 100 ms durante 3 min con jefe activo. |
| Revisión humana de capturas | **Medio** · pendiente de persona | El modelo de QA no puede interpretar píxeles; solo puede medir geometría y consola. | Capturas guardadas en `docs/qa/`: `c11-launcher.jpeg`, `c11-prep.jpeg`, `c11-playing.jpeg`, `c11-pause.jpeg` y `c11-320x568.jpeg`. | Una persona confirma legibilidad del HUD, jerarquía visual, ausencia de solapes y coherencia neón/metal en las cinco capturas. |
| Prueba con lector de pantalla / teclado | **Alto** · corregido | `onClick` y los delegados escuchaban solo `pointerdown`: Enter/Espacio no activaban botones y `preventDefault()` impedía el foco táctil. Los toasts duplicaban el texto en dos-regiones vivas. | `click` en botones nativos; región única `#a11y-live` con `announce()`; anuncios solo de hitos (tier, jefe, pausa, resultados, errores); foco al cambiar pantalla y al cerrar diálogos; `role=radiogroup/tabpanel/group`, `aria-label` en compras y `trapFocus` + Escape en editor y pausa. Lighthouse accesibilidad **1,00** con 0 audits fallidos; Enter en pestañas, submit y `CAMPAÑA`; Espacio en chips; Escape→Tab→Escape en pausa verificado. | Recorrido completo launcher→prep→ciclo→pausa→reanudar usando solo teclado, sin foco perdido y con anuncios no saturados. TalkBack real sigue pendiente. |
| Estrés A3 + Espejo | **Medio** · verificado | Caso límite: tablero `5×4`, jefe Espejo NV3, inversión, rojos, clúster y subida de peldaño a la vez; la instantánea no restaura `cols/rows` por sí sola. | `tests/mirror-nv3.test.mjs` prepara el tablero antes de `applyResumeState`. 4 pruebas nuevas cubren 20 hoyos, HP NV3, inversión→rojo, clúster+purga+peldaño y restauración. | Los 4 casos pasan y el jefe sigue en un hoyo real tras restaurar; suite total **83/83**. |
| Fuentes offline | **Medio** · corregido | `css/style.css` importaba Orbitron/Rajdhani desde Google Fonts y `index.html` tenía un `preload` al mismo dominio: el juego dependía de red pese a ser code-only. | Se eliminaron `@import` y `preload`; las variables `--font-display` y `--font-ui` usan copias locales si existen y una pila del sistema si no. | 0 peticiones a `fonts.googleapis.com`/`fonts.gstatic.com` tras recarga con caché ignorada; `node --check` y suite en verde. |
| Decisiones de alcance | **Bajo** · documentado | El canvas era enfocable como imagen pero no ofrecía control por teclado; la tabla y el selector de carpeta nativa dependen de gesto humano. | Se quitó `tabindex="0"` del canvas y el estado se anuncia por `#a11y-live`; no se simula el selector de carpetas. | Sin regresiones de foco; el selector nativo se valida manualmente en Android. |

**Supuestos pendientes:** medición de FPS y audio en Android físico (sin dispositivo ni `kotlinc` en este entorno); validación visual humana de las cinco capturas; latencia acústica extremo a extremo con evento `isTrusted` y dispositivo real; ejecución de TalkBack en Android; el selector nativo de carpeta requiere un gesto humano y no se puede automatizar en QA, pero el botón y el fallback se verificaron en navegador. El selector de tablero se corrigió durante la QA anterior: el delegado buscaba `button[data-board]` y las opciones son `div`.

### 10.8 Ciclo 12: contenedor Android para emulate e instalación

| Elemento | Severidad | Causa / reproducción | Corrección o evidencia | Criterio de salida |
|---|---|---|---|---|
| Abrir el juego en Android Studio | **Alto** · resuelto y verificado | El repositorio solo tenía `index.html`, `js/` y `kotlin-skeleton/` sin `settings.gradle.kts`: Android Studio lo abría como carpeta y no había botón **Run**. | Proyecto Gradle real en `android/`: AGP `8.13.1`, Kotlin `2.4.0`, `minSdk 24`, `targetSdk 36`, Java 17, sin AndroidX. `MainActivity.kt` crea una WebView a pantalla completa. | `.\gradlew assembleDebug` → `BUILD SUCCESSFUL`; `adb install -r` → `Success` y `am start` abre `com.overclock9.app/.MainActivity` en emulador Pixel Fold API 35. |
| Módulos ES dentro de la APK | **Alto** · resuelto y verificado | Cargar `file:///android_asset/index.html` bloquea `<script type="module">` por CORS y deja la pantalla de carga congelada. | `shouldInterceptRequest` sirve `assets/web/` bajo `https://overclock9.local/`, con MIME `application/javascript` para `.js`, `Cache-Control: no-store` y sin tráfico de red. | Logcat `OverclockQA` en el emulador: `{"url":"https://overclock9.local/?qa=1","launcher":true,"api":true,"qa":true,"main":true,"mode":"fallback"}`. Sin errores JS en consola; captura `docs/qa/c12-emulador-inicio.png`. |
| Guardado sin API de carpetas | **Medio** · resuelto por diseño | `window.showDirectoryPicker` no existe en WebView, así que el botón **ELEGIR CARPETA DATASAVE** no tendría sentido. | `AccountManager.supportsFs` es `false` y el delegado oculta el botón; el juego usa el datasave virtual en almacenamiento local, con el mismo formato de cuentas y partidas. | El propio logcat confirma `mode: "fallback"` dentro de la WebView; el botón de carpeta queda oculto por `supportsFs=false`. |
| Copiar métricas en el móvil | **Medio** · resuelto | `navigator.clipboard.writeText` depende de permisos del navegador; dentro de una WebView puede fallar. | Puente `@JavascriptInterface OverclockAndroid.copyMetrics()` usa `ClipboardManager` nativo; `js/main.js` lo prefiere y mantiene el portapapeles web como respaldo. | El botón **COPIAR MÉTRICAS** del panel `?qa=1` muestra `COPIADO` y el JSON queda en el portapapeles de Android. |
| Actualización del juego web | **Bajo** · documentado | La APK lleva una copia de los archivos web; editar `js/` en la raíz no la actualiza solo. | `android/README.md` indica cómo recopiar `index.html`, `css/` y `js/` a `app/src/main/assets/web/` y reconstruir. | Tras cualquier cambio web se recopia y se ejecuta `assembleDebug` antes de medir. |

**Supuestos pendientes del Ciclo 12:** la validación en emulador Pixel Fold API 35 usa SwiftShader y registró hasta 318 frames omitidos por el compositor, así que sus FPS no sustituyen a un dispositivo físico; TalkBack y la latencia acústica real siguen pendientes; el botón **COPIAR MÉTRICAS** del puente nativo y el selector de carpeta (inexistente en WebView) requieren prueba con gesto humano; el APK de depuración no está firmado para publicación, hace falta un `signingConfig` y `assembleRelease` para distribuir.

### 10.9 Ciclo 13: app de Windows, PWA y archivo de Android

Decisión de alcance: antes de seguir con móvil, el juego debe funcionar y actualizarse como app nativa de PC y como PWA. El contenedor Gradle/Kotlin se archiva en el tag `android-webview-v1` y se elimina del árbol; no se mide ni se promete nada en Android en este ciclo.

| Elemento | Severidad | Causa / reproducción | Corrección o evidencia | Criterio de salida |
|---|---|---|---|---|
| Ejecutable de Windows | **Alto** · resuelto | No existía forma de jugar sin servidor ni de regenerar un binario tras cambiar el juego. | Electron `38.1.2` + electron-builder `26.18.0`. `build.bat` valida archivos y sintaxis, empaqueta y copia `OVERCLOCK9.exe` a la raíz; también salen el portable y el instalador NSIS en `dist/`. Modos `--dev`, `--watch`, `--check`, `--serve` y `--dir`. | `build.bat --check` arranca sin errores de consola; `build.bat` genera los tres ejecutables y el portable abre el juego. |
| Origen seguro y aislamiento | **Alto** · resuelto | `file://` rompe los módulos ES y deja un origen opaco para `localStorage`/IndexedDB. | Esquema propio `app://overclock9/` registrado como `standard` y `secure`, servido con `protocol.handle` + `fs.readFile` (funciona dentro de `asar`). Ventana con `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, instancia única, navegación externa bloqueada y menú propio. | Sin errores de módulos; las pruebas `tests/desktop.test.mjs` verifican las banderas de seguridad y el preload solo expone `window.overclock`. |
| Pérdida de foco y controles de PC | **Medio** · resuelto | `Alt+Tab` podía dejar una partida activa corriendo; no había hover con ratón ni pantalla completa por tecla. | `js/desktop.js` pausa y guarda tras 350 ms sin foco, `M` alterna audio, `F`/`F11` alternan pantalla completa; `js/input.js` ignora botones secundarios y evita el menú contextual; `js/render.js` resalta el hoyo bajo el cursor. | Guion `tests/qa/play.js` deja una partida real corriendo y captura HUD y tablero; sin errores de consola. |
| Tablero en pantallas grandes | **Medio** · resuelto | La celda crecía sin límite y el tablero podía quedar descentrado al crecer el HUD. | `Renderer.computeBoard()` limita la celda (`140 px` en PC) y centra el tablero en el area disponible; las reglas CSS de escritorio son aditivas y no tocan las reglas móviles. | Capturas `1280×800` y `1920×1080`: tablero centrado, sin recorte y con separación del HUD. |
| Datasave nativo | **Medio** · resuelto | En la app de escritorio no tiene sentido pedir una carpeta con `showDirectoryPicker`, y el launcher decía «NAVEGADOR». | `AccountManager.supportsFs` es `false` en Electron; el estado se guarda en `app.getPath('userData')` (`%APPDATA%\overclock9`) y Ajustes muestra **EXPORTAR / IMPORTAR / ABRIR CARPETA** con diálogos nativos. La etiqueta dice **DATASAVE · EQUIPO**. | Guion `tests/qa/menu.js` confirma la etiqueta; importación valida la firma del JSON, limita entradas y recarga tras reemplazar `localStorage`. |
| PWA instalable | **Medio** · resuelto | La versión navegador no podía instalarse ni actualizarse limpiamente. | `manifest.webmanifest`, iconos 192/512/maskable/apple, `sw.js` con precache + network-first en navegación + stale-while-revalidate en estáticos, botón **INSTALAR APP**, guía manual en iOS y aviso de nueva versión. `?nosw=1` desregistra para QA. `js/pwa.js` no registra nada dentro de Electron. | Service worker activo en `localhost`, 0 errores de consola, botones ocultos cuando no hay prompt; `sw.js` usa la caché `overclock9-v3` para forzar la renovación de assets. |
| Firma del binario | **Bajo** · documentado y pendiente | El `.exe` se genera sin certificado de código firmado. | SmartScreen avisa la primera vez; se documenta el paso *Más información → Ejecutar de todos modos*. Publicación limpia requiere certificado EV o estándar. | No bloquea el uso local; queda como tarea de distribución. |

**Resultado del ciclo:** suite ampliada a **97/97** pruebas (14 nuevas de PWA y escritorio) y prueba de humo de Electron en verde. El layout móvil verificado en el Ciclo 11 permanece intacto porque los cambios de CSS se añaden solo bajo `@media (min-width: 900px)`, `(hover: hover)` y ventana baja/tableta. Quedan para más adelante: firma del instalador, port Android y validación visual humana de las capturas nuevas.

### 10.10 Ciclo 14: fondos opacos y lenguaje visual de menús

| Elemento | Severidad | Causa / reproducción | Corrección o evidencia | Criterio de salida |
|---|---|---|---|---|
| Menús transparentes | **Alto** · resuelto | `.screen` no definía fondo: en móvil y tableta el tablero se veía detrás de launcher, menú, ajustes y resultados, dificultando la lectura. | Fondo base opaco en `.screen` para todos los breakpoints: una sola luz superior cian, un reflejo magenta muy tenue y una base metálica en degradado. Se retira el parche que solo cubría escritorio para que la regla sea única. | Los 10 `.screen` tienen `background-color: rgb(6,6,13)` y degradado opaco de tres capas; se comprueba en 320 px y 1112 px sin desbordamiento horizontal. |
| Superficies dispares | **Medio** · resuelto | Cada panel usaba un `rgba()` distinto, con distinta opacidad y radios. | Tokens `--surface`, `--surface-2`, `--surface-raised` y `--border-strong`; paneles, HUD, pausa, tabla y diálogos pasan a superficies sólidas. Los estados seleccionados o `hover` usan un tinte sobre superficie sólida, nunca transparencia. | Ningún panel menú/pausa queda con `background-color` transparente; el foco y el contraste se mantienen. |
| Renovación PWA | **Medio** · resuelto | Tras cambiar CSS, la caché `overclock9-v2` seguía sirviendo el estilo anterior. | Caché del service worker subida a `overclock9-v3`; el aviso de nueva versión del Ciclo 13 gestiona la actualización. | Recarga con caché ignorada muestra los estilos nuevos; suite en verde. |

**Resultado del ciclo:** 97/97 pruebas en verde, sin errores de consola, y fondos opacos verificados por estilo computado en móvil y escritorio. La estética sigue siendo neón sobre metal oscuro, pero con una sola luz de acento y superficies uniformes: el título `OVERCLOCK 9` conserva el protagonismo y el resto del menú queda en silencio.

### 10.11 Ciclo 15: MEJORAS con interfaz cyber-tech

El prototipo visual de MEJORAS se adapta al lenguaje ya instalado en el juego: mismo HUD diegético, mismas fuentes offline, mismos tokens de superficie y el `AudioManager` existente. No se importan librerías, fuentes ni efectos de sonido externos. La pantalla conserva los identificadores heredados bajo `.up-legacy` para no romper `bindUI()` ni las pruebas.

| Elemento | Severidad | Causa / reproducción | Corrección o evidencia | Criterio de salida |
|---|---|---|---|---|
| Catálogo ilegible | **Alto** · resuelto | Las 20 habilidades, 5 chips base, 5 chips nuevos y 10 cursores estaban en listas largas una debajo de otra. | Tres pestañas: **ÁRBOL DE REFLEJOS** (20 nodos en cuatro ramas con conductores animados e inspector), **10 CURSORES** (carrusel con vista interactiva y compra/equipamiento) y **CHIPS Y CALIBRACIÓN** (carrusel de chips, filtros BASE/NUEVOS/EQUIPADOS, calibraciones Pulso/Tesla y loadout). | Las tres vistas renderizan con `1/2/3`, `←/→` y botones; 20 nodos, 5 tarjetas de cursor centradas en un carrusel de 10 y 3 tarjetas de chip por filtro. |
| Equipamiento desincronizado | **Alto** · resuelto | El nuevo panel de loadout escribía en `game.loadout`, pero `startCycle()` lee `selectedChips` desde PREPARACIÓN, y usaba 1 ranura en vez de 2. | `handleUpgradeChip()` actualiza `selectedChips`, sincroniza las clases de PREPARACIÓN con `syncPrepChips()` y refleja el mismo array en `game.loadout`; todas las vistas usan `2 + ab_cache` ranuras. | Equipar o quitar un chip en MEJORAS cambia la selección vista en PREPARACIÓN y la partida siguiente arranca con ese chip; se mantiene al menos 1 chip equipado. |
| Fondos y superficies | **Medio** · resuelto | El prototipo usaba transparencias y blur que rompían la regla de fondos opacos del Ciclo 14. | `#screen-upgrades` usa base `#07080f` con tres capas opacas; paneles, pestañas y tarjetas usan `--surface`, `--surface-2` y `--border-strong`. Sin `backdrop-filter`. | 0 errores de consola, sin desbordamiento horizontal a 320 px ni a 1112 px; foco visible en nodos, flechas y filtros. |
| Renovación PWA | **Medio** · resuelto | El CSS y el JS nuevos seguían en la caché `overclock9-v3`. | Caché subida a `overclock9-v4`. | Recarga con caché ignorada muestra el rediseño; `npm test` 97/97 y `build.bat --check` en verde. |

**Resultado del ciclo:** la pantalla de MEJORAS mantiene la economía y los efectos reales (`ABILITIES`, `CURSORS`, `CHIPS_EXTRA`, `LEGACY_PRICES`) con una jerarquía más clara y navegable por teclado. Se documenta el riesgo pendiente de validación visual humana de las capturas y se regenera el ejecutable para que `OVERCLOCK9.exe` incluya el rediseño.

### 10.12 Ciclo 16: claridad del HUD, feedback y accesibilidad

Se ejecutó el juego en navegador (1112×670, 390×844 y 320×844) y en Electron con consola vigilada. El motor ya calculaba `run.scoreTotal`, `run.nextBoss`, `voltageArmed`, `jackpotActive`, `clutchActive` y `globalInvertRemaining`, pero la capa DOM solo exponía una parte. No se tocó `balance.js`, `game.js` ni la geometría del tablero.

**Plan priorizado aplicado**

| Prioridad | Elemento | Decisión | Evidencia |
|---|---|---|---|
| **P0** | HUD sin total de run | `#hud-cycle` pasa a `Cn/999 · RUN total` y `#hud-score` recibe `title`/`aria-label` con puntos del ciclo y de la run. | 1112 px: `C1/999 · RUN 1290`; 390/320 px con total de 7 cifras sin desbordamiento ni solape (`boardY > hudBottom`). |
| **P0** | Marcas 15/95 ausentes | Pseudoelementos absolutos en `.voltage-container`; posiciones derivadas de `BALANCE.voltage.emptyRefill` y `rearmBelow`. La barra es `progressbar` y anuncia margen y estado de rearmado sin leer el valor frame a frame. | Estilo computado: marca baja `rgb(255,204,0)`, marca de armado `rgb(0,243,255)`; 0 errores de consola. |
| **P0** | Aviso de próximo jefe | `res-meta` añade `PRÓXIMO CICLO: JEFE` y el anuncio de resultados lo incluye. Solo se calcula en resultados para no propagar el flag `nextBoss` «sticky» durante la partida. | `res-meta` verificado con `run.nextBoss = true`. |
| **P1** | Feedback de estados | Anuncios por transición de Frenesí, Cámara lenta, Lectura invertida y Pesadilla; los popups siguen siendo solo canvas para no saturar al lector. El flash de degradación muestra ahora `×N → ×M · MARGEN 15 %`. | Sin nuevos bloques DOM; `updateHUD()` mantiene su patrón de hitos. |
| **P1** | FTUE y leyenda | La etiqueta del canvas incluye la leyenda de formas del modo daltónico; se conserva la pista táctil del menú. | Texto accesible verificado en DOM. |
| **P2** | Contraste y foco | Textos pequeños a `#8585b8` (≈5.6:1); rings ámbar en pestañas, filtros, puntos, flechas y controles PWA; área táctil ampliada sin cambiar el glifo visible. | 0 desbordamientos en las tres pestañas de MEJORAS a 320 px y 1112 px. |
| **P2** | Modo daltónico | `html.colorblind` con patrones en la barra y contorno en el peldaño activo; se desactiva el filtro de Pesadilla sobre el HUD. | `background-image` pasa de degradado a `repeating-linear-gradient` al marcar la casilla. |
| **P2** | Renovación PWA | Caché subida a `overclock9-v5`. | `npm test` 97/97; `tools/build.mjs --check` sin errores. |

**Resultado del ciclo:** la suite canónica (`npm test`) sigue en 97/97. Conviene aclarar que `node --test tests/` no es la orden válida en este repo: intenta ejecutar `tests/serve.mjs` como test y falla; el script `test` de `package.json` enumera los seis archivos reales. Las capturas `docs/qa/hud-antes-*.png` y `hud-despues-*.png` documentan el estado. Queda pendiente la revisión visual humana de esas imágenes: en este entorno se verificó geometría, estilos computados y consola, no la interpretación de píxeles. Tampoco se añadió control del tablero por teclado: sería una capa de input nueva y queda fuera del alcance de bajo riesgo.

---

### 10.14 Ciclo 18: usuario QA oculto, catálogo ampliado y efectos visuales

Se ejecutó en navegador (1112×670) y en Electron con consola vigilada. El catálogo centralizado en `js/content.js` se amplió y la capa visual ganó efectos especiales sin librerías nuevas.

**Plan priorizado aplicado**

| Prioridad | Elemento | Decisión | Evidencia |
|---|---|---|---|
| **P0** | Usuario de pruebas oculto | Credenciales solo en `local/test-user.local.mjs` (carpeta ignorada por `.gitignore`, regla `local/`). El módulo versionado `js/test-user.js` carga la config vía `import()` dinámico y expone `ensureTestUser(accounts, config)`. Al iniciar crea/actualiza a **Norberto** con **20.000.000 CR**. | Login verificado en navegador: perfil y CR visibles en el menú (`PERFIL: Norberto · CRÉDITOS: 20000000`). `git grep` sobre el índice sin credenciales. |
| **P0** | Catálogo ampliado | `ABILITIES → 30`, `CHIPS → 15`, `CURSORS → 20` con efectos en `ABILITY_EFFECTS`, `CHIP_EFFECTS` y `CURSOR_EFFECTS`. | Tests actualizados a 30/15/20: **97/97** en verde. |
| **P0** | Iconos de chips por código | `chipIcon(id)` y `chipShape(shape)` en `js/content.js`; consumidos por `js/ui.js` en el módulo de chips (SVG inline, sin assets externos). | SVG presente en el DOM de chips y render sin errores. |
| **P0** | Skins animadas de cursor | `UI.cursorSkin(id, ctx, tick, color)` estático con 20 skins (anillos pulsantes, arcos, copos, foco, estasis…); fallback animado. Vista previa con glow ambiental en MEJORAS. | `drawCursorPreview` usa `this.constructor.cursorSkin`; sin errores de consola. |
| **P1** | Efectos especiales | CSS nativo: `.flash-ellipse` (destello elíptico radial), `.glint` (barrido lineal), `.sparkle` (partícula), `.ellipse-pulse` (anillo elíptico), `chipFlash`, `cursorGlow`, `synergyPulse`. Sin librerías nuevas. | Keyframes propios; sin overflow horizontal añadido. |
| **P1** | Guía rediseñada | Tabs pill con hover/foco-visible ámbar, cards con barra superior degradada, listas sin viñetas con `▸`, iconos 40px con glow, leyenda legible. | 4 pestañas navegables; contenido y texto verificados en navegador. |
| **P2** | Renovación PWA | `sw.js` subido a `overclock9-v7` y `js/test-user.js` añadido al PRECACHE. | `npm test` 97/97; `tools/build.mjs --check` sin errores; `sw` regex de VERSION vigente. |

**Resultado del ciclo:** suite canónica en **97/97**, smoke de Electron en verde, consola limpia en navegador, usuario de pruebas operativo con 20M CR y catálogo ampliado renderizado. Pendiente: revisión visual humana de capturas (píxeles) y validación en móvil real.

---

### 10.13 Ciclo 17: Guía, Archivo y Resultados

Se ejecutó en navegador (1112×670, 390×844 y 320×844) y en Electron con consola vigilada. El motor ya exponía `game.getRunReport()`, `progress.bestScoreByBoard`, `dailyRuns`, `dailyStreak` y `getBestScore()`, pero los apartados de informe, archivo y guía no los usaban. Se añadió una pantalla de guía accesible desde el menú y se rediseñaron Archivo y Resultados con cards, gráficas interactivas y carrusel responsivo. No se tocó `balance.js`, `game.js` ni la geometría del tablero.

**Plan prioritario aplicado**

| Prioridad | Elemento | Decisión | Evidencia |
|---|---|---|---|
| **P0** | Guía de juego | Nueva pantalla `#screen-guide` con pestañas JUGABILIDAD / FUNCIONES / MEJORAS / ICONOS (patrón tablist accesible: clic, Enter y flechas ←/→). Acceso desde botón `btn-guia` en `.menu-tools` (grid 6 columnas) y retorno a `btn-volver-guide` con foco en el superior. | `renderGuide()` y `GUIDE_CONTENT` con 24 bloques de reglas; focus-visible ámbar en pestañas; sin errores de consola en los tres tamaños. |
| **P0** | Archivo rediseñado | `#screen-archive` reescrito: 6 KPIs (mejor puntuación, combo, ciclos, jefes, racha diaria, saldo), gráfica interactiva tipo barra con modos TABLEROS / DIARIAS (10 barras, foco y aria-label por barra, lectura en vivo), y 7 cards de detalle (campaña, último ciclo, desbloqueos, run diaria, árbol y equipo, récords por tablero). Pantalla vacía con mensaje y cita cuando no hay registros. | `renderArchive()`, `archiveChartData()`, `renderArchiveChart()`, `bindArchiveChart()`; tabs con estado persistente en `this.archiveChart`. |
| **P0** | Resultados rediseñados | Hero de puntuación (grande, cian), 4 KPIs (combo, perfectos, créditos, mejor marca) y carrusel de 6 grupos del informe (RUN, COMBATE, NOVA, ROJOS Y CLÚSTERES, ECONOMÍA, CARGA) con dots, flechas ←/→, deslizamiento táctil y contador 1/6. Conserva ids `res-record`, `res-score`, `res-combo`, `res-perfect`, `res-credits`, `res-best`, `res-meta`, `res-run-card`. `res-record` se muestra solo al batir récord; `res-best` toma el máximo histórico. | `renderResults()`/`renderRunCard()` adaptados; `resultSlide`, `resultTotal`, `showResultSlide()`/`moveResultSlide()`/`bindResultCarousel()`; anuncios de nuevos récords. |
| **P1** | Pantalla larga | `showScreen()` pone `scrollTop = 0` en pantallas cuyo contenido excede el viewport antes de poner foco (`preventScroll: true`), para no abrir guía/archivo/resultados desplazados hasta el pie. | `screen.scrollHeight > screen.clientHeight` → `scrollTop = 0`; comprobado en guía y archivo. |
| **P1** | CSS responsive | Reglas del ciclo 17 para guía, archivo y resultados en `@media (max-width: 420px)`, `(min-width: 560px)`, `(min-width: 760px)` y `(min-width: 1000px)`: columnas de KPI 4 en escritorio, filas de botones en horizontal, carrusel compacto en móvil y desactivación de transiciones con `prefers-reduced-motion`. | Verificado a 390×844, 320×844 y 1112×670; sin desbordamiento horizontal. |
| **P2** | Renovación PWA | Caché del service worker subida a `overclock9-v6`. | `npm test` 97/97; `tools/build.mjs --check` sin errores; `dist` genera ejecutables. |

**Resultado del ciclo:** las tres pantallas nuevas renderizan y navegan correctamente con ratón, teclado y táctil; la suite canónica sigue en **97/97**. Queda pendiente la revisión visual humana de las capturas en los tres tamaños: aquí se verificó geometría, estilos computados, consola y comportamiento de teclado, no la interpretación de píxeles.
