# Base de integración Cloudflare — Asia Gourmet

Esta rama añade una base inicial de backend para Cloudflare Workers + D1. El frontend ya incluye el formulario de acceso conectado a las rutas iniciales de autenticación, pero todavía no se ha desplegado el Worker ni se ha configurado el dominio real de la API.

## Archivos
- `migrations/0001_initial_schema.sql`: tablas iniciales para usuarios, sesiones, auditoría, mesas, menú, pedidos, caja, pagos, inventario y RR. HH.
- `worker/src/index.js`: API inicial con bootstrap único del administrador principal, inicio/cierre de sesión y administración básica de usuarios.
- `worker/wrangler.toml.example`: configuración de ejemplo; completar con el ID real de la base D1.

## Seguridad incorporada
- Login por nombre de usuario y contraseña (sin correo como usuario).
- Hash PBKDF2-SHA256 con 310,000 iteraciones y salt aleatorio por usuario.
- Tokens aleatorios; solo se almacena su hash en D1; sesión de 12 horas.
- Limitación inicial de intentos de acceso por combinación de IP y nombre de usuario: después de 8 intentos dentro de una ventana de 15 minutos, responde con HTTP 429. La clave persistida es un hash, no la IP en texto claro.
- CORS permite explícitamente `PATCH`, necesario para los cambios de estado de las mesas.
- Bootstrap solo cuando la tabla de usuarios está vacía y exige un secreto de entorno.
- El administrador principal se crea como único registro protegido por índice único; la API no ofrece ruta para eliminarlo ni degradarlo.
- La API no registra contraseñas ni tokens en auditoría.

## Lo que falta antes de producción
1. Crear/verificar la base D1 y aplicar la migración después de confirmar que está vacía o que no contiene tablas incompatibles.
2. Configurar `DB`, `ALLOWED_ORIGIN` y `BOOTSTRAP_SECRET` como variables/secretos del Worker. Nunca poner secretos en GitHub ni en el navegador.
3. Ampliar la protección contra abuso con controles globales/por IP, alertas y pruebas de concurrencia; la limitación inicial por usuario+IP ya está en esta rama.
4. Implementar flujo de recuperación del administrador principal con código de un solo uso, expiración, límites de intentos y verificación del correo de recuperación. El correo de recuperación no es login y no se expone a empleados. Este flujo NO está implementado todavía.
5. Completar permisos granulares por módulo y acciones, cambios/reset de contraseñas de empleados, y protección de último administrador.
6. Integrar frontend con login, sesiones, menú y mesas; probar todos los roles y procesos en un entorno de staging.
7. Implementar el menú público multidioma y generar un QR real con URL pública definitiva.
8. Revisar requisitos DGII/e-CF y proveedor autorizado antes de activar facturación electrónica.

## Configuración sugerida
Crear D1 y enlazarla al Worker con binding `DB`. Copiar el archivo de ejemplo y reemplazar el ID únicamente en el panel/configuración de Cloudflare, no con credenciales personales. Aplicar migración con Wrangler desde un entorno controlado.

## Rutas iniciales del Worker\n- `GET /health`: comprobación básica.\n- `POST /auth/bootstrap`: alta inicial única del administrador principal.\n- `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`: autenticación.\n- `POST /auth/change-password`: cambio de contraseña del usuario autenticado; cierra sus sesiones anteriores.\n- `POST /admin/users/:id/password`: restablecimiento de contraseña de empleados por el administrador principal; invalida sesiones anteriores y no permite restablecer la cuenta principal desde esta ruta.\n- `GET /public/menu`: consulta pública del menú activo.\n- `GET /tables`: listado de mesas para usuarios autenticados.\n- `PATCH /tables/:id`: cambios de estado sujetos al rol (HOST, Camarero, Limpieza, Gerencia/Administrador).\n- `POST /admin/tables`: crear mesas; solo administrador principal.\n- `GET/POST /admin/users`: consultar y crear usuarios; solo administrador principal.\n\nLa validación automática añadida en `.github/workflows/validate.yml` comprueba la sintaxis del Worker y construye el frontend en cada PR/push configurado. El Worker devuelve errores genéricos en fallos internos para no filtrar detalles de base de datos. Configurar `ALLOWED_ORIGIN` con el dominio de producción y el dominio de staging separados por coma.


## Conexión del frontend
- En Vercel configurar `VITE_API_BASE_URL` con la URL real del Worker, tanto en Preview como en Production según corresponda.
- En el Worker, configurar `ALLOWED_ORIGIN` con el dominio exacto del frontend; no conservar el dominio de ejemplo si no coincide con el dominio publicado.
- El navegador utiliza el token de sesión en `sessionStorage` y lo envía mediante el encabezado Authorization. No guardar contraseñas ni secretos en variables `VITE_*`.
- El acceso solo estará disponible después de desplegar el Worker, enlazar D1 y crear el administrador principal mediante bootstrap controlado.
