# Tareas y criterios de aceptación

## Completadas y comprobadas mediante pruebas automatizadas

- [x] Base WebGL con movimiento y tres cámaras, balón y predio provisional.
- [x] Entrenamiento cronometrado, arquero y mejora básica.
- [x] Partido juvenil cronometrado con formación 11 por lado, marcador, dos tiempos, pases y rivales simples.
- [x] Guardado local v0.2 con migración v0.1 de atributos principales.
- [x] Interacciones básicas colegio y familia; registro de resultados juveniles.
- [x] Acciones de alimentación, hidratación, fuerza y trabajo según edad; límites y persistencia básicos con pruebas unitarias.
- [x] Temporada juvenil de 52 semanas, tabla e historial persistente, nueva temporada sin cierre duplicado, probados en simulación y flujo de interfaz sin GPU.

- [x] Posición de fuera de juego al pase, intervención por toque y reinicio; faltas, tarjetas y penales con pruebas de reglas, integración y restauración simulada.
- [x] Generación de HTML autocontenido sin dependencias de red con comprobación estática y sintáctica.

- [x] Recorrido automatizado de menú, opciones visibles y teléfono; temporada actual/final persistida; calendario conectado al rival; tres espacios de guardado independientes y protegidos; etiqueta de mensajería provisional. Ver tabla de auditoría en TESTING.md.

## En curso

- [ ] Verificar exhaustivamente reanudación de partido/entrenamiento activo en navegador. El guardado v0.3 serializa sesiones y valida sus campos básicos; falta prueba de interacción real.
- [ ] Prueba visual en navegador, pantalla móvil y mando real; documentar consola y FPS. La prueba de browser local anterior no pudo conectarse al servidor de desarrollo.
- [ ] Ampliar el partido: fuera de juego por interferencia sin disputa física, lesiones, sustituciones, VAR, arqueros y lanzamiento de pelota parada más profundos. Ya funcionan las sanciones básicas de fuera de juego por toque, falta, tarjetas, tiro libre y penal con pruebas Node.

## Pendientes

- [ ] Física/animación realista, colisiones corporales, control de todos los jugadores, interferencia sin contacto en fuera de juego y demás casos límite, sustituciones, lesiones y VAR donde proceda. Aceptación: partidos completos con reglas reproducibles y pruebas de casos límite.
- [ ] Motor/pipeline visual PBR y assets originales/licenciados. Aceptación: medir 60 FPS en hardware definido, opciones escalables y acabado humano/urbano coherente.
- [ ] Sustituir interacciones de colegio/casa por edificios e interiores jugables con NPC, horario, tareas y consecuencias; la prueba actual comprueba solo la acción de estado cerca del edificio.
- [ ] Ciudades reales, interiores, navegación, vehículos y transportes. Aceptación: sectores explorables conectados, rutas y restricciones etarias verificadas.
- [ ] Vida completa, NPC autónomos y conversaciones libres con validación de estado. Aceptación: decisiones y memoria persisten y repercuten causalmente.
- [ ] Ligas, copas, contratos, carrera desde 12 años a retiro, generaciones y simulación autónoma del universo. Aceptación: temporadas completas reproducibles sin jugador.
- [ ] Teléfono completo: mensajes bidireccionales con memoria y estado validado, llamadas, red social, mapas, calendario editable, contactos, compras, viajes y contratos. Economía con banca operable, ingresos, deudas, impuestos, bienes e inversiones. Aceptación: cada acción altera el estado persistente con pruebas de consistencia; las consultas actuales de banco/calendario son parciales.
- [ ] Controles configurables y acceso táctil/mando plenamente verificables. Aceptación: flujo completo operable en PC, móvil y tablet.
- [ ] Carrera con amigos, backend, seguridad y multijugador persistente. Aceptación: sesiones simultáneas y reconciliación de estado.
- [ ] Auditar derechos de marcas/clubes/datos antes de cualquier distribución comercial.

**Siguiente tarea concreta:** probar el HTML local en Chrome/Edge real y corregir eventuales fallas WebGL, controles y persistencia `file://`; en paralelo, implementar mensajes bidireccionales persistentes con eventos validados y control de otros NPC.

## Etapa 01 solicitada — arquitectura

