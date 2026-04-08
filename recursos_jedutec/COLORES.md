# Paleta de Colores Corporativos - Jedutec

Colores extraidos de https://jedutec.com (variables CSS del tema, computed styles).

---

## Color Primario

| Nombre | HEX | RGB | Uso |
|--------|-----|-----|-----|
| **Verde Jedutec** | `#257700` | rgb(37, 119, 0) | Color principal de la marca, enlaces, botones, navegacion activa |

> Definido como `--primary-color`, `--theme-color` y `--t-color` en el CSS del sitio.

---

## Colores Secundarios / Oscuros

| Nombre | HEX | RGB | Uso |
|--------|-----|-----|-----|
| **Verde oscuro hover** | `#0B7000` | rgb(11, 112, 0) | Hover de botones y enlaces |
| **Verde muy oscuro** | `#074000` | rgb(7, 64, 0) | Sombras y estados activos |

---

## Colores de Texto

| Nombre | HEX | RGB | Uso |
|--------|-----|-----|-----|
| **Texto normal** | `#3D4452` | rgb(61, 68, 82) | Texto del cuerpo, parrafos, titulos H2 |
| **Texto oscuro** | `#1A202B` | rgb(26, 32, 43) | Texto con maximo contraste |
| **Texto claro** | `#83868B` | rgb(131, 134, 139) | Textos secundarios, subtitulos |
| **Texto footer** | `#A1A6B1` | rgb(161, 166, 177) | Texto sobre fondo oscuro del footer |

---

## Colores de Fondo

| Nombre | HEX | RGB | Uso |
|--------|-----|-----|-----|
| **Fondo principal** | `#FFFFFF` | rgb(255, 255, 255) | Fondo general de la pagina |
| **Fondo claro** | `#F0F2F7` | - | Fondo de secciones alternadas |
| **Fondo footer** | `#1A202B` | rgb(26, 32, 43) | Footer oscuro |
| **Borde footer** | `#2A313F` | - | Separadores en footer |

---

## Colores de Estado / UI

| Nombre | HEX | Uso |
|--------|-----|-----|
| **Exito** | `#28A745` | Confirmaciones, alertas ok |
| **Error** | `#FF073A` | Errores, alertas criticas |
| **Borde general** | `#E8E9EB` | Bordes de tarjetas, tablas, inputs |
| **WhatsApp** | `#25D366` | rgb(37, 211, 102) | Boton de WhatsApp |

---

## Aplicacion en la App de Gestion de Flota

Para adaptar la aplicacion React + Tailwind, los tokens CSS recomendados son:

```css
/* tailwind.config.ts - colores personalizados Jedutec */
colors: {
  jedutec: {
    primary:    '#257700',  /* Verde principal */
    dark:       '#0B7000',  /* Verde hover/oscuro */
    darker:     '#074000',  /* Verde muy oscuro */
    text:       '#3D4452',  /* Texto cuerpo */
    'text-dark':'#1A202B',  /* Texto oscuro */
    'text-light':'#83868B', /* Texto secundario */
    bg:         '#FFFFFF',  /* Fondo principal */
    'bg-light': '#F0F2F7',  /* Fondo secciones */
    footer:     '#1A202B',  /* Footer */
    border:     '#E8E9EB',  /* Bordes */
  }
}
```

---

## Resumen Visual

```
VERDE PRINCIPAL  #257700  ████████████  <- Marca, botones, nav
VERDE OSCURO     #0B7000  ████████████  <- Hover
FONDO BLANCO     #FFFFFF  ████████████  <- Fondo
TEXTO CUERPO     #3D4452  ████████████  <- Texto
FONDO FOOTER     #1A202B  ████████████  <- Footer
```
