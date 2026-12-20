# Asia Gourmet — plataforma de gestión

Frontend React + Vite y backend inicial Cloudflare Workers + D1.

## Acceso administrativo
El formulario de acceso se comunica con el Worker mediante `VITE_API_BASE_URL`. Las credenciales se validan en el servidor; ya no existe selector de perfiles de demostración ni botón que permita entrar sin autenticación. El token de sesión se conserva en `sessionStorage` del navegador y se invalida al cerrar sesión o cuando vence.

## Configuración local
1. Instalar Node.js.
2. Ejecutar `npm install`.
3. Copiar `.env.example` a `.env.local` y reemplazar el valor por la URL real del Worker.
4. Ejecutar `npm run dev`.

## Configuración de publicación
Definir `VITE_API_BASE_URL` en el entorno de Vercel para Preview y Production, con la URL real del Worker. En Cloudflare Workers, configurar `ALLOWED_ORIGIN` con los dominios reales del frontend (producción y staging separados por coma). No publicar ni introducir contraseñas, tokens o secretos en variables `VITE_*`.

## Estado funcional
- Acceso administrativo, validación de credenciales, restauración de sesión, consulta de identidad y cierre de sesión: conectados al contrato inicial del Worker.
- Menús por rol: utilizan el rol devuelto por el servidor; la opción de gestión de usuarios solo se muestra al administrador principal.
- Mesas, pedidos, menú QR, caja, inventario y recursos humanos: continúan como pantallas de inspección/demostración y no deben utilizarse como registros reales.
- La gestión visual de usuarios, el flujo de recuperación del administrador, la integración completa de módulos y el despliegue del Worker siguen pendientes.

## Seguridad y despliegue
Esta rama no aplica migraciones D1 ni despliega el Worker. Antes de probar el login real, completar la configuración de Worker/D1 en un entorno de staging, configurar `BOOTSTRAP_SECRET` como secreto del Worker y crear al administrador principal por el endpoint de bootstrap de forma controlada. No fusionar a producción hasta superar las pruebas de staging.
