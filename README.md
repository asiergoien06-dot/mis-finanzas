# Mis Finanzas

Aplicación web instalable en iPhone para registrar ingresos y gastos. Incluye una API preparada para un Atajo de iOS.

## Ejecutar localmente

Requiere Node.js 18 o posterior.

```powershell
$env:API_TOKEN='crea-un-secreto-largo-y-unico'
npm start
```

Abre `http://localhost:3000` e inicia sesión con Google. Para instalarla en iPhone necesita desplegarse con HTTPS (por ejemplo, en un servidor Node) y abrirla con Safari; después pulsa Compartir → **Añadir a pantalla de inicio**.

Firebase Authentication conserva el registro de usuarios y el servidor guarda los movimientos en el disco persistente de Render, asociados al UID de cada usuario. No se necesita una segunda base de datos para que Google recuerde tu perfil; sí son obligatorias las credenciales de Firebase Admin para que el servidor pueda verificar los tokens y acceder a los movimientos.

## Atajo de iPhone: «Registrar gasto»

1. Pide tres datos: **Importe** (número), **Categoría** (lista) y **Comercio** (texto opcional).
2. Añade la acción **Obtener contenido de URL**, método `POST`, URL `https://TU-DOMINIO/api/shortcut/transactions`.
3. Encabezados: `Content-Type: application/json` y `Authorization: Bearer TU_API_TOKEN`.
4. Cuerpo JSON:

```json
{"amount":"[Importe proporcionado]","type":"expense","category":"[Categoría proporcionada]","merchant":"[Comercio proporcionado]","idempotencyKey":"[UUID]"}
```

5. Genera el UUID con la acción **Generar UUID** antes de la petición y muestra `transaction.category` e `transaction.amount` de la respuesta. No compartas ni reutilices el token; cámbialo si se filtra.

El endpoint del Atajo exige el token y evita duplicados cuando se repite el mismo `idempotencyKey`. La web usa el token de sesión de Google y separa los movimientos por usuario.

## Verificación

```powershell
npm test
```

## Publicar con Render

Este proyecto incluye `render.yaml`. Render proporciona HTTPS mediante una URL `onrender.com`; la configuración usa un disco persistente, imprescindible para no perder los movimientos al reiniciar o desplegar una nueva versión.

1. Sube este proyecto a un repositorio privado de GitHub.
2. En Render, crea un **Blueprint** y selecciona ese repositorio.
3. Confirma el servicio `mis-finanzas` y define estos secretos en Render, sin copiarlos al repositorio: `API_TOKEN`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` y `FIREBASE_PRIVATE_KEY`. Los tres valores Firebase deben pertenecer al proyecto `mis-finanzas-faa6f`; conserva los `\\n` de la clave privada.
4. En Firebase Authentication, habilita Google y añade `mis-finanzas-utf3.onrender.com` en **Dominios autorizados**. En Google Cloud Console, en el cliente OAuth usado por Firebase, añade también la URI de redirección `https://mis-finanzas-utf3.onrender.com/__/auth/handler`.
5. Despliega y espera a que la comprobación `https://TU-URL/health` devuelva `{"ok":true}`.
6. Abre `https://TU-URL`, inicia sesión con Google y registra un movimiento de prueba. Debe aparecer tu nombre y correo en la cabecera.
7. Sustituye `TU-DOMINIO` por la URL HTTPS de Render en el Atajo de iPhone.

El plan Free de Render no sirve para esta app: su sistema de archivos es efímero y borraría los movimientos. La configuración selecciona un plan con disco persistente. Para mayor fiabilidad y copias de seguridad, migra a una base de datos gestionada antes de guardar información financiera importante.
