# ST OK 2026 · Multistream Command Center

Centro de control para ver hasta **6 transmisiones de YouTube** a la vez en ventanas flotantes, con barra de titulares en vivo.
Réplica de la app original hecha en Base44, convertida en un sitio estático que se publica gratis en GitHub Pages.

## Funciones

- Agregar streams pegando una URL de YouTube (`watch?v=`, `youtu.be/`, `/live/`, `/embed/`), máximo 6.
- Ventanas que se pueden mover, redimensionar, poner en pantalla completa y traer al frente.
- **SYNC TO LIVE** por ventana y **SYNC ALL** para saltar todas al vivo.
- Volumen y mute por ventana (arrancan muteadas para que el autoplay funcione).
- **LINKS**: accesos rápidos a TN, C5N, LN, P12, C26, CRO, LNOK, INFO y RCV (editables, se guardan en el navegador).
- **Sesiones**: guardan qué streams estaban abiertos y la posición/tamaño de cada ventana.
  Se guardan en el navegador y se pueden **exportar/importar como JSON** para pasarlas a otra PC.
- Reloj en hora argentina (GMT-3).
- Barra **ÚLTIMO MOMENTO** con titulares de Infobae, Clarín, La Nación, Página 12, LPO y Google Trends AR; velocidad 1x–3x.

## Diferencias con la versión de Base44

| Base44 | Esta versión |
| --- | --- |
| Login obligatorio | Sin login (sitio público) |
| Sesiones en la base de datos de Base44 | Sesiones en `localStorage` + exportar/importar JSON |
| Función de servidor `newsTicker` | `scripts/fetch-news.mjs` genera `news.json` en cada deploy (GitHub Actions, cada 15 min) |

## Desarrollo local

```bash
npm install
npm run news   # descarga titulares a public/news.json
npm run dev    # http://localhost:5173
```

`npm run build` genera el sitio en `dist/`.

## Publicación

El workflow `.github/workflows/deploy.yml` compila y publica en GitHub Pages en cada push a `main`,
y vuelve a correr cada 15 minutos para refrescar los titulares.
En el repo: **Settings → Pages → Source: GitHub Actions**.

Para cambiar los medios del ticker, editá la lista `FEEDS` en `scripts/fetch-news.mjs`.
