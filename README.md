# Asia Gourmet — prototipo de inspección

Prototipo frontend en React + Vite para revisar los perfiles y flujos iniciales de Asia Gourmet.

## Ejecutar
1. Instalar Node.js.
2. En esta carpeta ejecutar `npm install`.
3. Ejecutar `npm run dev`.

## Usuarios de demostración
El selector de perfiles permite recorrer los paneles: admin01, gerente01, rrhh01, host01, camarero01, cocina01, caja01, almacen01, contabilidad01, limpieza01 y delivery01.

**Importante:** no hay contraseñas reales ni autenticación en este prototipo. El selector de perfiles simula el cambio de usuario para inspección. Los cambios de mesas viven solo en la sesión del navegador. El QR es un marcador visual, no un código QR funcional. Antes de producción hay que implementar autenticación segura, persistencia en Cloudflare D1 mediante API/backend, permisos del lado del servidor, menú público y QR real, caja, inventario y la integración DGII/e-CF.
