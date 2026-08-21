# Mis Finanzas

Aplicación web instalable en iPhone para registrar ingresos y gastos. Incluye una API preparada para un Atajo de iOS.

## Ejecutar localmente

Requiere Node.js 18 o posterior.

```powershell
$env:API_TOKEN='crea-un-secreto-largo-y-unico'
npm start
```

Abre `http://localhost:3000` y pega el mismo token en **Conexión privada**. El token queda guardado únicamente en el almacenamiento local de ese navegador. Para instalarla en iPhone necesita desplegarse con HTTPS (por ejemplo, en un servidor Node) y abrirla con Safari; después pulsa Compartir → **Añadir a pantalla de inicio**.

## Atajo de iPhone: «Registrar gasto»

1. Pide tres datos: **Importe** (número), **Categoría** (lista) y **Comercio** (texto opcional).
2. Añade la acción **Obtener contenido de URL**, método `POST`, URL `https://TU-DOMINIO/api/shortcut/transactions`.
3. Encabezados: `Content-Type: application/json` y `Authorization: Bearer TU_API_TOKEN`.
4. Cuerpo JSON:

```json
{"amount":"[Importe proporcionado]","type":"expense","category":"[Categoría proporcionada]","merchant":"[Comercio proporcionado]","idempotencyKey":"[UUID]"}
```

5. Genera el UUID con la acción **Generar UUID** antes de la petición y muestra `transaction.category` e `transaction.amount` de la respuesta. No compartas ni reutilices el token; cámbialo si se filtra.

Toda la API exige el token y evita duplicados cuando se repite el mismo `idempotencyKey`; así nadie que conozca la URL puede leer tus movimientos.

## Verificación

```powershell
npm test
```

## Publicar con Render

Este proyecto incluye `render.yaml`. Render proporciona HTTPS mediante una URL `onrender.com`; la configuración usa un disco persistente, imprescindible para no perder los movimientos al reiniciar o desplegar una nueva versión.

1. Sube este proyecto a un repositorio privado de GitHub.
2. En Render, crea un **Blueprint** y selecciona ese repositorio.
3. Confirma el servicio `mis-finanzas` y, al pedirlo Render, escribe `API_TOKEN` como secreto. No lo copies al repositorio.
4. Despliega y espera a que la comprobación `https://TU-URL/health` devuelva `{"ok":true}`.
5. Abre `https://TU-URL`, pega el token en **Conexión privada** y registra un movimiento de prueba.
6. Sustituye `TU-DOMINIO` por la URL HTTPS de Render en el Atajo de iPhone.

El plan Free de Render no sirve para esta app: su sistema de archivos es efímero y borraría los movimientos. La configuración selecciona un plan con disco persistente. Para mayor fiabilidad y copias de seguridad, migra a una base de datos gestionada antes de guardar información financiera importante.

