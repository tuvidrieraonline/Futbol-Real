# Fútbol Real — instrucciones permanentes

## Protocolo de 32 etapas (instrucción vigente)

Trabajar siempre sobre el último `main` de `tuvidrieraonline/Futbol-Real`. Ejecutar **exclusivamente la etapa solicitada por el usuario** y sus dependencias estrictamente necesarias; no iniciar otra etapa por cuenta propia. El mapa maestro está en `ROADMAP.md`, que conserva exactamente 32 etapas con estado `pendiente`, `implementación parcial` o `completada/verificada`. Una etapa solo se marca completada/verificada cuando su criterio de aceptación se ejecutó y quedó evidenciado; un bloqueo de navegador no se presenta como prueba real.

1. Conservar los sistemas existentes que funcionan; inspeccionar código, commits y pruebas antes de modificar.
2. Separar los sistemas en módulos reutilizables con contratos documentados y sin ciclos de dependencia. Compartir una única raíz de estado persistente; no crear demostraciones aisladas ni duplicar estado.
3. Conectar cada función con menú, partida o sistema correspondiente. No añadir botones decorativos u opciones sin funcionamiento.
4. Mantener como objetivo obligatorio el fotorrealismo 3D inspirado en GTA VI y la jugabilidad futbolística inspirada en EA Sports FC, mediante código y recursos originales o autorizados. Identificar los recursos provisionales; jamás declararlos acabado final.
5. Ejecutar pruebas unitarias, de integración y reales de navegador cuando estén disponibles; corregir los errores observados antes de cerrar una etapa. Registrar explícitamente lo que no pudo probarse.
6. Actualizar `GDD.md`, `ROADMAP.md`, `TASKS.md`, `PROGRESS.md`, `ARCHITECTURE.md`, `CHANGELOG.md` y `TESTING.md` después de cada etapa. Guardar código verificado en GitHub y registrar el commit remoto.
7. No realizar gastos adicionales, cambiar voluntariamente a modelos más caros, eliminar requisitos originales para simplificar ni cambiar la visibilidad del repositorio sin autorización.
8. Al finalizar cada ejecución informar brevemente sistemas desarrollados, pruebas, errores pendientes, archivos modificados y commit. Si la etapa excede la sesión, dividirla internamente y dejar subtareas exactas, sin afirmar finalización.

El usuario autorizó agentes paralelos para trabajos independientes. Coordinar propiedad de archivos para evitar ediciones simultáneas. Estas reglas de alcance por etapa reemplazan cualquier instrucción anterior de avanzar automáticamente a una etapa diferente.

## Visión obligatoria

Simulador de vida futbolística 3D de mundo abierto desde los 12 años, con trayectoria hasta la vejez y continuidad generacional. Referencias aspiracionales de calidad: GTA VI en exploración y realismo, EA Sports FC 27/28 en fútbol, Football Manager en simulación deportiva y Los Sims en vida. Código y recursos originales o con licencia. Éxito profesional no garantizado. Decisiones con consecuencias deportivas, físicas, emocionales, económicas, sociales y familiares. Web primero, futuras versiones instalables y nativas; un jugador, carrera con amigos y multijugador persistente posterior. Teclado, mouse, PlayStation, Xbox, otros mandos, táctil, computadora, móvil y tablet, controles configurables y navegación con mando.

## Calidad y sistemas requeridos

Fotorrealismo técnicamente alcanzable: humanos anatómicos, animaciones y caras expresivas, PBR, texturas de alta resolución, luz/sombras/reflejos, día/noche, clima, ciudades reales, vegetación, vehículos, interiores, estadios, sonido y cinemáticas. Objetivo medido de 60 FPS estables y 120 según hardware, con opciones gráficas escalables. Fútbol con partido completo, juego individual/colectivo, IA táctica, pases, centros, remates, regates, defensa, arqueros, reglas, faltas/tarjetas, penales, tiros libres, fuera de juego, arbitraje/VAR aplicable, fatiga/lesiones, cambios, formaciones, físicas/colisiones y entrenamiento. Partidos afectan reputación, confianza y oportunidades.

