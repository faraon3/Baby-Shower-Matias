# Baby Shower Matías

Aplicación web inicial para la invitación y administración del Baby Shower de Matías Soto Herrera.

## Archivos
- `index.html`: entrada de la aplicación.
- `styles.css`: estilos adaptables a móviles.
- `app.js`: invitaciones por código, autenticación y panel administrativo.

## Supabase
El frontend usa la URL del proyecto y una clave **publishable**. Esta clave puede utilizarse en el navegador junto con políticas RLS correctamente configuradas. Nunca agregues una clave `sb_secret` o `service_role` al repositorio.

## Publicación con GitHub Pages
1. Abre Settings → Pages.
2. En Build and deployment selecciona **Deploy from a branch**.
3. Selecciona la rama `main` y carpeta `/(root)`.
4. Pulsa Save.

## Direcciones
- Invitación: `/?codigo=CODIGO_UNICO`
- Administración: `/#admin`

## Requisitos backend
Deben estar creadas en Supabase las funciones:
- `consultar_invitacion(text)`
- `confirmar_invitacion(text)`
- `admin_resumen_evento()`

El usuario administrador debe estar registrado en `public.admin_users`.

## Pendiente antes de compartir
Probar autenticación, RLS, consulta y confirmación con un código real. La página no debe compartirse como lista pública de invitados.