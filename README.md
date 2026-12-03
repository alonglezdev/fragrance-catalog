# fragrance-catalog

Backend de un catálogo de perfumes de solo consulta. Importa los productos del proveedor (Magna Perfumes) leyendo su sitio, calcula el precio de venta con reglas de ganancia configurables y lo publica en una API para un frontend Angular. Los clientes compran por WhatsApp: cada producto trae un enlace con el mensaje ya escrito.

- Especificación funcional: [`docs/spec.md`](docs/spec.md)
- Plan por fases: [`docs/backend-plan.md`](docs/backend-plan.md)
- Reglas de código: [`CLAUDE.md`](CLAUDE.md)

## Qué hay adentro

| Proyecto | Contenido |
| --- | --- |
| `FragranceCatalog.Domain` | Entidades, reglas de negocio y `PriceCalculator`. Sin dependencias. |
| `FragranceCatalog.Application` | Casos de uso por feature (`Catalog`, `Pricing`, `Products`, `Alerts`, `Settings`, `Sync`) y sus puertos. |
| `FragranceCatalog.Infrastructure` | EF Core + PostgreSQL, lector de Magna (HttpClient + AngleSharp) y jobs de Hangfire. |
| `FragranceCatalog.Api` | Minimal APIs, login de administradores con cookie, OpenAPI y composición. |

Stack: .NET 10, PostgreSQL 17, EF Core 10, Hangfire, ASP.NET Core Identity, xUnit v3 + Testcontainers.

## Requisitos