Vida explorable en Uruguay y Argentina primero: hogares, escuelas, clubes, estadios, gimnasios, comercios, salud, bancos, aeropuertos, hoteles y terminales; caminar, bicicleta, transporte, coches, taxis y vuelos con restricciones por edad. Alimentación, hidratación, sueño, higiene, salud, educación, crecimiento, músculo, estrés, motivación, felicidad, relaciones, reputación y economía. NPC con personalidad, memoria, objetivos, relaciones, emociones, intereses, iniciativa, conversación libre y evolución autónoma; el motor valida todos los cambios de estado. Optimizar IA con caché, resúmenes y procesamiento selectivo.

Universo deportivo independiente del jugador: clubes y ligas argentinos/uruguayos, juveniles, reservas, primera, ascensos, copas, selecciones, transferencias, contratos, agentes, captadores, entrenadores, premios, patrocinio, mercado, salarios, generaciones, retiro y profesiones posteriores. Datos verificables y derechos respetados. Teléfono funcional para mensajes, llamadas, redes, noticias, mapas, calendario, contactos, banco, compras, viajes, contratos, estadísticas y comunicaciones. Economía persistente con sueldos, gastos, propiedades, vehículos, inversiones, impuestos, deudas y negocios.

## Ciclo de trabajo

Identificar tareas y dependencias de la etapa solicitada, implementar, ejecutar, probar en navegador y dispositivos disponibles, revisar consola, visuales y rendimiento, corregir, ejecutar pruebas otra vez, registrar evidencia y subir a GitHub. Continuar con las subtareas de **esa misma etapa**; esperar la solicitud del usuario antes de iniciar otra. No reemplazar sistemas complejos por botones decorativos ni confundir una demostración con el producto final. Si alguna herramienta impide una comprobación, registrar el bloqueo preciso y seguir con subtareas independientes de la etapa. No prometer resultados no observados. Los documentos GDD.md, ROADMAP.md, TASKS.md, PROGRESS.md, CHANGELOG.md, ARCHITECTURE.md y TESTING.md deben reflejar el estado real y permitir continuar desde otra sesión.

## Estado de la etapa 02 (2026-12-07)

`src/menu.js` es el contrato de las doce rutas del menú. `game.js` integra esas rutas con la raíz de estado, el gestor de escenas y los espacios locales. Los modos rápidos son sesiones temporales: no escriben recompensas de carrera; al entrar se conserva una instantánea de la carrera activa y se autoguarda. Volver al menú pausa y no reinicia el partido. Preferencias de calidad de render, audio y movimiento usan `futbol-real-settings-v1` independientemente del guardado v3. Carrera con amigos y universo online siguen pendientes; sus paneles sólo informan dependencias. La etapa está en implementación parcial hasta prueba real visual de Chrome/Edge, táctil y mandos físicos. No confundir pruebas DOM/WebGL simuladas con aceptación visual.

## Estado de etapa 03 (2026-12-07)

`src/settings.js` es el único contrato de preferencias del dispositivo (`futbol-real-settings-v2`), validado y separado del guardado v3 de carrera. La UI de configuración sólo ofrece entradas operativas para capacidades existentes; sistemas gráficos sin soporte (texturas, sombras, reflejos, antialiasing configurable), pistas de música/ambiente/voces/comentarios, subtítulos y traducciones se explican como pendientes sin controles decorativos. Los perfiles afectan escala de resolución, distancia y FPS. Modificar un partido ya iniciado no cambia su duración retrospectivamente. Ver `ARCHITECTURE.md` y `TESTING.md` antes de agregar controles o afirmar soporte de hardware.

## Estado de etapa 04 (2026-12-07)

El perfil editable y validado reside únicamente en `state.identity` mediante `src/player-creator.js`; el potencial privado reside en `career.potential` y no se muestra en la interfaz. `core.decodeSave` conserva el perfil en guardados v3 y no asigna una edad falsa a guardados antiguos sin perfil. El mismo `drawHuman` provisional representa futbolista en editor WebGL y mundo. Visor 360° y rasgos geométricos no son un humano fotorrealista ni acabado definitivo. Región/ciudad, género y posición tienen límites de integración explícitos en `TASKS.md`. No declarar etapa completada hasta verificar aspecto real, interacción y consecuencias de todas las elecciones.

## Estado de etapa 05 (2026-12-08)

