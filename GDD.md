# Fútbol Real — documento maestro de diseño

## Premisa

El jugador crea a un futbolista de 12 años y vive una trayectoria abierta. Entrenamiento, partidos, escuela, familia, amistades, salud, dinero y relaciones influyen entre sí. Puede fracasar, cambiar de profesión y eventualmente legar una continuidad generacional. El juego aspira a mundo abierto y realismo visual y deportivo comparables en calidad de experiencia a las referencias del usuario, con sistemas originales y derechos respetados. El inicio es web 3D y la arquitectura debe permitir futuras plataformas.

## Bucle objetivo

Explorar y conversar; decidir cómo emplear tiempo y dinero; entrenar, estudiar, descansar y jugar; simular el resto del universo; observar consecuencias; avanzar calendario, edad y trayectoria. Los resultados deportivos y sociales cambian oportunidades sin garantizar éxito. NPC actúan de manera independiente y toda actualización de estado pasa por reglas verificables.

## Sistemas objetivo

Fútbol completo con once por lado, equipo y control individual, tácticas, reglas, árbitros, porteros, VAR cuando aplique, entrenamientos, física, fatiga y lesiones. Ciudades reales de Uruguay y Argentina como primeras regiones, interiores, lugares públicos, transporte y viajes sujetos a edad. Vida con necesidades físicas/mentales, educación, familia, amistades y pareja. Economía con ingresos, gastos, bienes, inversiones y obligaciones. Pirámide deportiva con divisiones, juveniles, mercados, selecciones, nueva generación y retiro. Teléfono y conversaciones dinámicas. Control teclado/mouse, mandos y táctil. Opciones de gráficos y accesibilidad, objetivo medible de 60–120 FPS. Futuro multijugador con servidor y persistencia.

## Estado verificable

La implementación actual es un WebGL geométrico: predio, calles ficticias, una sesión de entrenamiento, partido juvenil reducido, teléfono con consultas de carrera, temporada, calendario y necesidades, acciones de vida, mensajes fijos explícitamente provisionales, estadísticas y guardado local. Las referencias a clubes en el selector son texto y no suponen licencias. El escenario, humanos y animaciones son provisionales; no confundir con el acabado exigido. Ver PROGRESS.md para versión exacta.

## Trazabilidad de arquitectura

`ROADMAP.md` distribuye estos requisitos en 32 etapas con módulos dueños y criterios de aceptación. La etapa 01 separa contratos, estado, render y simulación, sin reducir la visión final. La representación geométrica, ciudad ficticia, IA de persecución y audio sintético siguen siendo provisionales; el contrato de multijugador no implica un modo jugable.

## Etapa 02 — experiencia de menú

La portada deportiva original ofrece las doce rutas solicitadas. Carrera individual reutiliza la creación y persistencia local de carrera; partido rápido y entrenamiento libre reutilizan el motor existente en sesiones temporales, sin alterar resultados, técnica ni espacios de carrera. Las modalidades de amigos y universo online declaran sus dependencias sin crear sesiones falsas. Configuración local ajusta resolución de render, volumen de señales provisionales y movimiento de interfaz. Perfil, controles y créditos informan sobre datos y alcance real. Todo sigue siendo una interfaz web 2D sobre render WebGL provisional: la identidad visual del menú no acredita el fotorrealismo final.

## Configuración (etapa 03)

Preferencias globales del dispositivo: perfiles automáticos/bajo/medio/alto/ultra/personalizado, escala de resolución, distancia de dibujo y límite de dibujo por segundo; volumen general y de efectos sintetizados; cámara, velocidad de rivales, consumo de necesidades, duración del siguiente partido juvenil y velocidad de simulación; movimiento reducido, contraste alto, visibilidad del HUD y remapeo de acciones de teclado/botones principales de mando. La pantalla explica explícitamente las capacidades pendientes del GDD. El idioma actual es español; no existe otro paquete de traducción. Música, ambiente, comentarios, voces y subtítulos de audio dependen de contenido real y sistema de audio posterior. Texturas, sombras, reflejos, iluminación avanzada y antialiasing conmutable dependen del pipeline gráfico futuro; la luz básica diurna no se anuncia como acabado final.

## Futbolista y origen (etapa 04)

El jugador de 12 años tiene nombre, apellido y apodo, identidad de género, nacionalidad/región inicial, ciudad, fecha de nacimiento, altura/peso/complexión, piel/ojos/cabello/rostro/vestimenta, pierna hábil, posición, club favorito y club formativo. Los perfiles de familia combinan economía humilde/media/adinerada, presencia y apoyo, junto con personalidad y talento; la dificultad de vida accesible/realista/extrema afecta el desgaste. La generación aleatoria compone un perfil válido. El potencial se determina con variación oculta y limita crecimiento técnico sin garantizar éxito.

La vista WebGL de 360° usa el mismo maniquí geométrico del mundo, con tonos y proporciones elementales ajustados. Es un recurso **provisional**, no un modelo humano realista. Las ciudades reales, reacción social al género, cambio de rol jugable por posición y pipeline anatómico/materiales todavía requieren sistemas posteriores.

