# dcid-m3-orders

## Integración continua

El [workflow CI](.github/workflows/ci.yml) se ejecuta en cada `push`, en los
eventos habituales de pull request y manualmente con `workflow_dispatch`. En
Node.js 22 instala dependencias con `npm ci` y ejecuta tres jobs independientes:

1. **Pruebas**: comprueba la sintaxis y ejecuta las pruebas; guarda el reporte
   JUnit `reporte-pruebas` incluso si fallan, si el archivo fue generado. Los
   artefactos se conservan hasta 7 días, sujeto a las políticas del repositorio.
2. **Código**: ESLint con `eslint-plugin-security` analiza `src` y falla por
   cualquier advertencia o error. Detecta patrones sospechosos, que deben
   revisarse y pueden ser falsos positivos; no es un escáner de secretos.
3. **Contenedor**: Hadolint analiza el Dockerfile y falla ante cualquier nivel
   de hallazgo. Después se construye y arranca la imagen, y Grype busca sus
   vulnerabilidades. Grype muestra los hallazgos en los logs, pero no falla por
   vulnerabilidades de ninguna severidad (`fail-build: false`). Esto no corrige
   ni elimina los riesgos; un error al ejecutar el escaneo todavía puede hacer
   fallar el job.

Un fallo detiene los pasos siguientes de su job y hace fallar el workflow; los
otros jobs pueden continuar para mostrar sus resultados. La prueba actual solo
verifica que el modelo exporta algo. El arranque del contenedor comprueba
`/health` sin base de datos: no verifica PostgreSQL, endpoints de negocio ni
integración entre servicios. El pipeline no publica imágenes ni despliega y
no necesita secretos ni `.env`.

Para activarlo, hacé commit y push en este repositorio. En **Actions > CI**
elegí una ejecución y un job para consultar los logs; el reporte se descarga
bajo **Artifacts**. Para **Run workflow**, el archivo debe estar antes en la
rama predeterminada. El uso depende de los límites y políticas de GitHub.

Con Node.js 22, desde esta carpeta podés ejecutar `npm ci`, `npm test` y
`npx --no-install eslint src --max-warnings=0`. `npm ci` reemplaza
`node_modules`.

## Docker

Con Docker disponible, desde esta carpeta:

```powershell
docker build -t entradasya-orders .
docker run --rm -p 3003:3003 --env-file .env entradasya-orders
```

Configurá `.env` según [`.env.example`](.env.example) sin subir credenciales
reales. `PORT` debe coincidir con el puerto interno. Configurá una red y
URLs accesibles para las dependencias externas: `localhost` dentro del
contenedor es el contenedor mismo, no la computadora anfitriona.
La imagen incluye `schema.sql`; ejecutá la inicialización de la base como
un paso separado con la misma red y variables: `docker run --rm --env-file .env entradasya-orders npm run db:init`.