`src/save-management.js` implementa sobre de carrera v4 y conserva intactas las claves v1–v3; `src/persistence.js` sigue validando el contenido de simulación v3. Una partida dañada no se sobrescribe al importar; el respaldo anterior se puede cargar o restaurar. El checksum detecta corrupción accidental, no prueba autenticidad. El guardado actual incluye futuro estado básico de relaciones, contratos, inventario y agenda sin declarar esos sistemas jugables. La interfaz de nube es solo un puerto abstracto. La prueba DOM simulada cubre recarga en partido y resultado único, pero la etapa sigue parcial por falta de Chrome/Edge real y prueba de cuota/archivos.

## Estado de etapa 06 (2026-12-08)

`src/graphics/pbr-scene.js` es la ruta PBR WebGL 2 con Three.js; `src/render.js` sigue siendo compatibilidad WebGL 1 y editor provisional. No inferir fotorrealismo, FPS, reflejos de pantalla ni SSAO de la existencia de shaders o pruebas Node. Los humanos geométricos y la ciudad ficticia requieren assets originales/licenciados y revisión visual. El HTML offline incorpora Three.js mediante build local; la ejecución fuente requiere `npm ci` e import map. `TESTING.md` separa pruebas reales y simuladas.

## Estado de etapa 07 (2026-12-09)

`src/graphics/human-rig.js` contiene un rig humano original procedural con SkinnedMesh, 17 huesos y clips compartidos. `src/physical-development.js` deriva cuerpo por edad y condición desde el perfil persistente, sin duplicar datos. `src/graphics/human-preview.js` reutiliza el rig del mundo; WebGL 1 conserva el maniquí anterior. Ninguna malla procedural actual equivale a humano fotorrealista; registrar falta de activos anatómicos/ropa/cabello de calidad final, expresiones completas y hardware real.

## Estado de etapa 08 (2026-12-09)

`src/input.js` normaliza teclado, táctil y Gamepad API mediante intenciones; `src/camera.js` calcula la vista compartida WebGL 1/2. El perfil `CONTROL_PROFILES.driving` documenta una interfaz futura, no conducción implementada. `src/settings.js` mantiene la misma clave v2 y añade remapeo de movimiento/salto/cámara/carrera y FOV. Cámara libre es solo visual y no modifica la carrera; colisiones de cámara usan huellas de edificios provisionales. El navegador verificó emulación táctil y mando virtual, no mandos físicos ni tablet/teléfono real. El salto no tiene física vertical. No declarar etapa completa hasta resolver esos pendientes.

## Estado 06.1 — identidades secundarias (2026-12-10)

`src/npc-appearance.js` deriva rasgos compactos y reproducibles por identificador y admite dos perfiles progenitores para herencia visual acotada. En WebGL 2, compañeros, rivales, arqueros y NPC usan instancias distintas de la malla autorizada. Solo `id === 'player'` usa `state.identity`. No hay genealogía jugable ni diversidad anatómica final.

## Estado 06.1 — primer futbolista juvenil (2026-12-10)

El GLB offline incluye microtexturas empaquetadas, iris/pupila y mallas esqueléticas separadas de camiseta corta, short y botines; el editor amplía el retrato. Son recursos provisionales. `scripts/record-youth.py` comprueba el mismo HTML `file://`, morphs de nariz, mentón y torso, carrera/partido y reanudación. Las capturas y el WebM se guardan en `docs/youth-visual`. El render no alcanza aún la referencia FC 27: comprobar silueta y deformación con GPU real y mejorar topología facial, prendas, pelo y materiales antes de cerrar 06.1.

## Estado 06.1 — progresión de edad (2026-12-10)

La vista previa usa una escala anual de 12 a 80 y el personaje compartido aplica morphs interpolados desde la edad de carrera. La base MakeHuman, los morphs de edad procedimentales, pelo y prendas siguen siendo provisionales; no validar la calidad FC 27 sin inspección visual de frente, perfil y movimiento en GPU real.

Los morphs oficiales CC0 `caucasian-male-child/young/old` ahora definen edad 12–80. La compensación ocular es provisional y debe revisarse en capturas de CI; la etapa continúa parcial.

## Seguimiento 06.1 — ajuste anatómico (2026-12-11)

El frente de Jersey3D ahora sigue la profundidad del torso de cada shape key, con holgura medida. La malla mantiene piel, ropa, pelo y ojos separados; se suavizan normales sin alterar la topología. El visor arranca en cuerpo entero y transiciona al retrato al acercar. Revisar capturas y clip del HTML antes de aceptar la silueta. 06.1 sigue parcial.
