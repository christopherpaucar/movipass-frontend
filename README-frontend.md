# movipass-frontend

Este directorio contiene la aplicación Angular (standalone components, Angular 21) para la parte web del proyecto MoviPass.

Pasos rápidos para arrancar en desarrollo (usa proxy para el backend):

1. Instalar dependencias:

```powershell
cd movipass-frontend
npm install
```

2. Ejecutar con proxy (hace forward de `/api` a `http://localhost:3000`):

```powershell
ng serve --proxy-config proxy.conf.json
```

3. Ajustar `src/environments/environment.ts` para apuntar a la URL de tu backend si no es `localhost:3000`.

Arquitectura inicial:
- `src/app/core`: servicios y guards para autenticar e integrar con backend.
- `src/app/pages`: componentes de UI (login, dashboard, módulos admin).
- `proxy.conf.json`: configuración de proxy para desarrollo.

Siguientes pasos recomendados:
- Crear módulos y pantallas para cooperativas, buses, frecuencias, hoja de ruta y venta de pasajes.
- Integrar PayPal y subida de comprobantes.
- Crear tests e integrar CI.
