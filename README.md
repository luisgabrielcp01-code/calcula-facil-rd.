# Calcula Fácil RD

## Publicar
1. Extrae el ZIP y sube el contenido de esta carpeta a un repositorio de GitHub.
2. En Vercel, importa el repositorio como proyecto (Framework Preset: Other).
3. En Settings > Environment Variables, crea OPENAI_API_KEY con tu clave privada.
4. Despliega de nuevo y abre la URL asignada.

La calculadora y las conversiones funcionan sin clave. La resolución con IA requiere API activa y conexión. La instalación PWA es básica; para mejor compatibilidad con iconos de iPhone y Android agrega iconos PNG al manifiesto en una versión posterior.

**Seguridad:** no incluyas la clave API en el repositorio. Antes de abrir la app al público, implementa autenticación, limitación de solicitudes y control de gasto para evitar uso no autorizado de la API.
