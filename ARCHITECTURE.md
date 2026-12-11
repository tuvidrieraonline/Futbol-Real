# Arquitectura técnica — etapa 01

## Límite actual

La entrada web es `index.html` → `src/game.js`. Este último coordina el bucle de simulación fija, los eventos de interfaz, el menú y las acciones de partida. `src/render.js` solo dibuja a partir de una vista del estado vivo: no avanza el reloj, el partido ni la carrera. `src/physics.js`, reglas de dominio y proyecciones de interfaz son módulos ES sin DOM. No hay backend ni multijugador operativo. El arte geométrico, el barrio ficticio y las señales sintetizadas de audio son **provisionales**.

## Contratos y dueños

| Módulo | Interfaz actual | Responsabilidad y límite |
| --- | --- | --- |
| `src/architecture/game-state.js` | `createGameState(initial, events)` → `current`, `replace`, `update`, `snapshot` | Raíz única mutable: jugador, balón, carrera, partido, entrenamiento, arqueros y cámara. `replace` conserva la identidad de la raíz al cargar; `update` valida un borrador antes de aplicarlo. |
| `src/architecture/event-bus.js` | `createEventBus()` → `on`, `once`, `off`, `emit` | Eventos síncronos desacoplados, con fallas agrupadas si no hay manejador de error. |
| `src/architecture/scene-manager.js` | `createSceneManager()` → `transition`, `setOverlay`, `current`, `paused` | Escenas menú, mundo, entrenamiento y partido; teléfono como superposición que pausa. Rechaza transiciones inválidas. |
| `src/architecture/config.js` | `createConfig(overrides)` | Configuración validada de paso, límite de delta, píxeles, cámara, cancha y esquema de guardado; valores comunes sin copias divergentes. |
| `src/render.js` | `createRenderer(canvas,{onFps,maxPixelRatio})` → `drawFrame`, `buildings` | WebGL y cámara; lee el estado compartido. No cambia la simulación. |
| `src/world.js` | `buildWorld({add,cube,sphere,...})` | Escena geométrica provisional y huellas de edificios; la colisión usa esas mismas huellas. |
| `src/characters.js` | `drawHuman(...)` | Representación humana geométrica provisional, sin animación esquelética definitiva. |
| `src/physics.js` | `STEP`, `PITCH`, `clamp`, `stepBall`, `crossedGoal`, `stepKeeper`, `keeperSave` | Física pura de balón/arquero y dimensiones inmutables de la cancha. |
| `src/input.js` | `createInputState`, `movementIntent`, `bindKeyboard` | Estado transitorio de teclas/táctil e intención de movimiento; el adaptador de mando permanece en el coordinador. |
| `src/football.js` y `src/match.js` | `createMatch`, `advanceMatch`, sanciones/reanudaciones y resultados | Interfaz estable y reglas actuales del partido. |
| `src/ai.js` | `moveOpponent` | Política local determinista de persecución/posición; NPC autónomos y conversaciones siguen pendientes. |
| `src/competitions.js` y `src/season.js` | fixture, tabla, resultado y avance anual | Interfaz estable y simulación juvenil existente. |
| `src/life.js` y `src/economy.js` | `careerAction`, `spend`, `earn` | Decisiones de vida y contabilidad básica que mutan las referencias de la misma raíz. |
| `src/ui.js` | `phoneView(app,current)` | Texto del teléfono derivado del estado; el coordinador conecta botones reales. |
| `src/audio.js` | `createAudioSystem(events,{contextFactory})` | Puerto opcional Web Audio; señales provisionales en eventos de tiro/gol, sin archivos o servicios externos. |
| `src/persistence.js` | `createSaveStore`, `decodeGameSave`, `restoreMatch`, `restoreTraining` | Tres espacios v3, lectura de v01/v02 en el primero, validación y restauración coherente. |
| `src/multiplayer.js` | `validateCommand` | **Solo contrato de protocolo**; valida envolventes de comandos, no existe transporte, servidor ni modo online. |
| `src/core.js` | `createCareer`, `advanceWeek`, `finishCareerMatch`, etc. | Orquestación de carrera existente y exportaciones de compatibilidad. Se migrará internamente en la etapa dueña sin quebrar guardados. |