## Etapa 05: persistencia

Tres espacios locales independientes con nombre de carrera, fecha y tiempo jugado. Guardado manual, automático y al ocultar/cerrar; partido activo, progreso de carrera, temporadas y ajustes en sobre versionado con integridad y copia previa. Las versiones anteriores se leen y migran sin borrar sus bytes. Exportación/importación JSON y puerto abstracto de sincronización para una futura etapa online. Relaciones, contratos, inventario y agenda disponen de colecciones persistentes; sus sistemas de juego completos siguen en sus etapas correspondientes.

## Etapa 06: motor visual

Ruta WebGL 2 con sombreado metallic-roughness, textura y mapa normal/oclusión procedural, luz de entorno filtrada, sombra solar y antialiasing MSAA; perfiles de coste visual y escena material de referencia junto a la cancha. GLTF/GLB y mallas meshopt son admitidos por el cargador, bajo manifiesto local de recursos. Los recursos procedurales y personajes articulados actuales son provisionales. Pendientes: texturas y modelos humanos/urbanos de calidad final con derechos, SSAO de pantalla, reflejos locales precisos, texturas KTX2 y medición en dispositivos.

## Etapa 07: cuerpo y movimiento

Un perfil creado a los 12 años alimenta el mismo esqueleto con pesos de piel en visor, ciudad y partido. El cuerpo visual deriva altura, peso y musculatura de edad/condición; vestimenta club, entrenamiento y casual usa materiales distintos. Las poses de movimiento, vida diaria, salto y remate se mezclan sin cambiar reglas del juego. Los detalles faciales y la geometría anatómica actuales son provisionales; el objetivo de humanos fotorrealistas con animación capturada, ropa/cabello de alta fidelidad y adaptación completa al terreno sigue vigente.

## Etapa 08: controles y cámaras

La carrera usa una capa compartida de intención de movimiento, adaptadores de teclado, Gamepad API y táctil, con cambio de dispositivo activo y guía contextual. Las teclas y botones jugables se reasignan; la sensibilidad, zona muerta radial y campo visual se guardan por dispositivo. Las cámaras primera persona, tercera persona, seguimiento elevado y libre son compartidas por WebGL 1 y 2; la cámara evita las huellas sólidas de edificios. El joystick virtual mueve al jugador, salvo en cámara libre que mueve el visor; acciones táctiles corresponden al contexto. Los perfiles de exploración/fútbol/menú tienen acciones reales; conducción queda como contrato hasta existir vehículos en etapa 20. Apuntar/rematar/pasar y empujar la pelota reutilizan fútbol/física existentes. La altura de salto actual es animación visual, no movimiento físico ni control de vehículos.

## Etapa 06.1 — personas paramétricas

La identidad persistente alimenta la malla MakeHuman HM08 en el editor, mundo y partido. Los objetivos de anatomía juvenil, edades, piel, pelo, ropa, rasgos, animaciones faciales y fotorrealismo siguen vigentes. Inventario y procedencia en `docs/HUMAN-ASSETS.md`.

## Nota 06.1 — personajes secundarios

El render WebGL 2 deriva perfiles visuales reproducibles por actor y ofrece combinación de rasgos de dos progenitores como contrato futuro. No hay familiares persistentes ni genealogía jugable. El protagonista conserva su perfil persistente; los compañeros ya no reutilizan su apariencia.

## Validación visual del protagonista de 12 años (06.1)

La entrega prioriza un único jugador con editor y carrera persistente. Su camiseta de manga corta, short y botines son mallas skinned independientes; iris y pupila tienen geometría, y piel/tela/pelo usan microdetalle empaquetado. Estos cambios no establecen una calidad FC 27. La aceptación exige revisar primeros planos frontales y laterales, retocar anatomía juvenil y ajustar pelo y prendas durante caminar, correr, girar y rematar en hardware real.

## Personaje y envejecimiento 06.1

El editor permite inspeccionar cada año entre 12 y 80 sin alterar la edad inicial de la carrera, que sigue siendo 12. La apariencia del personaje en el mundo y partido deriva de la edad y perfil persistidos. Objetivo pendiente: anatomía juvenil y envejecimiento modelado profesionalmente, microdetalle de piel, pelo y ropa con deformación convincente. Pensamiento y conducta de NPC mediante IA requieren una arquitectura de simulación verificable; no forman parte de esta entrega visual.

La primera persona seleccionada usa una mezcla continua de objetivos anatómicos MakeHuman niño, adulto joven y mayor, en un rig único. La preview no convierte la carrera juvenil en un adulto; el aspecto se deriva de la edad al jugar. Ropa, cabello, expresiones y textura requieren trabajo artístico adicional.

## Primer juvenil: lectura de silueta

La aceptación visual requiere torso natural de perfil, manos y piernas suaves, ojos alineados, pelo con nacimiento plausible, postura no rígida, cuerpo entero visible y ropa separada sin intersecciones en carrera/giro/remate. La simulación conserva inicio a los 12 y progresión anual de vista 12–80. La implementación actual es una iteración del primer personaje, sujeta a inspección visual.
