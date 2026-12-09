# NhakyraShop — Rediseño Web (Bootstrap 5)

Rediseño moderno y responsivo de la tienda online **NhakyraShop (Paraguay)** con estética **Obsidian & Verde Neón**, menú lateral estilo LTE con catálogos y subcatálogos, carrusel animado de ofertas, ficha técnica interactiva y formulario de envío optimizado para dispositivos móviles.

## Características principales
- **Catálogo estructurado (74 productos reales)**: organizados en 6 categorías principales y 19 subcatálogos desplegables en el menú lateral LTE, limpios de emojis y con íconos SVG uniformes.
- **Header y carrusel de ofertas 100% automático**: banner principal con rotación automática de ofertas destacadas y carrusel horizontal continuo sin saltos ni bugs de GPU.
- **Ficha técnica del producto**: modal completo con galería de fotos, descripción, precio con cálculo de ahorro, SKU, garantía y tabla de especificaciones técnicas.
- **Formulario de envío en 3 pasos (móvil-first)**: selección rápida de ciudades frecuentes en Paraguay, cálculo automático de envío y tiempo estimado, ubicación GPS, foto de fachada, switch de RUC/Razón Social y selección de forma de pago.
- **Sesión de usuario**: modal split-panel para iniciar sesión, crear cuenta (con medidor de seguridad de contraseña), recuperar acceso y autocompletar datos de envío.

## Estructura del proyecto
```
├── index.html
├── css/
│   └── styles.css
└── js/
    ├── catalog-data.js
    └── app.js
```

## Uso local
1. Abrí `index.html` mediante un servidor local (XAMPP en `http://localhost/nhakyra-redesign/` o `php -S 127.0.0.1:8088`).
2. No requiere compilación ni instalación de dependencias locales.