- [.NET SDK 10](https://dotnet.microsoft.com/download) (la versión exacta está en `global.json`).
- [Docker](https://www.docker.com/) para PostgreSQL local y para las pruebas de integración.

## Correrlo en local

Todos los comandos se corren desde la raíz del repositorio.

### 1. Levantar PostgreSQL

```bash
docker compose up -d
```

Crea la base `fragrance_catalog` con usuario y contraseña `fragrance` en el puerto 5432, que es lo que espera `src/FragranceCatalog.Api/appsettings.Development.json`. Se pueden cambiar con las variables `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` y `POSTGRES_PORT`; si cambias alguna, ajusta también la cadena de conexión.

### 2. Aplicar las migraciones

La API no migra la base al arrancar: las migraciones se aplican a mano.

```bash
dotnet tool restore
dotnet ef database update -p src/FragranceCatalog.Infrastructure -s src/FragranceCatalog.Api -- --environment Development
```

Crea las tablas del catálogo y de las cuentas de administrador, más los valores iniciales: el proveedor Magna, los rangos de precio y los settings por defecto. Hangfire crea su propio esquema (`hangfire`) la primera vez que arranca la API.

### 3. Configurar las cuentas de administrador

No hay registro público: las cuentas se crean al arrancar a partir de la configuración, y nunca se guardan en el repositorio. En local, con user secrets:

```bash
dotnet user-secrets set "Admin:Accounts:0:Email" "admin1@example.com" --project src/FragranceCatalog.Api
dotnet user-secrets set "Admin:Accounts:0:Password" "<contraseña segura>" --project src/FragranceCatalog.Api
dotnet user-secrets set "Admin:Accounts:1:Email" "admin2@example.com" --project src/FragranceCatalog.Api
dotnet user-secrets set "Admin:Accounts:1:Password" "<contraseña segura>" --project src/FragranceCatalog.Api
```

- La contraseña debe cumplir la política de Identity: al menos 6 caracteres, con mayúscula, minúscula, número y un símbolo. Si no la cumple, la API no arranca y dice por qué.
- Solo se crean las cuentas que no existen. Cambiar la contraseña en los secrets no cambia la de una cuenta ya creada.
- En otros entornos usa variables de entorno: `Admin__Accounts__0__Email`, `Admin__Accounts__0__Password`, etc.

### 4. Arrancar la API

```bash
dotnet run --project src/FragranceCatalog.Api --launch-profile FragranceCatalog.Api
```

Queda en `https://localhost:59145`. Usa HTTPS: la cookie de sesión del admin es `Secure` y no viaja por HTTP. Si el navegador no confía en el certificado de desarrollo, corre `dotnet dev-certs https --trust`.

| Ruta | Qué es | Acceso |
| --- | --- | --- |
| `/scalar/v1` | Referencia interactiva de la API (solo en Development) | Público |
| `/openapi/v1.json` | Documento OpenAPI (solo en Development) | Público |
| `/health` | Estado de la API y de PostgreSQL | Público |
| `/api/catalog/...` | Catálogo público | Público |
| `/api/auth/login`, `/api/auth/logout` | Sesión del admin | Público / sesión |
| `/api/auth/me` | Cuenta de la sesión actual: `200` con `{ "email" }`, o `401` sin sesión | Sesión de admin |
| `/api/admin/...` | Precios, productos, marcas, settings y sync | Sesión de admin |
| `/hangfire` | Dashboard de jobs | Sesión de admin |

Los errores responden ProblemDetails con una lista `errors` de `{ code, value, position }`. El OpenAPI describe esas respuestas en cada endpoint (`ApiProblemDetails`) y publica todos los códigos como el enum `ApiErrorCode`, para que el frontend los genere con `openapi-typescript`. Los códigos se descubren por convención (`ApiErrorCodes`, en `FragranceCatalog.Api/Common`): los nombres de todo enum público del dominio que termine en `ErrorCode`, y las constantes `string` públicas de toda clase de Application o Api que termine en `Errors`. Un código nuevo solo tiene que seguir esa convención para aparecer en el enum.

El JSON de la API usa `JsonNumberHandling.Strict`: los números viajan y se aceptan solo como números (`1390`, no `"1390"`), y el OpenAPI los describe solo como `integer` o `number`.

> En Development el sync diario no se programa: `appsettings.Development.json` trae `Sync:ScheduleDailyJob` en `false`, así que una API corriendo en tu máquina no lee el sitio de Magna por su cuenta. El sync manual funciona igual. En los demás entornos el flag está en `true`, y el job corre a la hora de `SyncSettings` (por defecto 4:00, hora de Ciudad de México) mientras la administradora no lo apague desde el panel.

## Disparar un sync

El sync lee el sitemap de Magna y cada página de producto, con una pausa entre peticiones, así que tarda varios minutos. Solo puede correr uno a la vez.

**Desde la API** (con `curl`; la cookie se guarda en `cookies.txt`):

```bash
curl -k -c cookies.txt -H "Content-Type: application/json" \
  -d '{"email":"admin1@example.com","password":"<contraseña>"}' \
  https://localhost:59145/api/auth/login

curl -k -b cookies.txt -X POST https://localhost:59145/api/admin/sync
```

- `202 Accepted`: el sync quedó encolado.
- `409 Conflict` (`SyncAlreadyRunning`): ya hay uno en curso o esperando en la cola.

Para seguirlo:

```bash
curl -k -b cookies.txt https://localhost:59145/api/admin/sync/current
curl -k -b cookies.txt https://localhost:59145/api/admin/sync/runs
curl -k -b cookies.txt https://localhost:59145/api/admin/sync/runs/<id>
```

`/current` responde con el estado del sync en curso: `Queued`, o `Running` con etapa, porcentaje y tiempo estimado restante. Si no hay nada en curso, responde `204`. El progreso se guarda cada 5 segundos.

**Desde el dashboard:** entra a `https://localhost:59145/hangfire` con la sesión del admin, ve a *Recurring jobs* y usa *Trigger now* en `daily-supplier-sync`. Esto solo aplica donde el job diario está programado; en Development usa la API.

Los logs de la consola muestran el inicio, los conteos, el resultado y cada página que falló, siempre con el id del run.

## Pruebas

```bash
dotnet test
```

Docker debe estar corriendo: las pruebas de Infrastructure y de la API levantan PostgreSQL con Testcontainers. Ninguna prueba habla con el sitio real de Magna; el parser se prueba con páginas guardadas en `tests/FragranceCatalog.Infrastructure.Tests/Fixtures/`.

## Configuración

| Clave | Para qué |
| --- | --- |
| `ConnectionStrings:FragranceCatalog` | Base de PostgreSQL (catálogo, cuentas y Hangfire). |
| `Admin:Accounts:N:Email` / `Password` | Cuentas de administrador que se crean al arrancar. |
| `Cors:AllowedOrigins` | Orígenes exactos del frontend Angular que pueden llamar con la cookie. |
| `Sync:ScheduleDailyJob` | `false` impide registrar el sync diario en este entorno, sin importar lo que diga el panel. El sync manual sigue funcionando. `true` por defecto; `false` en Development. |
| `ReverseProxy:KnownProxies` / `KnownNetworks` | Proxies cuyos encabezados `X-Forwarded-*` se aceptan (ver abajo). |
| `Suppliers:Magna:*` | URL del sitemap, User-Agent y selectores del sitio. Solo los cambia un desarrollador: un valor mal puesto rompe el sync. |

Los valores de negocio (márgenes, redondeo, horario del sync, pausas, timeouts, datos de la tienda) no están en `appsettings`: viven en la base y se editan desde el panel con `/api/admin/settings/...`.

## Publicar

- **Una sola instancia.** El servidor de Hangfire vive dentro de la API, y al arrancar se cierran como interrumpidos los syncs que quedaron en `Running`. Con dos instancias, una cerraría el sync de la otra.
- **Mismo sitio que el frontend.** La cookie es `SameSite=Lax`: el frontend y la API deben estar en el mismo dominio o en subdominios del mismo dominio. No cambies `SameSite` a `None`.
- **HTTPS.** La cookie del admin es `Secure`.
- **Proxy inverso.** El login acepta 10 intentos por minuto por IP. Detrás de un proxy, todas las peticiones llegan con la IP del proxy, y los clientes compartirían ese límite. Configura la IP del proxy en `ReverseProxy:KnownProxies`, o su red en `ReverseProxy:KnownNetworks`, para que se use la IP real del cliente. Si las listas están vacías, los encabezados `X-Forwarded-*` se ignoran, porque cualquier cliente podría enviarlos.
- **Globalización (ICU).** El precio del mensaje de WhatsApp se formatea con la cultura `es-MX` (`$1,390`), que necesita los datos ICU del sistema. `InvariantGlobalization` está en `false` a propósito; no lo actives. En contenedores, usa una imagen con ICU, como `mcr.microsoft.com/dotnet/aspnet:10.0` (Debian). Si usas Alpine, instala `icu-libs` y define `DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=false`.
- **Migraciones.** Aplícalas antes de arrancar la nueva versión (`dotnet ef database update` o un script generado con `dotnet ef migrations script --idempotent`).
- **Health check.** `GET /health` responde `200 Healthy` o `503 Unhealthy` según si la API llega a PostgreSQL.
