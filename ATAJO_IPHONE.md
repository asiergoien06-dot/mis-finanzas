# Atajo «Registrar gasto»

Un iPhone solo importa Atajos firmados por Apple. Por ello este proyecto no puede crear un archivo `.shortcut` instalable desde Windows: debes realizar una única creación en la app **Atajos** del iPhone o en un Mac con Atajos y sesión Apple. Esta es la configuración exacta.

## Requisito

La app debe estar disponible con HTTPS en una URL pública, por ejemplo `https://finanzas.tudominio.com`. No uses `localhost` ni una URL `file://`.

## Acciones, en orden

1. **Elegir de menú**: título `Categoría`; elementos: Alimentación, Transporte, Ocio, Hogar, Salud, Suscripciones y Otros. Asigna el resultado a la variable `Categoría`.
2. **Pedir entrada**: pregunta `¿Cuánto has gastado?`, tipo Número. Asigna el resultado a `Importe`.
3. **Pedir entrada**: pregunta `Comercio o detalle (opcional)`, tipo Texto. Asigna el resultado a `Comercio`.
4. **Generar UUID**. Asigna el resultado a `Identificador`.
5. **Diccionario** con: `amount` = Importe, `type` = `expense`, `category` = Categoría, `merchant` = Comercio, `idempotencyKey` = Identificador.
6. **Obtener contenido de URL**: URL `https://TU-DOMINIO/api/shortcut/transactions`; método `POST`; solicitar cuerpo `JSON` y usar el Diccionario. Encabezados: `Content-Type: application/json` y `Authorization: Bearer TU_TOKEN`.
7. **Mostrar notificación**: `Gasto registrado correctamente`.

No compartas el atajo si contiene el token. Después de crearlo, usa el botón Compartir de Atajos para obtener un enlace iCloud firmado por Apple.

