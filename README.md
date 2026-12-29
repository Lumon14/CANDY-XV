# Candy XV — Invitación Digital de Quinceañera

Invitación web interactiva para los **15 años de Candy**, diseñada con temática de **mariposas** en paleta morado real, lila, lavanda, rosa pastel, marfil y dorado.

## Características principales

- **Sobre animado interactivo:** pantalla inicial con mariposas flotantes y sello dorado de mariposa que revela la invitación y reproduce la música de fondo.
- **Portada y cuenta regresiva:** contador en tiempo real hacia el **Sábado, 06 de Febrero de 2027 — 08:00 PM**.
- **Secciones dedicadas para Invitan y Padrinos:**
  - **Invitan:** Julliana del Pilar Samame Altamirano y Julio Reynaldo Samame Alvarez.
  - **Padrinos:** Ytala del Rocio Samame Altamirano y Julio César Samame Altamirano.
- **Lugar del evento:** Local Casino de Guardia Civil, Calle Naturaleza 143 (referencia: a espaldas del colegio Manuel Pardo), con botón directo a Google Maps.
- **Código de vestimenta y galería:** paleta sugerida para invitados y visor lightbox al tocar cada fotografía.
- **Lista de regalos:** sugerencias con imágenes referenciales de productos peruanos (*skincare suave, maquillaje, perfumes, joyas, carteras, productos deportivos y peluches*).
- **Lluvia de sobres (Yape, Transferencia bancaria y Efectivo):** selector de modalidad que resguarda datos sensibles (sin mostrar teléfonos ni números de cuenta en el sitio público), con campo **De**, **Dedicatoria**, subida de captura con vista previa y envío por WhatsApp.
- **Confirmación (RSVP) con doble fecha de corte:** soporta dos fechas sin duplicar la página (`22 de Enero` por defecto o `?corte=22`, y `31 de Enero` con `?corte=31`), registrando nombre y cantidad de sillas/platos.
- **Panel sutil de organización (solo familia):** accesible con 5 toques en el emblema de mariposa del pie de página (o `?mama=1`) para ver sillas seguras (22 Ene) vs. por reconfirmar (31 Ene), copiar ambos enlaces, filtrar y exportar a CSV. Ver [docs/google-sheets-rsvp.md](docs/google-sheets-rsvp.md) para sincronización en la nube entre dispositivos.

## Estructura del proyecto

```text
CANDY-XV/
├── index.html              # Estructura principal e íconos SVG
├── css/
│   └── styles.css          # Estilos, paleta morado/dorado y animaciones
├── js/
│   └── main.js             # Configuración, contador, galería y lluvia de sobres
├── audio/
│   └── musica.mp3          # Audio de fondo
├── img/
│   ├── favicon.svg         # Ícono de pestaña del navegador
│   └── regalos/            # Imágenes referenciales de la lista de regalos
├── .gitignore
└── README.md
```

## Personalización rápida

Los datos principales (nombre, fecha del evento, enlace de Google Maps y música) se encuentran centralizados en el objeto `CONFIG` al inicio de `js/main.js`. No se exponen números telefónicos ni cuentas bancarias en el código público.

## Vista previa local

Al ser un sitio estático, puedes abrirlo con cualquier servidor HTTP local, por ejemplo:

```bash
npx serve .
```

O publicarlo directamente usando **GitHub Pages** desde la rama `main` del repositorio [`Lumon14/CANDY-XV`](https://github.com/Lumon14/CANDY-XV).
