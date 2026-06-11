"""
Ejercicio 1 - Procesamiento Visual e IA
Examen Final de Computación Visual 2026-I
Universidad Nacional de Colombia

Pipeline de procesamiento de imágenes:
1. Carga de imagen original
2. Conversión a escala de grises
3. Conversión a espacio de color HSV
4. Suavizado Gaussiano
5. Detección de bordes con Canny
6. Segmentación con umbral de Otsu + detección de contornos
7. Guardado de resultados comparativos
"""

import cv2
import numpy as np
import os
import sys


def crear_imagen_ejemplo(ancho=640, alto=480):
    """
    Crea una imagen de ejemplo con formas geométricas de colores
    para demostrar el pipeline de procesamiento visual.
    """
    img = np.zeros((alto, ancho, 3), dtype=np.uint8)

    # Fondo con gradiente
    for y in range(alto):
        valor = int(40 + (y / alto) * 60)
        img[y, :] = (valor, valor + 10, valor + 20)

    # Círculo rojo
    cv2.circle(img, (160, 200), 70, (0, 0, 220), -1)
    cv2.circle(img, (160, 200), 70, (0, 0, 180), 3)

    # Rectángulo verde
    cv2.rectangle(img, (300, 130), (440, 270), (0, 200, 0), -1)
    cv2.rectangle(img, (300, 130), (440, 270), (0, 150, 0), 3)

    # Triángulo azul
    puntos = np.array([[520, 280], [580, 140], [630, 280]], np.int32)
    cv2.fillPoly(img, [puntos], (200, 100, 0))
    cv2.polylines(img, [puntos], True, (150, 80, 0), 3)

    # Elipse amarilla
    cv2.ellipse(img, (320, 380), (100, 50), 0, 0, 360, (0, 220, 220), -1)
    cv2.ellipse(img, (320, 380), (100, 50), 0, 0, 360, (0, 180, 180), 3)

    # Estrella (polígono)
    centro_x, centro_y = 530, 380
    puntos_estrella = []
    for i in range(10):
        angulo = np.radians(i * 36 - 90)
        radio = 50 if i % 2 == 0 else 25
        x = int(centro_x + radio * np.cos(angulo))
        y = int(centro_y + radio * np.sin(angulo))
        puntos_estrella.append([x, y])
    puntos_estrella = np.array(puntos_estrella, np.int32)
    cv2.fillPoly(img, [puntos_estrella], (180, 0, 180))

    return img


def paso_1_cargar_imagen(ruta_imagen=None):
    """Paso 1: Cargar una entrada visual usando OpenCV."""
    if ruta_imagen and os.path.exists(ruta_imagen):
        print(f"[Paso 1] Cargando imagen desde: {ruta_imagen}")
        imagen = cv2.imread(ruta_imagen)
        if imagen is None:
            print("  -> Error al cargar la imagen. Usando imagen de ejemplo.")
            imagen = crear_imagen_ejemplo()
    else:
        print("[Paso 1] No se proporcionó imagen. Generando imagen de ejemplo con formas geométricas.")
        imagen = crear_imagen_ejemplo()

    print(f"  -> Dimensiones: {imagen.shape[1]}x{imagen.shape[0]}, Canales: {imagen.shape[2]}")
    return imagen


def paso_2_escala_de_grises(imagen):
    """Paso 2: Convertir la entrada original a escala de grises."""
    print("[Paso 2] Convirtiendo a escala de grises (BGR -> GRAY)")
    grises = cv2.cvtColor(imagen, cv2.COLOR_BGR2GRAY)
    print(f"  -> Resultado: imagen de 1 canal, rango [{grises.min()}, {grises.max()}]")
    return grises


def paso_3_espacio_hsv(imagen):
    """Paso 3: Convertir a espacio de color HSV."""
    print("[Paso 3] Convirtiendo a espacio de color HSV (BGR -> HSV)")
    hsv = cv2.cvtColor(imagen, cv2.COLOR_BGR2HSV)
    print(f"  -> H: [{hsv[:,:,0].min()}, {hsv[:,:,0].max()}]")
    print(f"  -> S: [{hsv[:,:,1].min()}, {hsv[:,:,1].max()}]")
    print(f"  -> V: [{hsv[:,:,2].min()}, {hsv[:,:,2].max()}]")
    return hsv


def paso_4_suavizado(imagen, kernel_size=7):
    """
    Paso 4: Aplicar filtro de suavizado Gaussiano.
    
    Parámetros:
        kernel_size: Tamaño del kernel gaussiano (debe ser impar).
                     Un valor mayor produce mayor suavizado.
                     Se usa 7 para un suavizado moderado que preserve estructura.
    """
    print(f"[Paso 4] Aplicando suavizado Gaussiano (kernel={kernel_size}x{kernel_size}, sigma=0 auto)")
    suavizado = cv2.GaussianBlur(imagen, (kernel_size, kernel_size), 0)
    print(f"  -> Sigma automático calculado: {0.3 * ((kernel_size - 1) * 0.5 - 1) + 0.8:.2f}")
    return suavizado