- [x] Inspección de módulos, commits locales y correspondencia de archivos en GitHub `main`.
- [x] Separación de simulación física y render; mundo y personajes provisionales fuera del coordinador; módulos de dominio reutilizables.
- [x] Contratos de estado único, eventos, escenas y configuración; guardados v3 con tres espacios y migración.
- [x] Pruebas de regresión, imports acíclicos, compilación y servidor HTTP local.
- [x] Mapa de 32 etapas con GDD y criterios verificables en ROADMAP.md.
- [ ] Verificación real en navegador WebGL, consola, controles y pantalla; Chromium de este entorno carece del binario, navegador remoto previo rechaza localhost. No marcar etapa 01 como completada/verificada aún.

**Siguiente subtarea de la etapa 01:** abrir el HTML y el servidor en Chrome/Edge real, recorrer menú/partido/guardado y corregir regresiones antes de actualizar el estado de la etapa. No iniciar etapa 02 sin solicitud.

## Etapa 02 solicitada — menú principal

- [x] Portada original adaptable, identidad deportiva, transiciones, foco visible y doce rutas conectadas a un módulo de navegación.
- [x] Carrera individual/nueva/cargar/continuar por espacios sin sobrescritura accidental; perfil derivado del estado vivo.
- [x] Partido rápido y entrenamiento libre reutilizan simulación y escenas, aislados del progreso de carrera; salida/retorno desde partido, entrenamiento, mundo y teléfono.
- [x] Carrera con amigos y universo online muestran su dependencia futura y no arrancan un modo ficticio.
- [x] Configuración persistente de escala de render, volumen y movimiento; créditos y controles documentan alcance real.
- [x] Pruebas Node de rutas, navegación de teclado y adaptador de mando, regresiones, build único y servidor HTTP.
- [ ] Verificación visual en Chrome/Edge, consola, navegación por mouse/táctil y mando físico PlayStation/Xbox, `file://` y FPS. Chromium local carece del ejecutable; navegador remoto rechaza localhost por bearer token. Mantener etapa en **implementación parcial**.

**Siguiente subtarea de etapa 02:** ejecutar `npm start` o abrir `dist/Futbol-Real.html` en Chrome/Edge de una máquina con navegador funcional, recorrer las doce opciones y las rutas de retorno, medir comportamiento real y corregir cualquier falla observada. No comenzar etapa 03 sin solicitud.

## Etapa 03 solicitada — configuración integral

- [x] Contrato único de preferencias v2 con validación, migración v1 y restauración de fábrica; sobreviven a nueva instancia sin alterar guardados de carrera.
- [x] Menú operativo de perfiles bajo/medio/alto/ultra/auto, escala de resolución, distancia y límite de FPS; selección automática ajusta escala con FPS medidos.
- [x] Volumen general y de efectos reales del audio sintetizado; silencio 0% evita crear contexto.
- [x] Cámara, velocidad de rival, consumo de energía/hambre, duración del próximo partido y velocidad de simulación; duración se conserva en guardado v3.
- [x] Movimiento reducido, contraste alto, HUD con salida al menú accesible y español único disponible.
- [x] Remapeo de seis acciones de teclado/cuatro botones de mando, sensibilidad de cámara, zona muerta y vibración condicional al actuador; guardado y validación sin duplicados.
- [x] Texturas, sombras, reflejos, antialiasing configurable, iluminación avanzada, música, ambiente, comentarios, voces, traducciones y subtítulos identificados como dependencias y sin selectores falsos.
- [ ] Verificar UI visual en Chrome/Edge, pantalla táctil, mandos reales, vibración, FPS y percepción de perfiles en hardware. Chromium local carece de binario y navegador remoto rechaza localhost por token. La etapa continúa **implementación parcial**.

**Siguiente subtarea de esta etapa:** en entorno con Chrome/Edge ejecutable, recorrer todos los ajustes, comprobar consola/WebGL, tamaños del framebuffer, FPS, remapeo físico y persistencia al reiniciar; corregir observaciones. No iniciar otra etapa automáticamente.

## Etapa 04 solicitada — futbolista

