# Tareas y criterios de aceptación

## Completadas y comprobadas mediante pruebas automatizadas

- [x] Base WebGL con movimiento y tres cámaras, balón y predio provisional.
- [x] Entrenamiento cronometrado, arquero y mejora básica.
- [x] Partido juvenil cronometrado con formación 11 por lado, marcador, dos tiempos, pases y rivales simples.
- [x] Guardado local v0.2 con migración v0.1 de atributos principales.
- [x] Interacciones básicas colegio y familia; registro de resultados juveniles.
- [x] Acciones de alimentación, hidratación, fuerza y trabajo según edad; límites y persistencia básicos con pruebas unitarias.
- [x] Temporada juvenil de 52 semanas, tabla e historial persistente, nueva temporada sin cierre duplicado, probados en simulación y flujo de interfaz sin GPU.

## En curso

- [ ] Verificar exhaustivamente reanudación de partido/entrenamiento activo en navegador. El guardado v0.3 serializa sesiones y valida sus campos básicos; falta prueba de interacción real.
- [ ] Prueba visual en navegador, pantalla móvil y mando real; documentar consola y FPS. La prueba de browser local anterior no pudo conectarse al servidor de desarrollo.
- [ ] Completar el partido: están implementados algunos reinicios, compañeros que despejan y un chequeo parcial de fuera de juego; siguen pendientes reglas completas, arbitraje, defensa, porteros y pruebas de navegación.

## Pendientes

- [ ] Física/animación realista, colisiones, control de todos los jugadores, faltas, tarjetas, fuera de juego, tiros libres, penales, sustituciones, lesiones y VAR donde proceda. Aceptación: partidos completos con reglas reproducibles y pruebas de casos límite.
- [ ] Motor/pipeline visual PBR y assets originales/licenciados. Aceptación: medir 60 FPS en hardware definido, opciones escalables y acabado humano/urbano coherente.
- [ ] Ciudades reales, interiores, navegación, vehículos y transportes. Aceptación: sectores explorables conectados, rutas y restricciones etarias verificadas.
- [ ] Vida completa, NPC autónomos y conversaciones libres con validación de estado. Aceptación: decisiones y memoria persisten y repercuten causalmente.
- [ ] Ligas, copas, contratos, carrera desde 12 años a retiro, generaciones y simulación autónoma del universo. Aceptación: temporadas completas reproducibles sin jugador.
- [ ] Teléfono y economía completos, red social, mapas, banco, compras, viajes y contratos. Aceptación: funciones alteran estado persistente con pruebas de consistencia.
- [ ] Controles configurables y acceso táctil/mando plenamente verificables. Aceptación: flujo completo operable en PC, móvil y tablet.
- [ ] Carrera con amigos, backend, seguridad y multijugador persistente. Aceptación: sesiones simultáneas y reconciliación de estado.
- [ ] Auditar derechos de marcas/clubes/datos antes de cualquier distribución comercial.

**Siguiente tarea concreta:** verificar en navegador real partida a mitad del encuentro y temporada, luego reglas completas y calendario de partidos equilibrado.
