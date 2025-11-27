# Guía de Verificación - MoviPass Frontend

## Pasos para Verificar que Todo Funcione

### 1. Verificar que no haya errores de compilación

```powershell
cd movipass-frontend
npm run build
```

Si compila sin errores, verás un mensaje de éxito y se creará la carpeta `dist/`.

### 2. Iniciar el servidor de desarrollo

```powershell
# Desde la carpeta movipass-frontend
npm start
```

O si prefieres usar el proxy:

```powershell
ng serve --proxy-config proxy.conf.json
```

El servidor se iniciará en: **http://localhost:4200**

### 3. Verificar que el backend esté corriendo

Asegúrate de que el backend esté ejecutándose en `http://localhost:3000`:

```powershell
# Desde la carpeta moviPass_Backend
npm run start:dev
```

### 4. Probar los componentes creados

#### A. Página de Login
- Abre: `http://localhost:4200/login`
- Debe mostrar el formulario de login

#### B. Dashboard y Gestión de Buses
1. Inicia sesión (necesitarás credenciales válidas del backend)
2. Navega a: `http://localhost:4200/dashboard/buses`
3. Debes ver:
   - ✅ Formulario elegante para crear buses
   - ✅ Campos: número de unidad, placa, chasis, fabricante, modelo, año, capacidad, estructura
   - ✅ Subida de imagen con preview
   - ✅ Tabla con lista de buses

#### C. Gestión de Cooperativas
- Navega a: `http://localhost:4200/dashboard/cooperatives`
- Debe mostrar la tabla de cooperativas

#### D. Gestión de Frecuencias
- Navega a: `http://localhost:4200/dashboard/frequencies`
- Debe mostrar el formulario y tabla de frecuencias

#### E. Hoja de Ruta
- Navega a: `http://localhost:4200/dashboard/route-sheet`
- Debe mostrar el generador de hoja de ruta

### 5. Verificar en la Consola del Navegador

1. Abre las **Herramientas de Desarrollador** (F12)
2. Ve a la pestaña **Console**
3. No debe haber errores en rojo
4. Si hay errores, revisa:
   - Que el backend esté corriendo
   - Que las rutas de la API sean correctas
   - Que los módulos de Angular Material estén importados

### 6. Verificar Componentes de Pago

Los componentes de pago están creados pero necesitan ser integrados en las rutas. Para probarlos:

1. Agrega la ruta en `app.routes.ts`:
```typescript
{
  path: 'payment',
  loadComponent: () => import('./pages/payments/payment-method.component').then(m => m.PaymentMethodComponent)
}
```

2. Navega a: `http://localhost:4200/payment`
3. Debe mostrar:
   - ✅ Selección de método de pago (PayPal / Transferencia)
   - ✅ Formulario de transferencia bancaria
   - ✅ Subida de comprobante

### 7. Verificar Componente de Asientos

El componente de asientos está en `shared/seat-layout`. Para probarlo, necesitas integrarlo en una página de venta de boletos.

### 8. Comandos Útiles

```powershell
# Ver errores de TypeScript
npm run build

# Ver errores de linting
npx ng lint

# Limpiar y reinstalar dependencias (si hay problemas)
rm -rf node_modules
npm install

# Verificar que todas las dependencias estén instaladas
npm list --depth=0
```

### 9. Checklist de Verificación

- [ ] El proyecto compila sin errores (`npm run build`)
- [ ] El servidor de desarrollo inicia correctamente (`npm start`)
- [ ] Puedes acceder a `http://localhost:4200`
- [ ] La página de login se muestra correctamente
- [ ] Puedes navegar al dashboard después de login
- [ ] La página de buses se carga y muestra el formulario
- [ ] La tabla de buses se muestra correctamente
- [ ] Los estilos CSS se aplican correctamente
- [ ] No hay errores en la consola del navegador
- [ ] Las llamadas a la API funcionan (si el backend está corriendo)

### 10. Solución de Problemas Comunes

#### Error: "Cannot find module"
```powershell
npm install
```

#### Error: "Port 4200 already in use"
```powershell
ng serve --port 4201
```

#### Error: "Proxy error"
- Verifica que el backend esté corriendo en el puerto 3000
- Revisa `proxy.conf.json`

#### Error: "Material modules not found"
```powershell
npm install @angular/material @angular/cdk
```

### 11. Próximos Pasos

Una vez verificado que todo funciona:

1. Integrar el componente de pagos en el flujo de venta de boletos
2. Crear el componente de venta de boletos completo
3. Agregar validaciones adicionales
4. Implementar la gestión de frecuencias con paradas intermedias
5. Mejorar la hoja de ruta con generación automática

---

**Nota**: Si encuentras algún error, revisa:
- La consola del navegador (F12)
- La terminal donde corre el servidor
- Los logs del backend