- [x] Editor integrado al menú/carrera con identidad, apariencia, región, club, origen familiar, talento, personalidad, posición, pie y dificultad de vida.
- [x] Fecha inicial validada para exactamente 12 años, edad posterior calculada por cumpleaños, tres espacios y migración de guardados anteriores.
- [x] Visor WebGL giratorio 360° con arrastre/botones y geometría humana provisional compartida con el mundo; piel, cabello, ojos, altura, complexión, club/ropa y pierna de animación se reflejan.
- [x] Generación aleatoria válida; origen modifica dinero, familia, escuela, disciplina, motivación, estrés y atributos; potencial privado limita técnica. Economía familiar y presencia/apoyo afectan acciones posteriores; altura/peso influyen en velocidad y dificultad de vida en desgaste.
- [x] Pruebas de dominio, persistencia, integración de creación/carga y regresión.
- [ ] Sustituir maniquí geométrico por anatomía, rostro, expresiones, materiales y animación realistas; verificar visualmente 360° en navegador.
- [ ] Ciudades/regiones reales con variantes del mundo inicial; hoy se almacena ciudad y se muestra en perfil/HUD, pero el predio ficticio se comparte. Género y apodo persisten; faltan NPC y diálogos que reaccionen a ellos. Posición modifica atributos iniciales, pero la función táctica y el control en partido siguen fijos. Club favorito afecta motivación inicial, no hay rivalidad/eventos sociales todavía.
- [ ] Comprobar menú, movimiento del visor, guardado y presentación táctil en Chrome/Edge reales. Chromium local sin ejecutable; navegador remoto rechazó localhost por token en la etapa anterior.

**Siguiente subtarea de la etapa 04:** ejecutar y corregir visor/campos/guardado en navegador real; integrar las elecciones pendientes con ciudad, NPC y rol deportivo cuando existan los módulos dueños, manteniendo la etapa en implementación parcial.

## Etapa 05 — 2026-12-08

- [x] Espacios independientes con nombre, fecha, tiempo, guardado manual/automático, carga, eliminación confirmada, importación/exportación y copia de recuperación; validación y migración v1–v3 sin borrar datos previos.
- [x] Restauración de partido activo, marcador y tiempo, un resultado por partido; ajustes y colecciones de relaciones/contratos/inventario/agenda preservados. Puerto de sincronización preparado, servicio remoto pendiente de etapa online.
- [ ] Probar Chrome/Edge real: ciclo completo con cierre de pestaña, diálogos de archivo, almacenamiento persistente y recuperación después de corrupción. Chromium local carece del ejecutable final.
- [ ] Manejar cuota local insuficiente con una vía de exportación de emergencia y comprobar comportamiento en modo privado/dispositivos reales.

## Etapa 06 — motor gráfico

- [x] Ruta WebGL 2 PBR integrada con juego, perfiles reales de coste, material de referencia, sol/sombras, ambiente/reflejos, mapas procedurales, instancias y LOD; ruta WebGL 1 existente preservada.
- [x] Cargador GLTF/GLB con decodificación meshopt, manifiesto local validado, carga asíncrona y build HTML autónomo.
- [ ] Verificar en navegador real render PBR, consola, perfil bajo/medio/alto/ultra, capturas comparativas y FPS por dispositivo; Chromium local incompleto.
- [ ] Incorporar modelos humanos y urbanos originales/licenciados, materiales de alta resolución, animación, texturas comprimidas KTX2 con transcoder offline, AO de pantalla y reflejos locales; sustituir geometría provisional.

## Etapa 07 — personajes humanos

- [x] Esqueleto humano procedural original, pesos de piel y clips combinables; reutilización en editor, mundo y fútbol WebGL 2 con ropa/colores del perfil.
- [x] Progresión física derivada de edad/condición y visible en teléfono; poses de vida vinculadas a acciones reales, salto visual con teclado/mando/táctil, corrección de pies para muestreo de terreno.
- [ ] Sustituir cuerpo procedural por modelos humanos anatómicos originales/licenciados, ropa con deformación real, cabello, expresiones faciales complejas y animación capturada/retargeting. El resultado actual todavía parece un modelo provisional.
- [ ] Resolver colisiones/altura de salto y locomoción con pendientes/obstáculos; prueba visual en GPU y mandos físicos, rendimiento con 22 personajes.

## Etapa 08 — controles y cámaras (2026-12-09)

- [x] Reasignación de movimiento, salto, carrera, interacciones y acciones de fútbol por teclado; botones estándar por Gamepad API; sensibilidad y zona muerta radial persistentes, dispositivos activos e indicaciones correspondientes.
- [x] Primera persona, tercera persona, seguimiento elevado y libre; FOV y colisión de tercera/libre contra edificios; visor libre sin mover jugador y sin guardar estado visual duplicado.
- [x] Joystick táctil real, botones contextuales, cambio de entrada durante carrera y pruebas de navegador con teclado, táctil emulado y mando virtual de Gamepad API.
- [ ] Verificar PlayStation/Xbox/otros mandos físicos, teléfonos y tablets reales, vibración y mapeos no estándar. Ajustar iconos de botón según identificación exacta y diseño final.
- [ ] Salto físico con colisión/verticalidad y control de objetos variados; actualmente el salto es una pose visual y se puede empujar/rematar la pelota. El perfil de conducción permanece contrato hasta etapa 20, sin simular un vehículo.
- [ ] Seguir refinando cámaras para interiores y geometría de recursos GLTF importados; la colisión actual emplea las huellas urbanas provisionales.