`game.js` mantiene alias locales de los objetos vivos por compatibilidad con el bucle existente; cuando carga o crea partido, entrenamiento o balón, sincroniza esos alias con `gameState.current`. El guardado toma una instantánea de esa raíz. El render recibe referencias de lectura y el bus solo comunica hechos; ningún módulo de dominio importa `game.js` o `render.js`. `tests/architecture.test.js` recorre el grafo de imports para rechazar ciclos.

## Eventos y estados

Los eventos usados ahora incluyen `scene:changed`, `scene:overlay`, `state:replaced`, `state:updated`, `save:written`, `save:loaded`, `training:started`, `training:finished`, `match:started`, `match:finished`, `football:kick`, `football:goal` y `ui:notification`. Los módulos no deben alterar resultados a partir de textos de interfaz: las reglas deciden primero, el evento informa después.

El partido y entrenamiento solo pueden iniciarse desde mundo; el teléfono es una superposición de pausa. El estado de escena se reconstruye del partido/entrenamiento guardado al continuar. El formato serializado conserva `version:3`, jugador, balón, carrera, partido, entrenamiento, arqueros, cámara y último toque; `decodeGameSave` normaliza valores y partidas antiguas. `createSaveStore` conserva las claves `futbol-real-v03`, `-2` y `-3`.

## Construcción y verificación

- `npm run check`: sintaxis de todos los módulos `src/`.
- `npm test`: reglas, arquitectura sin ciclos, render sin mutación, recuperación de estados y recorrido de menú/partido/temporada con DOM/WebGL simulado.
- `npm run build`: genera `dist/Futbol-Real.html` a partir de los mismos módulos, sin entradas remotas.
- `npm run smoke`: servidor HTTP efímero y respuesta 200 para entrada, módulo de juego y HTML único.
- `npm start`: servidor local para prueba manual WebGL en navegador real.

La compatibilidad visual, controles físicos y FPS deben verificarse en Chrome/Edge cuando haya un navegador ejecutable. La etapa 01 permanece en **implementación parcial** hasta esa aceptación; las etapas 02–32 conservan sus propias funciones y criterios en `ROADMAP.md`.

## Etapa 02 — capa de menú y modos

`src/menu.js` exporta `MENU_ROUTES` y `createMenuNavigation(root,{onSelect,onBack})`: rutas y traducción de clic, flechas y Escape a selección/retroceso. `game.js` adapta el mando estándar al mismo controlador; el menú no crea estado paralelo de carrera. `mode` distingue carrera, partido rápido y entrenamiento libre; los dos últimos usan la misma raíz `gameState` durante la sesión y conservan una instantánea de carrera suspendida sólo para restauración, sin escritura de guardado. `openMenu` guarda silenciosamente la carrera y pausa la simulación; `resumeGame` recompone escena de mundo/partido/entrenamiento sin reinicializar reloj o marcador. `load` reemplaza la raíz con el guardado v3 y restaura la escena. Las preferencias de interfaz usan una clave independiente (`futbol-real-settings-v1`), separada del estado de carrera. `createRenderer.setPixelRatio` y `createAudioSystem.setVolume` aplican los cambios; WebGL y audio siguen siendo provisionales. Controles configurables por acción, multijugador y perfiles de cuenta pertenecen a etapas posteriores.

La clave `futbol-real-last-slot` apunta al último espacio cargado o guardado para «Continuar». Sólo se usa si dicho espacio contiene una partida válida; las claves de guardado versionado permanecen iguales.

## Etapa 03 — preferencias y capacidades