def paso_5_deteccion_bordes(imagen_gris, umbral_bajo=50, umbral_alto=150):
    """
    Paso 5: Aplicar detección de bordes con Canny.
    
    Parámetros:
        umbral_bajo: Umbral inferior del histéresis (50). 
                     Bordes con gradiente < este valor se descartan.
        umbral_alto: Umbral superior del histéresis (150).
                     Bordes con gradiente > este valor se aceptan directamente.
    
    Decisión: Se usa Canny por su capacidad de detección multi-etapa
    (suavizado, gradiente, supresión no-máxima, histéresis).
    """
    print(f"[Paso 5] Aplicando detección de bordes Canny (umbral_bajo={umbral_bajo}, umbral_alto={umbral_alto})")
    bordes = cv2.Canny(imagen_gris, umbral_bajo, umbral_alto)
    pixeles_borde = np.count_nonzero(bordes)
    total_pixeles = bordes.shape[0] * bordes.shape[1]
    print(f"  -> Píxeles de borde detectados: {pixeles_borde} ({100*pixeles_borde/total_pixeles:.2f}%)")
    return bordes


def paso_6_segmentacion(imagen, imagen_gris):
    """
    Paso 6: Segmentación con umbral de Otsu + detección de contornos.
    
    Técnica clásica: Umbralización de Otsu para binarizar la imagen,
    seguida de detección de contornos para identificar objetos.
    
    Otsu encuentra automáticamente el umbral óptimo que minimiza
    la varianza intra-clase.
    """
    print("[Paso 6] Segmentación: Otsu + detección de contornos")

    # Umbralización de Otsu
    umbral_otsu, binaria = cv2.threshold(imagen_gris, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    print(f"  -> Umbral de Otsu calculado: {umbral_otsu:.1f}")

    # Operaciones morfológicas para limpiar
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    binaria = cv2.morphologyEx(binaria, cv2.MORPH_CLOSE, kernel, iterations=2)
    binaria = cv2.morphologyEx(binaria, cv2.MORPH_OPEN, kernel, iterations=1)

    # Detección de contornos
    contornos, _ = cv2.findContours(binaria, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    # Filtrar contornos pequeños (ruido)
    area_minima = 500
    contornos_filtrados = [c for c in contornos if cv2.contourArea(c) > area_minima]
    print(f"  -> Contornos detectados: {len(contornos)}, filtrados (área>{area_minima}): {len(contornos_filtrados)}")

    # Dibujar resultados sobre la imagen original
    resultado = imagen.copy()
    for i, contorno in enumerate(contornos_filtrados):
        # Color diferente para cada objeto
        color = [
            (0, 255, 0),    # verde
            (255, 0, 0),    # azul
            (0, 255, 255),  # amarillo
            (255, 0, 255),  # magenta
            (0, 165, 255),  # naranja
            (255, 255, 0),  # cian
        ][i % 6]

        cv2.drawContours(resultado, [contorno], -1, color, 3)

        # Bounding box y etiqueta
        x, y, w, h = cv2.boundingRect(contorno)
        cv2.rectangle(resultado, (x, y), (x + w, y + h), color, 2)
        area = cv2.contourArea(contorno)
        etiqueta = f"Obj {i+1} (A={area:.0f})"
        cv2.putText(resultado, etiqueta, (x, y - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)

    return resultado


def guardar_resultados(resultados, carpeta_salida):
    """Paso 7: Guardar todas las salidas intermedias y finales."""
    print(f"\n[Paso 7] Guardando resultados en: {carpeta_salida}")
    os.makedirs(carpeta_salida, exist_ok=True)

    for nombre, imagen in resultados.items():
        ruta = os.path.join(carpeta_salida, f"{nombre}.png")
        cv2.imwrite(ruta, imagen)
        print(f"  -> Guardado: {ruta}")


def main():
    """Pipeline principal de procesamiento visual."""
    print("=" * 60)
    print("  PIPELINE DE PROCESAMIENTO VISUAL")
    print("  Examen Final - Computación Visual 2026-I")
    print("=" * 60)
    print()

    # Directorio de resultados
    script_dir = os.path.dirname(os.path.abspath(__file__))
    carpeta_resultados = os.path.join(script_dir, "..", "resultados")

    # Verificar si se pasó una imagen como argumento
    ruta_imagen = sys.argv[1] if len(sys.argv) > 1 else None

    # Paso 1: Cargar imagen
    original = paso_1_cargar_imagen(ruta_imagen)
    print()

    # Paso 2: Escala de grises
    grises = paso_2_escala_de_grises(original)
    print()

    # Paso 3: Espacio de color HSV
    hsv = paso_3_espacio_hsv(original)
    print()

    # Paso 4: Suavizado Gaussiano
    suavizado = paso_4_suavizado(original, kernel_size=7)
    print()

    # Paso 5: Detección de bordes (sobre la imagen en grises suavizada)
    grises_suavizado = cv2.cvtColor(suavizado, cv2.COLOR_BGR2GRAY)
    bordes = paso_5_deteccion_bordes(grises_suavizado, umbral_bajo=50, umbral_alto=150)
    print()

    # Paso 6: Segmentación
    segmentacion = paso_6_segmentacion(original, grises)
    print()

    # Paso 7: Guardar resultados
    resultados = {
        "original": original,
        "grises": grises,
        "hsv_o_lab": hsv,
        "suavizado": suavizado,
        "bordes": bordes,
        "deteccion_o_segmentacion": segmentacion,
    }
    guardar_resultados(resultados, carpeta_resultados)

    print("\n" + "=" * 60)
    print("  Pipeline completado exitosamente.")
    print("=" * 60)


if __name__ == "__main__":
    main()
