# Patilla Uno: empieza aquí

Una aplicación que te dice **qué lleva tu PC, qué le pasa y qué te conviene hacer**, con palabras normales. Gratis para la duda de hoy; 14,90 € la versión completa.

**Estado a 30 de diciembre de 2026:** la aplicación, la web y los 30 vídeos están hechos y probados. La web está subida al repositorio público [patilla-uno](https://github.com/l3xssj/patilla-uno); **falta activar GitHub Pages** para que abra en https://l3xssj.github.io/patilla-uno/. **Los vídeos no están publicados y no hay nada a la venta.** Antes se llamaba «PC a Punto»; la carpeta conserva ese nombre.

| Quiero… | Abre |
|---|---|
| **Saber qué tengo que hacer yo** | [docs/MIS_TAREAS.md](docs/MIS_TAREAS.md) |
| Ver un vídeo | [marketing/short-form/videos/PCA-001/Final.mp4](marketing/short-form/videos/PCA-001/Final.mp4) |
| Ver el calendario | [marketing/short-form/calendar/2027-01-lanzamiento.md](marketing/short-form/calendar/2027-01-lanzamiento.md) |
| Usar la aplicación completa | [entrega/Patilla-Uno.zip](entrega/Patilla-Uno.zip): descarga, extrae y doble clic en el archivo `.html` |
| Hacer cuentas | [herramientas/planificador-economico.html](herramientas/planificador-economico.html): descarga y doble clic |
| Seguir con Claude Code | [NEXT_SESSION.md](NEXT_SESSION.md) |

## Documentos

**Negocio:** [plan](docs/BUSINESS_PLAN.md) · [mercado y nombre](docs/MARKET_RESEARCH.md) · [cuentas](docs/MONETIZATION.md) · [legal](docs/LEGAL_CHECKLIST.md) · [hoja de ruta](docs/ROADMAP.md)

**Producto:** [qué hace](docs/PRODUCT_SPEC.md) · [cómo está hecho](docs/TECHNICAL_ARCHITECTURE.md) · [seguridad](docs/SECURITY.md) · [privacidad](docs/PRIVACY.md) · [publicar](docs/DEPLOYMENT.md) · [guía de uso](docs/USER_GUIDE.md) · [preguntas](docs/FAQ.md)

**Promoción:** [plan](docs/MARKETING_PLAN.md) · [contenido](docs/CONTENT_STRATEGY.md) · [calendario](docs/EDITORIAL_CALENDAR.md) · [cómo se hacen los vídeos](docs/VIDEO_PIPELINE.md) · [qué medir](docs/ANALYTICS.md)

**Estado:** [tareas](TASKS.md) · [avance](PROGRESS.md) · [decisiones](DECISIONS.md) · [bloqueos](BLOCKERS.md) · [cambios](CHANGELOG.md)

## Para trabajar en el código

```bash
npm ci
```

```bash
npm run comprobar
```

Construye en `dist/` y pasa todas las pruebas. Hace falta Node 22 y, para las pruebas de navegador, Playwright con Chromium.
