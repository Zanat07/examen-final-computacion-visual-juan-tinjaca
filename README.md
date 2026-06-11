# Examen Final - Computación Visual 2026-I

**Universidad Nacional de Colombia**  
**Curso:** Computación Visual  
**Estudiante:** Juan Tinjaca

---

## Descripción general

Entrega práctica del examen final que integra procesamiento de imágenes, visión por computador, gráficos 3D, materiales, animación, interacción y documentación técnica.

## Estructura del repositorio

```
examen-final-computacion-visual-juan-tinjaca/
├── README.md                              (este archivo)
├── ejercicio_1_procesamiento_visual/
│   ├── src/main.py                        (pipeline de procesamiento)
│   ├── requirements.txt                   (dependencias Python)
│   ├── resultados/                        (imágenes generadas)
│   └── README.md                          (documentación del ejercicio)
└── ejercicio_2_escena_3d_interactiva/
    ├── src/
    │   ├── index.html                     (página principal)
    │   └── main.js                        (escena Three.js)
    ├── media/                             (capturas y demo)
    └── README.md                          (documentación del ejercicio)
```

## Ejercicios

### Ejercicio 1 - Procesamiento Visual e IA

Pipeline de procesamiento de imágenes en Python con OpenCV que realiza:
1. Carga de imagen (o generación de ejemplo)
2. Conversión a escala de grises
3. Conversión a espacio de color HSV
4. Suavizado Gaussiano (kernel 7×7)
5. Detección de bordes Canny
6. Segmentación con Otsu + detección de contornos
7. Guardado de resultados comparativos

**[→ Ver documentación completa](ejercicio_1_procesamiento_visual/README.md)**

### Ejercicio 2 - Escena 3D Interactiva (Exploración Espacial)

Escena 3D con Three.js que simula una base lunar interactiva:
- Rover controlable con WASD
- Astronauta animado que orbita la estación
- Estación espacial modular con jerarquía de objetos
- Paneles solares articulados
- Nave con secuencia de lanzamiento
- Materiales PBR, sombras, iluminación multi-fuente

**[→ Ver documentación completa](ejercicio_2_escena_3d_interactiva/README.md)**

## Dependencias

### Ejercicio 1
- Python 3.10+
- OpenCV 4.10.0
- NumPy 1.26.4

### Ejercicio 2
- Navegador web moderno (Chrome, Firefox, Edge)
- Servidor HTTP local (Python, Node.js, o Live Server)
- Three.js 0.162.0 (cargado desde CDN, no requiere instalación)

## Instalación y ejecución rápida

### Ejercicio 1
```bash
cd ejercicio_1_procesamiento_visual
pip install -r requirements.txt
python src/main.py
```

### Ejercicio 2
```bash
cd ejercicio_2_escena_3d_interactiva/src
python -m http.server 8000
# Abrir http://localhost:8000 en el navegador
```

## Evidencias

Las evidencias visuales se encuentran en:
- `ejercicio_1_procesamiento_visual/resultados/` — Imágenes del pipeline
- `ejercicio_2_escena_3d_interactiva/media/` — Capturas y GIF/video de la escena 3D

## Análisis técnico

| Aspecto | Ejercicio 1 | Ejercicio 2 |
|---------|-------------|-------------|
| Procesamiento de imagen | ✅ Pipeline completo | - |
| Visión por computador | ✅ Detección + segmentación | - |
| Gráficos 3D | - | ✅ Escena completa |
| Materiales | - | ✅ PBR (roughness/metalness) |
| Iluminación | - | ✅ Multi-fuente coherente |
| Animación | - | ✅ Múltiples objetos |
| Interacción | - | ✅ Teclado + mouse + UI |
| Documentación | ✅ | ✅ |

## Uso de IA

Se utilizó **Kiro** (asistente IA en IDE) como herramienta de apoyo para:
- Generación de código base
- Estructuración del repositorio
- Documentación técnica

Todas las soluciones fueron revisadas y validadas por el estudiante.
