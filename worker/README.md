# Asia Gourmet API — despliegue independiente

Este Worker debe desplegarse como servicio API separado del Worker de archivos estáticos que publica el frontend.

## Configuración preparada
- Worker: `asia-gourmet-api`
- Entrada: `src/index.js`
- Binding D1: `DB`
- Base D1: `asia-gourmet-db`
- ID D1: `fe67cd14-68de-4a9e-b1fe-56099df1b66f`
- Origen permitido: `https://asia-gourmet-pruebas.vercel.app`

## Migración
La migración `../migrations/0001_initial_schema.sql` usa `CREATE TABLE IF NOT EXISTS`. La inspección previa confirmó que `attendance` ya existe con la misma definición y tiene cero registros. La migración crea las tablas restantes sin borrar la tabla existente.

Aplicar desde el directorio `worker` con Wrangler, una vez que el Worker tenga acceso a D1:

```sh
npx wrangler d1 migrations apply asia-gourmet-db --remote
```

## Despliegue
Desde este directorio:

```sh
npx wrangler deploy
```

Configurar el secreto `BOOTSTRAP_SECRET` mediante el panel de Cloudflare o `npx wrangler secret put BOOTSTRAP_SECRET`. No guardarlo en Git ni en variables `VITE_*`.

Después del despliegue:
1. Verificar `GET https://asia-gourmet-api.<subdominio>.workers.dev/health`.
2. Crear el administrador principal mediante `POST /auth/bootstrap` con el secreto, nombre de usuario, nombre visible y contraseña segura.
3. Configurar `VITE_API_BASE_URL` en Vercel con la URL real del API.
4. Probar login, cierre de sesión, sesiones y permisos antes de habilitar los demás módulos.

La recuperación del administrador y la integración persistente de pedidos, caja, inventario y RR. HH. todavía requieren desarrollo adicional.
