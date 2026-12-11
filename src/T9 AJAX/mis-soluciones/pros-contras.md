# Tarea 1 Tema 9 – Pros y contras de cada versión

Servicio web usado: `https://jsonplaceholder.typicode.com` (5000 fotos, 100 álbumes de 50 fotos → 17 páginas de 3).

## Versión 1 – Una sola llamada y trabajo en memoria (`version1-memoria.html`)

Al arrancar se descarga `/photos` entero (5000 registros) y después el SELECT, el filtrado por álbum y la paginación se hacen con `filter` y `slice` sobre el array.

**Pros**
- Una vez cargado, cambiar de álbum o de página es instantáneo: no hay esperas de red.
- Sigue funcionando aunque se caiga la conexión después de la carga inicial.
- Solo se hace una petición, así que el servidor recibe menos carga y hay menos casos de error que controlar.
- El código es más sencillo: no hay que lidiar con respuestas que llegan desordenadas.

**Contras**
- La primera carga es lenta y pesada (~1 MB de JSON), aunque el usuario solo quiera ver un álbum.
- Gasta memoria del navegador con datos que quizá nunca se muestren.
- Los datos pueden quedarse desactualizados: si cambian en el servidor, no se ve hasta recargar la página.
- No escala: con cientos de miles de registros esta versión sería inviable.

## Versión 2 – Una llamada por cada información necesaria (`version2-servidor.html`)

Al arrancar solo se pide `/albums` (100 registros pequeños) para el SELECT. Cada vez que se elige un álbum o se cambia de página se pide al servidor exactamente esa página:
`/photos?albumId=N&_page=P&_limit=3`. El total de páginas se calcula con la cabecera `X-Total-Count`.

**Pros**
- La carga inicial es muy rápida y ligera.
- Solo se descarga lo que se va a mostrar, así que gasta poca memoria y pocos datos (importante en móviles).
- Los datos siempre están actualizados, porque se piden en el momento.
- Escala bien aunque el servidor tenga muchísimos registros.

**Contras**
- Cada clic en "Siguiente"/"Anterior" o cada cambio de álbum tiene una pequeña espera de red.
- Muchas más peticiones al servidor (más carga para él).
- Necesita conexión todo el rato; si falla la red a mitad de uso, no se puede seguir navegando.
- El código es algo más complejo: hay que mostrar "cargando", desactivar botones mientras llega la respuesta y descartar respuestas viejas si el usuario pulsa muy rápido.
- Depende de que el servidor permita paginar (`_page`, `_limit`) y filtrar (`albumId`).

## Conclusión

La versión 1 es mejor cuando hay pocos datos y se van a consultar mucho (navegación muy fluida). La versión 2 es la opción correcta en una aplicación real con muchos datos o que cambian con frecuencia. Una solución intermedia sería la versión 2 con caché: guardar en memoria las páginas ya pedidas para no volver a pedirlas.