## Etapa 06.1 — pendientes verificables

- [x] Integrar base HM08 CC0, rig, UV y targets morfológicos reales en un GLB; editor y juego usan el mismo modelo.
- [x] Verificar carga, slider facial, vista de edad, guardado y recarga en Chromium headless con SwiftShader.
- [ ] Agregar piel PBR con mapas de normales/rugosidad/AO y textura de alta calidad autorizada.
- [ ] Integrar cabello, cejas, ropa deportiva y casual, calzado, dientes, barba adulta y detalles cutáneos como geometría/materiales reales.
- [ ] Completar edición directa precisa por regiones y biblioteca de deformaciones, rostros y expresiones hasta las cantidades del GDD con activos comprobables.
- [ ] Validar anatomía juvenil por edad con modelos específicos, genética y transición a vejez sin artefactos.
- [ ] Corregir y verificar movimiento natural, expresiones, parpadeo real, terreno, NPC hereditarios y cinemáticas.
- [ ] Medir calidad y FPS en navegador con GPU y pantallas táctiles reales.

- [x] Añadir una primera malla capilar 3D deformable y persistir su color, identificada como provisional.
- [ ] Adquirir el paquete de sistema MakeHuman CC0 de 280 MB desde una conexión que permita terminar la descarga y convertir pieles, prendas y peinados seleccionados a GLB.

## Avance 06.1 — identidades secundarias

- [x] Separar visualmente al protagonista de compañeros y arquero del mismo equipo con perfiles reproducibles y pruebas de identidad/herencia.
- [ ] Vincular familiares persistentes con rasgos heredados cuando exista el sistema de NPC; la función actual no constituye genealogía jugable.

## Primer juvenil jugable — revisión 2026-12-10

- [x] Añadir mallas skinned separadas de camiseta, short y botines, microtexturas en GLB e iris/pupila geométricos.
- [x] Repetir en `file://` la edición de nariz, mentón y torso, entrada a mundo/partido y reanudación del guardado.
- [x] Capturar frente, perfil, cancha y WebM del HTML real en Chromium headless con SwiftShader.
- [ ] Mejorar frente/perfil hasta anatomía juvenil convincente, pelo con mechones reales y prendas confeccionadas sin impresión del cuerpo.
- [ ] Revisar caminar, correr, girar y rematar fotograma a fotograma sin deformaciones de hombros, rodillas y ropa en GPU real.
- [ ] Confirmar doble clic en Chrome/Edge instalados, rendimiento y calidad visual humana; no cerrar 06.1 antes de ello.

## Pendientes 06.1 después de la escala anual

- Revisar capturas comparables de 12, 20, 40, 60 y 80 años en Chrome/Edge con GPU real; corregir discontinuidades y proporciones.
- Sustituir morphs procedimentales y base adulta por topología/anatomía juvenil y envejecimiento esculpidos con referencias humanas autorizadas.
- Resolver cabello volumétrico, prendas con holgura y skinning de hombros/rodillas; validar caminata, carrera, giro y remate.
- Medir continuidad de guardados con cumpleaños y evolución de aspecto en sesiones largas.

- Comparar las cinco edades con el nuevo morph macro CC0 en primer plano y perfil; corregir ojos, cuello, hombros, pecho, prendas y pelo.
- Adaptar o esculpir variantes anatómicas para rostros/géneros diversos sin depender de un único target caucásico masculino.

- Revisar perfil de 12 años en la nueva captura: si aún hay punta o penetración, rediseñar la topología de camiseta y ocultar superficies cubiertas de piel sin romper rig/guardados.
- Mejorar peinado con mechones o tarjetas capilares originales/licenciadas y geometría de nacimiento, no sólo la cáscara suavizada.
- Verificar manos, hombros, rodillas y shorts en giro, carrera y remate con captura de GPU real; volver a iterar donde haya colisiones.
