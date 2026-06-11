# Ejercicio 2 - Escena 3D Interactiva: Exploración Espacial

## Propósito

Escena 3D interactiva que simula una base lunar con rover explorador, astronauta, estación espacial, paneles solares y una nave lanzable. Demuestra jerarquía de objetos, transformaciones, materiales PBR, iluminación, animaciones e interacción del usuario.

## Tema seleccionado

**Exploración espacial** — Base lunar con: superficie lunar procedural, estación espacial modular, rover controlable, astronauta animado, paneles solares articulados y nave con secuencia de lanzamiento.

## Herramientas

| Tecnología | Versión | Uso |
|-----------|---------|-----|
| Three.js | 0.162.0 | Motor de renderizado 3D, materiales PBR, iluminación |
| JavaScript ES Modules | - | Lógica de la aplicación |
| HTML5/CSS3 | - | Interfaz de usuario y controles |
| OrbitControls | Three.js addon | Cámara interactiva orbital |

## Requerimientos cumplidos

| Requerimiento | Implementación |
|---------------|----------------|
| Escena 3D completa | Base lunar con terreno, estación, rover, astronauta, nave, paneles |
| Jerarquía de objetos | Estación espacial (módulo central → módulos laterales → antena → domo) |
| Transformaciones | Traslación (rover WASD), rotación (astronauta orbita, antena gira), escala (llama nave) |
| Cámara interactiva | OrbitControls con damping, zoom, paneo y límites |
| Materiales PBR | MeshStandardMaterial con roughness/metalness en todos los objetos |
| Iluminación coherente | Sol direccional + ambiental + hemisférica + puntuales en estación |
| Animaciones | Astronauta camina, rover brazo oscila, antena rota, paneles siguen sol, nave despega |
| Interacción entre elementos | Astronauta mira al rover cuando está cerca |
| Interacción del usuario | Teclado (WASD, Espacio, P), mouse (cámara), sliders y botones UI |

## Controles

### Teclado
- `W/A/S/D` — Mover rover lunar
- `Espacio` — Lanzar nave espacial
- `P` — Abrir/cerrar paneles solares

### Mouse
- `Click + arrastrar` — Rotar cámara
- `Scroll` — Zoom
- `Click derecho + arrastrar` — Paneo

### Panel UI
- **Velocidad de órbita** — Controla velocidad de animaciones generales
- **Intensidad solar** — Modifica la intensidad de la luz direccional
- **Velocidad del rover** — Ajusta velocidad de movimiento del rover
- **Toggle paneles** — Abre/cierra paneles solares
- **Lanzar nave** — Inicia secuencia de lanzamiento
- **Reiniciar escena** — Restaura posiciones iniciales

## Ejecución

No requiere instalación de dependencias (Three.js se carga desde CDN). Solo se necesita un servidor HTTP local:

```bash
cd ejercicio_2_escena_3d_interactiva/src

# Opción 1: Python
python -m http.server 8000

# Opción 2: Node.js
npx serve .

# Opción 3: VS Code Live Server extension
```

Luego abrir `http://localhost:8000` en el navegador.

## Arquitectura de la escena

```
Scene
├── Iluminación
│   ├── DirectionalLight (sol)
│   ├── AmbientLight
│   ├── HemisphereLight
│   └── PointLight (estación)
├── Starfield (Points, 3000 estrellas)
├── Lunar Surface (PlaneGeometry deformado)
├── Craters (Ring + Torus geometries)
├── Rocks (DodecahedronGeometry × 30)
├── SpaceStation (Group - JERARQUÍA)
│   ├── Central Module (Cylinder)
│   ├── Dome (Sphere parcial)
│   ├── Lateral Modules × 4 (Group)
│   │   ├── Connector (Cylinder)
│   │   └── Module (Cylinder)
│   ├── Support Legs × 4
│   └── Antenna (Group)
│       ├── Pole
│       └── Dish
├── Rover (Group - CONTROLABLE)
│   ├── Body (Box)
│   ├── Cabin (Box)
│   ├── Wheels × 4 (Cylinder)
│   └── Arm (Group - ANIMADO)
│       ├── Segment 1
│       ├── Segment 2
│       └── Sensor Head
├── Astronaut (Group - ANIMADO)
│   ├── Torso, Helmet, Visor
│   ├── Backpack
│   ├── Legs × 2
│   └── Arms × 2
├── Solar Panels × 4 (Group - ARTICULADOS)
│   ├── Pole
│   └── Panel (animable)
└── Spacecraft (Group - LANZABLE)
    ├── Body, Nose Cone
    ├── Fins × 3
    ├── Engine Ring
    └── Flame (togglable)
```

## Decisiones técnicas

1. **Three.js vanilla (sin bundler)**: Se usa import maps para cargar desde CDN. Elimina necesidad de npm/webpack y simplifica la reproducibilidad.
2. **Materiales PBR (MeshStandardMaterial)**: Roughness alto en superficie lunar (0.95), metalness alto en estación (0.8), visor reflectivo del astronauta (metalness 0.9).
3. **Sombras PCF Soft**: Shadow maps de 2048×2048 con filtro suave para mayor realismo.
4. **Tone mapping ACES**: Mejora el rango dinámico visual de la escena espacial.
5. **Terreno procedural**: PlaneGeometry deformado con funciones sinusoidales para simular irregularidades lunares.

## Dificultades y soluciones

1. **Rendimiento con muchas geometrías**: Se limitó el número de rocas y estrellas, y se usó `sizeAttenuation` en las partículas.
2. **Interacción astronauta-rover**: Se implementó un sistema de proximidad que modifica el `rotation.y` del astronauta usando `lerp` para suavizar el giro.
3. **Lanzamiento de nave**: Se usó aceleración exponencial (`delta * (2 + y * 0.5)`) para simular empuje creciente.

## Uso de IA

Se utilizó Kiro (asistente IA) para la generación de la estructura del código y los objetos 3D. El estudiante verificó:
- La correcta visualización en navegador
- Los controles de interacción
- Las animaciones y transiciones
- La coherencia visual del tema espacial
