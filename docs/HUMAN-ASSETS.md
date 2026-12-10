# Etapa 06.1 — inventario verificable de personas 3D

Estado al 10 de diciembre de 2026: implementación parcial. El modelo principal es una malla anatómica MakeHuman HM08 CC0 importada como GLB con UV, piel esquelética y deformaciones reales. El aspecto observado sigue siendo provisional. El personaje usa una primera malla de cuero cabelludo derivada de la topología anatómica, todavía provisional, y materiales planos. La forma juvenil y senil es una primera deformación geométrica original pendiente de validación anatómica. No alcanza el objetivo visual definitivo.

## Procedencia y licencia

- Fuente de `assets/source/makehuman/base.obj`, `rig.game_engine.json`, `weights.game_engine.json`, `hm08_config.json` y los 20 archivos `.target.gz`: proyecto oficial [MakeHuman Community / MPFB2](https://github.com/makehumancommunity/mpfb2/tree/3dd4b202ab5c2f1ac47e391d89302e0258ca3803/src/mpfb/data), revisión fija `3dd4b202ab5c2f1ac47e391d89302e0258ca3803`. `base.obj` declara CC0 en el encabezado. Los datos gráficos centrales de MakeHuman/MPFB se publican bajo [CC0](https://static.makehumancommunity.org/about/license.html). MakeHuman permite expresamente reutilizar la malla, targets y paquete de sistema en un [generador propio](https://www.makehumancommunity.org/mpfb/faq/build_other_chargen.html). El script Blender en este repositorio es original y no incorpora código GPL/AGPL del programa fuente.
- `assets/models/makehuman-hm08.glb` es la exportación transformada de estos recursos. Los dos targets `Age12` y `Age70`, y los materiales planos son originales del proyecto, sujetos a mejora artística. Three.js conserva su licencia MIT según `node_modules/three/LICENSE`.
- [MetaHuman](https://www.metahuman.com/license) permite personajes en otros motores bajo términos de Unreal Engine, con condiciones económicas según ingresos. La redistribución del editor y las herramientas, y el uso de recursos de terceros, requieren revisar los términos específicos de Unreal y Fab. No hay recursos ni herramientas MetaHuman incluidos en este repositorio.

## Censo real y objetivos

| Tipo | Disponible en el GLB o juego | Objetivo |
| --- | ---: | ---: |
| Malla corporal base con UV | 1 | anatomía de calidad final |
| Deformaciones MakeHuman incorporadas | 20 | ≥150 faciales y ≥50 corporales |
| Deformaciones de edad propias | 2 | desarrollo validado de 12 años a vejez |
| Huesos del rig | 53 | animaciones de cuerpo y rostro |
| Rostros predefinidos | 0 | 100 |
| Peinados 3D | 1 malla de cuero cabelludo provisional | 100 |
| Texturas de piel | 0 | 40 tonos |
| Colores seleccionables de piel | 4 materiales | 40 |
| Colores seleccionables de cabello | 4 datos de perfil, sin malla de pelo | 40 |
| Tipos de cejas | 0 | 40 |
| Ojos geométricos | 2 ojos con iris y pupila geométricos | 30 variantes |
| Barbas 3D | 0 | 50 |
| Detalles cutáneos | 0 | 50 |
| Prendas 3D independientes | 2 variantes básicas | 300 |
| Botines 3D independientes | 1 variante básica | 50 |
| Clips originales de movimiento compartidos en runtime | 11 | 20 estilos |
| Expresiones faciales deformables | 0 | 50 |

Los materiales asignados por zonas de la piel no cuentan como ropa confeccionada. Los cuatro colores de pelo afectan la malla de cuero cabelludo. Las variantes largo y medio aún requieren geometrías distintas. La ruta WebGL 1 recurre al rig geométrico anterior. No declarar estas carencias resueltas por la UI.

## Reproducción

`blender -b -t 2 --python scripts/build-human.py` reconstruye el GLB desde los recursos originales fijados. `npm run build` genera `dist/Futbol-Real.html` con el GLB integrado, para abrir con doble clic. `npm test` valida que cada control publicado tenga un target POSITION, UV y pesos de rig. Los `.target.gz` se preservan con sus índices originales para reconstruir el modelo. Los 53 huesos usan cuatro influencias máximas por vértice en la exportación GLB. La ruta PBR actual usa Three.js/WebGL 2.

[Captura del editor, 12 años](creator-12.jpg) · [Captura del editor, vista de 70 años](creator-70.jpg). Ambas capturas se obtuvieron en Chromium headless con SwiftShader. Su acabado es provisional.

## Identidades secundarias — 2026-12-10

El mismo GLB se instancia con perfiles reproducibles derivados de ID para los actores WebGL 2. Esto añade combinaciones de los 20 targets existentes, no nuevos targets, peinados ni prendas. Solo el protagonista usa la identidad de su carrera; el generador acepta dos perfiles progenitores como contrato visual futuro, sin familiares persistentes. Sigue pendiente comprobar diversidad y rendimiento con 22 actores en GPU real.

## Primera entrega juvenil, 2026-12-10

El GLB integra texturas procedurales originales para microdetalle de piel, trama de camiseta/short y pelo, además de superficies separadas `Jersey3D`, `Shorts3D`, `Boots3D` con pesos skinned y mallas de iris/pupila. Es una variante básica de cada prenda, no un catálogo. La camiseta se recortó a manga corta y se suavizó el frente tras revisión visual. El peinado aún tiene silueta de cuero cabelludo/gorra; los mapas no aportan el detalle de piel, ojos y telas necesario para la referencia. Las imágenes/video en `docs/youth-visual` proceden de `file://dist/Futbol-Real.html`. La licencia de las texturas y las geometrías añadidas es original del proyecto; la base HM08 se mantiene CC0. No se incorporaron recursos propietarios.

## Macro targets de edad, 2026-12-10

Se añadieron `caucasian-male-{child,young,old}.target.gz` desde `src/mpfb/data/targets/macrodetails` de MakeHuman Community / MPFB2, commit fijo `3dd4b202ab5c2f1ac47e391d89302e0258ca3803`, bajo los mismos términos CC0 de los datos gráficos citados arriba. Tienen índices HM08 compatibles y el script Blender los incluye como shape keys en cuerpo, pelo y prendas. En runtime se mezclan sin copiar modelos de FC ni GTA. La selección de un solo fenotipo masculino es una limitación del primer personaje, no cobertura final del editor.

Los auxiliares oculares del HM08 usan índices 14598–14741; el exportador aplica las tres deformaciones a cada globo y al iris correspondiente. El aspecto final de párpados y reflejos sigue pendiente de revisión artística.
