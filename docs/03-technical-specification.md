# 🏗️ Lenn Vargas — Technical Specification

## 🏗️ Arquitectura y alcance del paquete

### Núcleo incluido (Profile & Identity + Social & Custom Links)

- Perfil con nombre, marca, biografía, fotografía/avatar y portada; CTA principal: «Explore my art / Request a commission».
- Enlaces y tarjetas de navegación: Instagram, TikTok, YouTube, Cara, Discord, Ko-fi, correo de comisiones y enlaces externos a obras o recursos.
- La cantidad de enlaces es ilimitada, incluida su configuración inicial; los ejemplos anteriores no son una cuota. Agrupar por prioridad o tema cuando haga falta.
- Contacto mediante enlaces externos y microinteracciones de interfaz; diseño personalizado sin publicidad obligatoria del desarrollador.

### Secciones adicionales incluidas

| # | Sección | Contenido y comportamiento |
|---|---|---|
| 1 | Galería de obras | 5 ilustraciones o bocetos, incluida «El lunes también tiene sentimientos»; filtro local por categoría y visor ampliable accesible. |
| 2 | Animaciones destacadas | 2 piezas, incluida «Mi cerebro a las 3 a. m.», con reproducción externa compatible o recurso optimizado. |
| 3 | Comisiones | 3 tarjetas de servicios: ilustraciones, diseño de personajes y animaciones breves. |
| 4 | Comunidad y retos | 1 reto creativo de ejemplo con reglas e invitación a Discord; participación fuera del sitio. |
| 5 | Dale una idea a Lenn | 1 herramienta personalizada: generador de ideas a partir de propuestas locales. |
| 6 | Contacto y propuestas | 2 formularios sencillos en una misma sección: solicitud de comisión y colaboración creativa; 4 campos cada uno (nombre, email, tipo/asunto, mensaje). |

**Total:** 6 de 6 secciones adicionales. Los formularios y la herramienta, cuando ocupan una sección propia, ya están contabilizados. Los enlaces agrupados no consumen secciones.

Se aplica como criterio de diseño la propuesta de hasta 5 elementos repetibles del mismo tipo por sección, aún pendiente de confirmación comercial. No es una bolsa transferible; los formularios y herramientas se rigen por sus propios límites. Esta demostración no requiere bloques de contenido extra. El CMS visual queda fuera de la demo base.

### Integraciones incluidas

- Analíticas: Visitas y clics externos; eventos acordados: apertura de obra, generación de idea y confirmación de formulario cuando el proveedor lo permita. Configurar un proveedor compatible bajo cuenta autorizada y respetar privacidad/consentimiento. No simular datos de uso como resultados reales.
- Conexión de un dominio o subdominio existente: documentar DNS y HTTPS; no comprar dominio ni asumir coste de alojamiento. Si no existe acceso autorizado, marcar esta integración pendiente y usar URL de prueba.
- Formularios: proveedor externo compatible, validación, mensajes de envío/confirmación/error y destino autorizado; sin backend propio. La demo pública debe advertir que es ficticia y no solicitar datos personales reales innecesarios. Pruebas con datos sintéticos y entorno autorizado.

#### Configuración actual