`src/settings.js` exporta `createSettingsStore(storage)`, `validateSettings(raw)`, `presetSettings(current,preset)`, `DEFAULT_SETTINGS`, `KEY_CHOICES` y `supportedSettings()`. Una sola preferencia validada `futbol-real-settings-v2` se carga al inicio; si falta, migra la clave v1. Es un ajuste de dispositivo ajeno a la raíz de carrera v3, por lo que cambiar de slot no duplica preferencias. Rechaza números fuera de rango y conflictos de teclas/botones; restaurar predeterminados persiste inmediatamente.

Adaptadores efectivos: `render.setPixelRatio` escala framebuffer según DPR, `render.setRenderDistance` recorta estáticos y ajusta proyección/niebla, y `game.js` limita llamadas a `drawFrame` sin bajar la frecuencia de la física. El perfil automático modifica resolución gradual según FPS observados. `audio.setVolume/setEffects` aplica ganancia a los únicos efectos existentes. El partido `createMatch(duration)` guarda `totalDuration`; `restoreMatch` valida/migra este campo y conserva la pausa. `advanceMatch(...,opponentSpeed)` propaga velocidad al agente local. El bucle multiplica tiempo simulado y tasas de energía/hambre según preferencias. Input usa el mapa actual para seis acciones y cuatro botones de mando, además de sensibilidad/zona muerta; vibración depende de `vibrationActuator` disponible. La cámara global se aplica al guardar ajustes o cargar/iniciar carrera. El menú declara capacidades futuras sin mutar estado.

El control de movimiento WASD/flechas/stick izquierdo sigue fijo. Las opciones de idioma, subtítulos, sombras, texturas, reflejos, antialiasing conmutable, música y audio narrativo dependen de activos o sistemas que no existen; ninguna preferencia inventada se guarda para fingir soporte. Rendimiento y compatibilidad física siguen sin medirse.

## Etapa 04 — identidad y visor

`src/player-creator.js`: `createPlayerProfile(raw)` normaliza/valida todas las elecciones; `randomPlayerProfile(rng)` produce perfil válido sin servicio externo; `createPlayerOrigin(profile,rng)` deriva recursos/atributos y potencial. `ageOn` y `ageInGame` computan cumpleaños. El perfil vive en `gameState.current.state.identity`; `career.potential` es un límite no mostrado en UI, no una promesa de éxito. El mismo formato v3 guarda ambos; `decodeSave` filtra datos nuevos y mantiene la edad histórica cuando la partida vieja carece de identidad.

`createRenderer(canvas,{preview:true})` usa WebGL y `drawHuman` compartido, oculta la geometría del mundo y orbita cámara alrededor del personaje. El editor no crea una demo separada; al confirmar, su perfil alimenta el estado real de carrera. `drawHuman` recibe el perfil para colores/proporciones/ropa y animación de pierna hábil. El resultado visual es un maniquí geométrico temporal. La simulación usa contexto familiar en `careerAction`, edad por cumpleaños en avance semanal/HUD, altura/peso en movimiento y dificultad de vida en desgaste. La selección de ciudad y género persiste sin sistema urbano/social implementado; no añadir estados paralelos para fingirlos.

## Persistencia integral v4 (etapa 05)

`src/save-management.js` encapsula tres espacios `futbol-real-v04[-2|-3]`, con sobre `{format,version,meta,game,settings,checksum}`, respaldo del sobre anterior válido en `-backup`, importación/exportación y borrado confirmado desde `src/game.js`. `game` usa la versión 3 de simulación validada por `decodeGameSave`; `createCareerStore` lee las claves v1/v2/v3 como migración diferida y nunca las sobreescribe al migrar. El checksum FNV detecta corrupción accidental; no es autenticación criptográfica. `createSaveSyncPort` define push/pull para un transporte futuro, sin credenciales ni backend. Las colecciones futuras residen en `career`; la raíz `createGameState` sigue siendo única.

