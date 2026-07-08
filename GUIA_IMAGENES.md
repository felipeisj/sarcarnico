# Guía de Carga y Optimización de Imágenes para Sarcárnico

Esta guía describe cómo funciona el sistema de optimización automática de imágenes del sitio web y proporciona las especificaciones recomendadas para cargar nuevo contenido en el panel de administración.

---

## 🚀 ¿Cómo funciona nuestro sistema automático?

El sitio de Sarcárnico está integrado con **Cloudinary** mediante un pipeline de optimización dinámica (`src/lib/cloudinary-helper.ts`). Esto significa que **no tienes que preocuparte por redimensionar de forma manual y milimétrica cada imagen antes de subirla**. El sistema se encarga de lo siguiente de forma automática al renderizar la página:

1. **Conversión de Formato Automática (`f_auto`)**: Convierte la imagen al vuelo al formato más eficiente para el navegador del usuario (como WebP o AVIF). Esto acelera la carga en celulares y reduce el consumo de datos.
2. **Compresión Inteligente (`q_auto`)**: Ajusta la calidad de compresión de forma imperceptible al ojo humano, optimizando el peso de las imágenes.
3. **Recorte Inteligente (`c_fill,g_auto`)**: Si subes una imagen con proporciones distintas a la de la tarjeta del diseño, el servidor **recorta y centra automáticamente** la imagen usando detección de características visuales principales. Evita que las imágenes se deformen, se estiren o rompan la cuadrícula de diseño.

---

## 📐 Especificaciones Recomendadas por Sección

| Sección | Proporción (Aspect Ratio) | Tamaño Recomendado (Píxeles) | Propósito | Consejos de Diseño |
| :--- | :---: | :---: | :---: | :--- |
| **Productos** | **4:3** (Horizontal estándar) | **1200 × 900 px** *(Mínimo: 800 × 600 px)* | Imágenes principales y secundarias de cortes | Mantener el producto **bien centrado** en la foto. Evitar textos incrustados en la imagen. |
| **Categorías** | **4:3** (Horizontal estándar) | **1200 × 900 px** *(Mínimo: 800 × 600 px)* | Portadas del menú de categorías | Fotos representativas del tipo de producto (Ej: cortes de vacuno, cerdo, pollo). |

---

## 💡 Consejos Prácticos para la Carga

* **Peso del Archivo**: Aunque el servidor comprime el archivo final, se recomienda subir imágenes que pesen **menos de 2 MB** para que el proceso de subida en el Panel de Administración sea rápido.
* **Formatos de Entrada**: El formulario acepta archivos estándar de tipo **JPG, JPEG, PNG y WebP**.
* **Fotografía**:
  * Utilizar luz natural o cálida.
  * Mantener el producto en foco, evitando fondos que distraigan.
  * Fotografiar el producto tal como se entrega (buena presentación aumenta la confianza al comprar por WhatsApp).
