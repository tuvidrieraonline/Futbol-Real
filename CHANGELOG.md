# Historial

- v0.1 — prototipo WebGL, movimiento, cámara, balón, teléfono y guardado básico.
- v0.2 — módulos de simulación, entrenamiento cronometrado, arquero, vida y guardado validado.
- v0.3 — partido juvenil simplificado y barrio ampliado.
- v0.4 — formaciones, dos tiempos, resultados y progresión de carrera.
- v0.5 — escuela y casa interactuables, influencia de relaciones/educación en técnica, historial juvenil.
- Iteración actual — compañeros despejan balones sueltos, saques laterales/córners/saques de arco y chequeo parcial de fuera de juego en pase asistido; hidratación, salud, motivación, estrés, condición física, reputación, estudio, comidas, agua, gimnasio, trabajo condicionado a edad y economía básica; mejoras responsive de teléfono y HUD. La integración requiere prueba visual.

- v0.6 — sesiones activas en guardado local v0.3 con recuperación de partido/entrenamiento, migración previa; integración de acciones de vida, reinicios y fuera de juego parcial. Responsive en móvil/tablet sin comprobación visual en dispositivo.

- Iteración adicional — iluminación y color de cielo dependientes del horario simulado (no verificados visualmente), prueba de integración del saque lateral.

- Automatización de QA — GitHub Actions ejecuta pruebas y revisión de sintaxis en cada push y PR.

- Calendario semanal — paso de tiempo y edad, estrés/hidratación/condición/salud, acción en interfaz y prueba de cambio de edad.

- v0.7 — temporada juvenil de 52 semanas, resultados independientes de academias ficticias, tabla ordenada, historial persistente, nueva temporada sin doble cierre y un partido por semana.

- Corrección de temporada — semanas omitidas se simulan una vez; restauración de guardados previos no repite resultados de academias.

- v0.8 — sanciones de fuera de juego por intervención, faltas y tarjetas, tiros libres y penales; entradas jugables, reanudación y tarjetas persistentes, autoguardado de partido y HTML de un archivo. Cobertura Node; visual real pendiente.
- v0.9 — tabla y tablas finales en teléfono, rival semanal en calendario, mensajes identificados como provisionales, elección de continuar o nueva carrera desde el menú, actualización inmediata de acciones al cerrar teléfono y prueba integral automatizada del recorrido.
- v0.9.1 — tres espacios de guardado con protección ante sobrescritura accidental y carga por espacio; la primera mantiene compatibilidad con guardados anteriores.
- Etapa 01 (parcial) — módulos de física, render, mundo, personajes provisionales, entradas, IA local, vida, economía, interfaz, fútbol/competiciones, audio opcional y persistencia; raíz de estado, eventos, escenas, configuración y contrato de multijugador; pruebas de arquitectura y mapa de 32 etapas. Browser real pendiente.
- Etapa 02 (parcial) — identidad y portada deportiva originales, doce opciones navegables; carrera/carga/continuación, sesiones temporales de partido y entrenamiento, regreso seguro desde escenas y teléfono; preferencias persistentes de render, audio y movimiento; modos futuros explícitos; pruebas de rutas y HTML autónomo actualizado. Aceptación visual real pendiente por navegador bloqueado.
- Corrección de etapa 02 — «Continuar» recuerda el último espacio usado entre sesiones, sin confundir el número de espacio con la carrera reciente; perfil consulta la carrera suspendida durante modos temporales.
- Etapa 03 (parcial) — preferencias v2 con migración y validación; perfiles de rendimiento reales, resolución interna, distancia/FPS, audio master/efectos, cámara, dificultad deportiva y de necesidades, duración del próximo partido, velocidad de simulación, acceso/HUD, remapeo y sensibilidad. Los sistemas visuales y sonoros inexistentes se declaran pendientes sin opciones falsas; pruebas automatizadas y HTML autónomo actualizados. Aceptación visual física pendiente.
- Etapa 04 (parcial) — creador integral a los 12 años, perfil validado y aleatorio, familia/economía/talento/personalidad/potencial privado, clubes y regiones, edad por cumpleaños, vista WebGL 360° con cuerpo geométrico compartido, persistencia v3 y compatibilidad de partidas viejas. Aspecto humano final, ciudades reales, NPC y roles posicionales pendientes.

