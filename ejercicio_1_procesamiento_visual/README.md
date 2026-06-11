# Ejercicio 1 - Procesamiento Visual e IA

## Propósito

Pipeline de procesamiento de imágenes que demuestra operaciones fundamentales de computación visual: conversión de espacios de color, filtrado espacial, detección de bordes y segmentación de objetos.

## Herramientas y librerías

| Librería | Versión | Uso |
|----------|---------|-----|
| OpenCV | 4.10.0 | Procesamiento de imágenes, conversiones de color, filtros, detección de bordes |
| NumPy | 1.26.4 | Manipulación de arrays, generación de imagen de ejemplo |
| Python | 3.10+ | Lenguaje base |

## Pipeline de operaciones

```
Imagen original
    │
    ├──► [Paso 2] Escala de grises (BGR → GRAY)
    │
    ├──► [Paso 3] Espacio HSV (BGR → HSV)
    │
    ├──► [Paso 4] Suavizado Gaussiano (kernel 7×7)
    │         │
    │         └──► [Paso 5] Detección de bordes Canny (50, 150)
    │
    └──► [Paso 6] Segmentación Otsu + Contornos
```

## Parámetros y decisiones técnicas

### Suavizado Gaussiano (Paso 4)
- **Kernel**: 7×7 — balance entre reducción de ruido y preservación de estructura
- **Sigma**: 0 (auto-calculado por OpenCV como `0.3*((ksize-1)*0.5 - 1) + 0.8 ≈ 1.7`)
- **Justificación**: Se aplica antes de la detección de bordes para reducir falsos positivos por ruido

### Detección de bordes Canny (Paso 5)
- **Umbral bajo**: 50 — bordes débiles se descartan por debajo de este valor
- **Umbral alto**: 150 — bordes fuertes se aceptan directamente
- **Ratio**: 1:3 (recomendado por Canny)
- **Justificación**: Canny es superior a Sobel por su supresión de no-máximos y umbralización por histéresis

### Segmentación Otsu (Paso 6)
- **Método**: Umbralización automática de Otsu + operaciones morfológicas + contornos
- **Área mínima**: 500 px — filtra ruido y contornos irrelevantes
- **Justificación**: Otsu es óptimo para imágenes bimodales; las operaciones morfológicas (cierre + apertura) limpian la máscara binaria

## Instalación

```bash
cd ejercicio_1_procesamiento_visual
pip install -r requirements.txt
```

## Ejecución

```bash
# Con imagen de ejemplo generada automáticamente
python src/main.py

# Con imagen propia
python src/main.py ruta/a/tu/imagen.jpg
```

## Resultados

| Archivo | Descripción |
|---------|-------------|
| `resultados/original.png` | Imagen de entrada (formas geométricas) |
| `resultados/grises.png` | Conversión a escala de grises |
| `resultados/hsv_o_lab.png` | Conversión al espacio HSV |
| `resultados/suavizado.png` | Filtro Gaussiano 7×7 aplicado |
| `resultados/bordes.png` | Detección de bordes Canny |
| `resultados/deteccion_o_segmentacion.png` | Objetos segmentados con contornos y bounding boxes |

## Dificultades y soluciones

1. **Selección de umbrales para Canny**: Se probaron ratios 1:2 y 1:3. El ratio 1:3 (50/150) generó bordes más limpios en la imagen de ejemplo.
2. **Ruido en segmentación**: Los contornos pequeños generaban falsos positivos. Se resolvió con filtrado por área mínima y operaciones morfológicas.

## Uso de IA

Se utilizó Kiro (asistente IA) para la generación del código base del pipeline y la documentación. El estudiante verificó:
- La correcta ejecución del script
- Los resultados visuales generados
- Los parámetros seleccionados
