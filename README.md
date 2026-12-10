# Fútbol Real

Simulador de vida y carrera de un futbolista desde los 12 años. Primera plataforma: web 3D; teclado, mouse, mandos y táctil.

## Ejecutar

Con Python 3 instalado, ejecutar desde esta carpeta:

```sh
python3 -m http.server 8000
```

Abrir http://localhost:8000. No necesita paquetes ni servicios externos. Para abrir sin instalar nada, descargar `dist/Futbol-Real.html` y hacer doble clic en Chrome o Edge. El archivo contiene estilos y lógica completos. En el menú elegí Partida 1, 2 o 3; una carrera nueva no sobrescribe un espacio ocupado. `index.html` usa módulos y requiere HTTP; los guardados del archivo local dependen de la configuración de almacenamiento del navegador.

## Desarrollo en curso — implementación verificada parcialmente

- Predio 3D explorable y tres cámaras, recuperados de v0.1.
- Sesión de definición de dos minutos con arquero que sigue la trayectoria del balón.
- Primer partido juvenil de tres minutos con diez adversarios de campo, nueve compañeros de campo, tu futbolista y dos arqueros y pase dirigido a un compañero, marcador, reloj y dos tiempos.
- Ampliación del barrio explorable hacia el oeste de la cancha.
- Compañeros con reacción básica al balón, saques laterales, córners, saques de arco y fuera de juego al tocar o disputar tras el pase, faltas, tarjetas, tiros libres y penales básicos.
- Acciones de alimentación, agua, gimnasio y trabajo según edad, con saldo y necesidades persistentes.
- Registro de tiros, atajadas y goles; progreso de técnica y disciplina al finalizar.
- Teléfono con carrera, temporada, calendario del rival, banco y estado físico; mensajes fijos marcados provisionales. Estudio, familia y descanso tienen coste de tiempo. También se puede estudiar y ver a la familia desde dos edificios del barrio.
- Calendario semanal y envejecimiento desde los 12 años; hidratación, hambre, condición y salud cambian al pasar las semanas.
- Temporada juvenil de 52 semanas con una participación semanal, tabla actual y final consultables en el teléfono, historial guardado y nueva temporada automática. Los tres clubes rivales son academias ficticias.
- Historial juvenil de victorias, empates, derrotas y puntos; el estudio, la familia y la disciplina influyen en la mejora futbolística.
- Guardado local validado de partida, partido y entrenamiento en curso, con migración de partidas v0.1/v0.2.
- Simulación con pasos de 1/120 s, independiente del refresco de pantalla.
- Pausa automática al perder foco o esconder la pestaña.

## Controles

| Acción | Teclado / mouse | Xbox / PlayStation (mapeo estándar del navegador) |
| --- | --- | --- |
| Mover | WASD o flechas | Stick izquierdo |
| Mirar | Arrastrar sobre el mundo | Stick derecho |
| Correr | Shift | RT / R2 |
| Pase | Q | A / Cruz |
| Remate | Espacio | B / Círculo |
| Entrada defensiva | F | X / Cuadrado |
| Interactuar | E | Y / Triángulo |
| Cámara | C | Pulsar stick izquierdo |
| Teléfono / pausa | M | Menu / Options |
| Iniciar sesión de entrenamiento | Botón Entrenar | View / Share |
| Elegir opción del teléfono | Tab + Enter | Cruceta arriba/abajo + A/Cruz |
| Cerrar teléfono | Escape | B / Círculo |

Conectar un mando y pulsar un botón para que el navegador lo detecte. Mandos sin mapeo estándar pueden requerir configuración del sistema. Los controles táctiles aparecen en dispositivos con puntero táctil.

## Pruebas

Node.js 22 o superior: `npm test` y `npm run check`. `npm run build` regenera el HTML descargable; `npm run smoke` comprueba las rutas servidas por HTTP. Ver [arquitectura](ARCHITECTURE.md) y [mapa de 32 etapas](ROADMAP.md).

## Estado visual y alcance

Es un prototipo técnico con modelos geométricos provisionales. Todavía no es fotorrealista, no representa ciudades reales y tiene un primer partido simplificado de tres minutos, con arbitraje básico de faltas y fuera de juego por toque, pero sin arbitraje completo, VAR ni multijugador. El objetivo final continúa siendo realismo visual y de jugabilidad; no se promete 60–120 FPS sin medir dispositivos reales.

Ver [requisitos recuperados](docs/VISION.md) y [próximas etapas](docs/ROADMAP.md). La sesión de definición usa un terreno de entrenamiento reducido de 36 × 64,8 m. El balón tiene rebote, gravedad y fricción simplificados; faltan colisiones de postes y redes, contactos corporales y animación esquelética.

## Etapa 06: render PBR experimental

Ejecutá `npm ci` antes de `npm start`: `index.html` usa import map local para Three.js. `npm run build` crea `dist/Futbol-Real.html` con todas las dependencias embebidas y se abre sin instalar nada. En WebGL 2 se usa `src/graphics/pbr-scene.js`; en otros navegadores sigue disponible el render WebGL 1. El barrio, los humanos y las texturas son provisionales. Comparación y límites medidos: [docs/graphics-stage06.md](docs/graphics-stage06.md).

## Etapa 07: personajes animados experimentales

La ruta WebGL 2 comparte un rig skinned de 17 huesos en el creador, el barrio y el partido. Las poses de caminar, correr, girar, saltar, sentarse, descansar y hablar son clips originales programáticos. El perfil de altura/peso cambia visualmente con edad y condición. El material y la anatomía siguen siendo provisionales; en WebGL 1 permanece el maniquí anterior. Teclado J, L1 del mando o «Saltar» táctil activan la animación visual; no hay todavía colisión vertical de salto.

## Etapa 08: controles y cámaras

En partida: WASD (reasignable) para moverte, Shift para correr, J para saltar visualmente, arrastrar para mirar y C para alternar tercera persona, primera persona, seguimiento elevado y cámara libre. En cámara libre, WASD o joystick mueven el visor y U/O cambian su altura, sin mover al futbolista. Las opciones de controles permiten reasignar teclas/botones, zona muerta, sensibilidad y campo de visión. En móvil se usa joystick y botones de acciones; el dispositivo activo se indica en el HUD. El mando requiere que el navegador exponga la Gamepad API. El perfil de conducción queda pendiente de vehículos.

## Primer juvenil visual — etapa 06.1 parcial

[Descargar HTML autocontenido](dist/Futbol-Real.html) para abrirlo con doble clic en Chrome/Edge. [Video del editor y cancha](docs/youth-visual/editor-y-cancha.webm) · [Frente antes](docs/youth-visual/frente-antes.png) · [Frente después](docs/youth-visual/frente-despues.png) · [Perfil](docs/youth-visual/perfil.png). Los archivos se generaron desde el propio HTML offline en Chromium headless; se verificó la conservación de nariz, mentón y torso al reabrir la carrera. Aspecto provisional; etapa abierta.

Comparación de la misma vista del canvas: [rostro antes](docs/youth-visual/rostro-antes.png) · [rostro después](docs/youth-visual/rostro-despues.png) · [rostro de perfil](docs/youth-visual/rostro-perfil.png).