- 2026-12-08 — etapa 05: nuevo sobre versionado v4 con tres carreras, nombre/fecha/tiempo, respaldo, migración no destructiva, validación, recuperación, importación/exportación; menú de gestión y guardado de vida/partido/cierre. Pruebas unitarias y de interfaz simulada, HTML autónomo actualizado. Verificación real de navegador pendiente.

- 2026-12-08 — etapa 06 parcial: Three.js PBR WebGL 2 conectado a la simulación con sombras PCF, luz de entorno PMREM, textura/normal/AO procedural, ACES, MSAA, instancias espaciales, LOD de esferas y cargador GLTF/GLB meshopt. Escena de materiales junto a la cancha; WebGL 1 conservado, HTML offline empaquetado con esbuild. Humanos y recursos siguen provisionales.

- 2026-12-09 — etapa 07 parcial: rig humano skinned de 17 huesos, clips mezclados y expresiones simples, perfil físico derivado de edad/fitness, ropa intercambiable, apoyo de pies con muestreador y uso común en editor, mundo y partido. Entrada visual de salto con J, L1 y táctil; acciones de vida disparan poses. Mannequin legacy para WebGL 1; arte procedural provisional.

- 2026-12-09 — etapa 08 parcial: entrada normalizada de teclado, táctil y Gamepad API, zona muerta radial, detección y rótulos de dispositivo, remapeo ampliado, cámara libre, FOV persistente y poses de cámara compartidas con colisión de edificios en WebGL 1/2. Joystick y acciones táctiles contextuales; pruebas automatizadas y navegador con SwiftShader, sin mando físico.

## 2026-12-10 — etapa 06.1, implementación parcial

- Integración MakeHuman HM08 CC0 mediante Blender con UV, 53 huesos, 20 targets originales y dos targets de edad originales. Corregida orientación y reducida exportación a 5,3 MB.
- Editor de controles anatómicos, rotación, zoom, iluminación y previsualización de edad, persistencia de los parámetros en carrera y carga de la malla en partido/mundo. HTML sin instalación actualizado.

- Cuero cabelludo 3D esqueletizado y deformable a partir de la topología HM08, con color del perfil. Se actualizó el HTML offline y la captura.

- 2026-12-10 — etapa 06.1: perfiles secundarios reproducibles por actor, contrato de herencia visual y corrección de compañeros/arquero que copiaban el aspecto del protagonista; tres pruebas Node. Arte y genealogía completos pendientes.

- Verificación de perfiles secundarios: 79/79 pruebas remotas, build offline y smoke HTTP; HTML regenerado en `cb86b19a` después del cambio de código `4ccc7503`.

- 2026-12-10 — 06.1 parcial: exportador de piel, tela y pelo con texturas integradas, ojos con iris/pupila y ropa esquelética separada; vista de editor ampliada y manga corta. Capturas antes/después, perfil, cancha y video WebM del HTML offline mediante Chromium/SwiftShader. Persistencia de tres morphs verificada tras cerrar y reabrir. Arte todavía provisional, sin cierre de etapa.

## 2026-12-10 — 06.1 edad continua

- Editor: control de edad anual de 12 a 80 con valor visible.
- Malla compartida: interpolación de morphs de cara/cuello/ojos y perfil corporal hasta los 80.
- Prueba de progresión anual y capturas de cinco edades añadidas al guion de evidencia.
- Calidad visual final y revisión de GPU real pendientes.

- Carrera, HUD y carga de guardados: límite de edad ampliado de 60 a 80.

- Se ajustó el anclaje ocular a los morphs de edad y se quitó un parpadeo artificial de la malla ocular.

- Se integraron objetivos anatómicos CC0 originales MakeHuman de niño, adulto joven y mayor al GLB y a la ropa esquelética. La interpolación anual reemplaza las deformaciones sintéticas de edad en runtime.

- Ojos e iris ahora contienen morphs de edad exportados con el GLB; se quitó el desplazamiento ocular aproximado en JavaScript.

## 2026-12-11 — primer juvenil, ajuste del cuerpo

- Frente de camiseta ajustado a cada morph anatómico para evitar el pecho fijo en punta.
- Normales suaves en cuerpo, ropa y pelo; nacimiento de pelo menos recto y relieve corto.
- Cámara del editor abre en cuerpo entero y acerca al rostro de forma continua; idle con movimiento leve de brazos y columna.
- Registro visual ampliado a 12, 13, 15, 20, 40, 60 y 80 y antes/después frontal y lateral; prueba de morph de camiseta y mundo.