La recuperación restaura la última copia válida; un fallo de cuota o cierre entre escrituras puede dejar una copia anterior, sin garantía transaccional del almacenamiento local. La exportación es una copia portable. La importación solo acepta un espacio vacío y valida formato, dominio y checksum. La configuración global permanece en su clave previa y también viaja en el sobre exportado.

## Ruta gráfica de etapa 06

`game.js` selecciona `createPbrRenderer` cuando hay WebGL 2 y conserva `createRenderer` de WebGL 1 como alternativa. Ambos reciben el mismo snapshot y exponen `drawFrame`, `buildings`, `setPixelRatio`, `setRenderDistance`; el nuevo añade `setQuality`, `loadModel`, `setReferenceVisible` y `dispose`. La física y colisión consumen las huellas de `buildWorld`, sin duplicar el estado persistente. Three.js está fijado en `package-lock.json`; `index.html` resuelve imports mediante import map tras `npm ci`; `build-offline.py` usa esbuild para un solo HTML autónomo sin acceso de red.

Los materiales usan metalness/roughness y textura original procedural con normal/occlusion map; PMREM de ambiente de estudio para reflejos de materiales, sol con PCF, tone mapping ACES y MSAA del contexto. La oclusión actual es un mapa de material, no SSAO. Las primitivas repetidas se agrupan en `InstancedMesh` por celdas de 20 m; las esferas distantes cambian a geometría reducida. `GLTFLoader` con `MeshoptDecoder` acepta archivos locales validados y carga asíncrona luego del primer fotograma; sin recursos reales licenciados en el manifiesto por ahora. KTX2 necesita transcoder y empaquetado adicional. Comparar visualmente perfiles y medir FPS reales permanece pendiente hasta disponer de navegador con GPU.

## Etapa 07 — rig compartido

`physical-development.js` es una función pura de perfil, edad y fitness. `human-rig.js` crea un árbol de 17 `THREE.Bone`, ocho `SkinnedMesh` (torso, extremidades, cuello), buffers `skinIndex/skinWeight` y `AnimationMixer` con clips de idle, walk/run, aceleración/freno/giro, salto, sentarse, descansar, hablar y rematar. `setAppearance` intercambia materiales de piel/cabello/ojos y vestimenta sin recrear el esqueleto. `update` interpola clips, orienta el cuerpo y recibe un muestreador de terreno para correcciones limitadas de tobillos; la cancha actual es plana.

`pbr-scene.js` reutiliza rigs por identificador para jugador, porteros, compañeros, rivales y NPC; `human-preview.js` instancia el mismo contrato en el editor. La edad y fitness provienen de `gameState.current`, sin segundo estado de simulación. `animationCue` de UI es solo temporal y no se guarda; las acciones de vida y su coste siguen en `life.js`. WebGL 1 conserva `drawHuman` provisional; las animaciones esqueléticas requieren WebGL 2.

## Etapa 08 — entrada y cámaras

`src/input.js` expone `movementIntent(keys,touch,pad,bindings)`, `readGamepad(gp,deadzone)` con zona muerta radial, `createDeviceTracker` y perfiles `CONTROL_PROFILES`; el DOM se limita al adaptador de `game.js`. Los sticks usan Gamepad API de distribución estándar: el identificador identifica etiquetas PlayStation/Xbox/genérico, sin prometer una asignación no estándar. Las acciones se calculan una vez y la simulación consume intención, no eventos de dispositivo. `src/settings.js` extiende la clave v2 sin migración destructiva con `fov`, movimiento, salto, cámara y carrera de mando configurables. No se añade un segundo estado persistente. `src/camera.js` calcula una pose pura `cameraPose` y colisión contra las huellas y alturas de `buildWorld`; ambos renderizadores reciben `snapshot.view` compartido. `createFreeCamera` mantiene solo posición visual efímera, se reinicia al entrar a cámara libre y no muta al futbolista; movimiento durante pausa se detiene. El menú y teléfono conservan navegación por mando anterior. El perfil de conducción es una interfaz futura sin vehículo ejecutable.