- Los formularios usan [FormSubmit](https://formsubmit.co/) mediante POST nativo. El correo de destino es visible en el HTML y los datos introducidos se envían a ese proveedor, que según su documentación conserva los envíos durante 30 días. La interfaz solicita no compartir información sensible. El proveedor gestiona la confirmación, los errores y la página posterior al envío.
- Antes de recibir mensajes, el destinatario debe realizar un primer envío de prueba y confirmar la activación desde el correo que envíe FormSubmit. Ese primer envío no debe considerarse entregado hasta verificarlo. No se ha comprobado la activación ni la entrega.
- Tras la activación, FormSubmit proporciona una cadena que puede reemplazar el correo en la URL de ambos formularios para dejar de mostrarlo directamente en el código público.
- `data/social-links.json` contiene los perfiles ficticios y los enlaces internos. Los perfiles no tienen destino y solo se aceptan enlaces a secciones locales. La lista HTML sirve de respaldo si JavaScript no está disponible o el archivo no carga; actualizarla también cuando se cambien los datos. Para cargar el JSON, servir el sitio por HTTP en lugar de abrirlo con `file://`.
- Como posible CMS futuro, [Decap CMS](https://decapcms.org/docs/collection-file/) es software de código abierto y puede editar archivos JSON. Para utilizar el [backend de GitHub](https://decapcms.org/docs/github-backend/) se necesitarían un repositorio, permisos de escritura y autenticación OAuth compatible; el proyecto aún no tiene repositorio y no se ha configurado ningún CMS. El alojamiento y el servicio OAuth podrían tener costes o límites independientes.

### Interactive Feature — Dale una idea a Lenn

**Propósito:** Inspirar a seguidores y artistas principiantes con un reto de dibujo.

**Comportamiento:** Botón Generar; colección local de al menos 8 ideas ficticias preparadas; mostrar una idea, evitar repetir consecutivamente si hay alternativas, permitir copiarla.

**Límites:** No IA, cuentas, envío de dibujos, favoritos persistentes ni comunidad interna. La lista local de ideas pertenece a la lógica de la herramienta, no a una sección de tarjetas.

**Criterios de aceptación de la herramienta:** Generar una idea válida, cambiar a otra al repetir, copiar solo por acción explícita y mostrar estado accesible; teclado y movimiento reducido.

Es la única herramienta funcional personalizada de la demostración. Filtros, visor y carruseles son componentes de interfaz, no herramientas adicionales.

### Fuera del alcance de esta demostración

Modo visual alternativo, panel de curiosidades y favoritos persistentes quedan fuera del alcance base; no añadir segunda herramienta ni gestión de comunidad.

No mostrar complementos como incluidos en el precio base. Los conceptos no implementados quedan como ideas descartadas para esta versión, no como características disponibles.

## ⭐ Funcionalidades diferenciadoras

- Ilustración expresiva, filtros/visor de obras y una experiencia participativa temática sin backend.
- Enlaces ilimitados generados a partir de datos estructurados, con estados hover/focus y jerarquía de navegación.
- Identidad original, responsive y mobile-first, con una dirección artística acorde al perfil.
- SEO técnico básico, Open Graph, favicon, recursos optimizados y movimiento reducido.
- Integraciones y contenido de las secciones enumeradas en la arquitectura; sin ampliar el alcance de ese inventario.

## 🪽 Restricciones técnicas

- HTML semántico, CSS y JavaScript; conservar el enfoque frontend ligero de la ficha original. Astro u otras dependencias solo si aportan valor.
- Contenido editable desde JSON, Markdown o archivo de datos independiente de la interfaz; sin límite comercial de enlaces ni dependencia de tarjetas escritas manualmente una a una.
- Sin autenticación propia, base de datos personalizada, panel administrativo propio, CRM, comercio electrónico nativo ni credenciales privadas en frontend.
- Hosting compatible con uso comercial, licencias y condiciones de proveedores; verificar compatibilidad antes de publicar. Sin comprometer un proveedor específico.
- CMS visual únicamente como extra independiente; sin suscripciones obligatorias al desarrollador.
- Usar recursos propios o autorizados. Los perfiles y escenarios son ficticios; no atribuirles estadísticas, trabajos, clientes, logros o ventas reales. Los enlaces ficticios deben identificarse como tales; usar destinos autorizados de demostración o mostrar claramente su indisponibilidad, sin enlazar perfiles de terceros por coincidencia de nombre.

## ✅ Criterios de aceptación y Quality Assurance

- [ ] Perfil, portada, CTA, enlaces y tarjetas respetan la identidad visual y el inventario del paquete.
- [ ] La navegación funciona en móvil, tableta y escritorio; no hay desbordamientos horizontales ni errores críticos de consola.
- [ ] Los enlaces suministrados se validan; prueba local con una colección de 70 enlaces sintéticos para comprobar que no hay límite artificial, sin publicar destinos ficticios como reales.
- [ ] HTML semántico, foco visible, teclado, contraste, textos alternativos y `prefers-reduced-motion`; prácticas alineadas con WCAG 2.2 AA, sin afirmar certificación.
- [ ] Imágenes y fuentes optimizadas; carga diferida donde corresponda; registrar Lighthouse y revisar CLS/LCP y respuesta a interacciones. Objetivos de campo del servicio: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1; no afirmar resultados de campo sin medición real.
- [ ] Título, meta description, favicon, Open Graph, imagen social e indexación coherentes; canonical, robots y sitemap cuando procedan.
- [ ] Filtros de obras, visor con Escape y retorno del foco, animación con imagen de portada, formularios independientes y eventos de la herramienta verificados.
- [ ] Comprobar formularios con datos sintéticos, analíticas y dominio cuando existan credenciales/servicios autorizados; registrar pendientes y no afirmar verificación sin pruebas.
- [ ] Entregar código fuente, archivos de datos, recursos autorizados, instrucciones de instalación y publicación, QR PNG/SVG para la URL definitiva y Client Update Kit (campos editables, guía, ejemplo, vídeo explicativo reutilizable/adaptado y copia estable).
- [ ] Registrar Handoff Checklist, URL definitiva, accesos acordados y soporte correctivo; no confundir soporte con actualización de contenido.

## Documentos relacionados

- [Definición del proyecto y condiciones comerciales](01-project-brief.md)
- [Diseño y contenido](02-design-and-content.md)