## Etapa 06.1 — contrato humano

`scripts/build-human.py` importa la malla y los morphs HM08 fijados en `assets/source/makehuman`, transforma coordenadas una sola vez y exporta `assets/models/makehuman-hm08.glb`. `src/graphics/human-model.js` carga una plantilla con GLTFLoader y clona rig/materiales por instancia. El perfil canónico permanece en `state.identity`, incluyendo `morphs`; el renderizador deriva forma física y aplica influencias sin guardar geometría completa. `src/graphics/human-preview.js` y `src/graphics/pbr-scene.js` comparten esta instancia. El HTML offline embebe el GLB; el servidor local sirve el archivo por ruta.

### Identidad visual de actores secundarios (06.1)

`src/npc-appearance.js` transforma un ID estable en un perfil de rasgos y morphs reproducible. `appearanceForActor` devuelve `state.identity` solo para `player`. `pbr-scene.js` conserva el perfil derivado en cada rig efímero y lo reconstruye al recrearlo. Compañeros, arqueros, rivales y NPC usan el mismo cargador GLB, con equipo y edad correspondientes. El parámetro `parents` combina dos perfiles para uso futuro; no crea relaciones persistentes. WebGL 1 mantiene el maniquí provisional.

### Recursos embebidos del primer juvenil (06.1)

El exportador Blender deriva prendas independientes de la misma malla UV y pesos esqueléticos HM08, filtra caras por zona y conserva morphs de edad/torso que afectan la ropa. Integra texturas procedurales originales en el GLB, además de discos de iris y pupila ligados a la cabeza. `human-model.js` aplica parámetros de apariencia tanto al cuerpo como a las prendas; el estado canónico continúa en `state.identity`. `scripts/record-youth.py` automatiza el navegador de `dist/Futbol-Real.html` por `file://` y vuelve a abrirlo en el mismo contexto para comprobar persistencia. La segmentación por coordenadas y la malla capilar siguen siendo aproximaciones artísticas.

## Edad visual compartida

`src/age-appearance.js` calcula pesos de morph deterministas por año (12–80), sin estado ni escritura de guardado. `human-model.js` suma esos pesos a rasgos editables y usa `deriveBodyProfile` para escala corporal. `game.js` pasa edad de vista previa sólo al visor; la carrera y sus guardados conservan el nacimiento original.

`core.advanceWeek`, `core.decodeSave` y el HUD comparten límite de carrera de 80 años.

Los ojos/iris son mallas separadas sin morphs faciales; `human-model.js` desplaza sus anclajes en función de los morphs juveniles y de vejez. Es una compensación provisional hasta crear ojos integrados a topología facial final.

Los tres targets macro `caucasian-male-{child,young,old}` son del mismo índice de vértices HM08 y se conservan también en camiseta, short, botines y pelo. La escala vertical compensa su altura medida (135,65/174,813/171,824 cm). Los ojos/iris, sin morph propio, siguen los desplazamientos medios de sus vértices auxiliares; este anclaje requiere revisión visual.

Corrección posterior: el exportador aplica los tres macro targets directamente a los 72 vértices de cada globo ocular y desplaza cada iris por el promedio del target correspondiente. Se eliminó la compensación ocular aproximada en runtime.

## Ajuste de camiseta por morph

En `build-human.py`, Jersey3D conserva los índices y pesos del rig, pero su panel frontal usa la misma selección topológica en todos los targets. La profundidad proviene del décimo percentil frontal del torso central de cada shape key, más 0,014 m de holgura. Se evitan coordenadas absolutas adultas sobre el niño. `human-preview.js` deriva el foco de cámara de la altura estimada y del zoom; no modifica la identidad persistida. Diagnósticos de editor y mundo exponen pesos geométricos para la prueba de continuidad.
