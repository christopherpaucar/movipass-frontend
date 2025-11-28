# MoviPass - Sistema de Gestión y Venta de Pasajes Interprovinciales

Sistema web para la gestión y venta de pasajes de transporte interprovincial en Ecuador. Desarrollado con Angular 21, Material Design y arquitectura moderna.

## 📋 Descripción

MoviPass es una plataforma SaaS completa que permite a las cooperativas de transporte interprovincial gestionar su flota de buses, frecuencias, rutas y venta de boletos. El sistema incluye diferentes roles de usuario con permisos específicos y una interfaz intuitiva y moderna.

## ✨ Características Principales

### 🚌 Gestión de Buses
- **CRUD completo** de buses con información detallada
- **Editor visual de layouts** para configurar la distribución de asientos
- Soporte para buses de **un piso** (30-44 asientos) y **dos pisos** (60-80 asientos)
- Configuración de tipos de asientos (Normal, VIP, Semi-Cama)
- Gestión de características del bus (TV, WiFi, baños, etc.)
- Visualización de disponibilidad de asientos en tiempo real

### 🛣️ Gestión de Frecuencias y Rutas
- Administración de frecuencias asignadas por la ANT
- Configuración de paradas intermedias
- Generación automática y manual de hojas de ruta
- Gestión de días de parada de buses

### 🎫 Venta de Boletos
- Búsqueda y filtrado de viajes disponibles
- Selección visual de asientos con layout del bus
- Procesamiento de pagos (PayPal, transferencia bancaria)
- Generación y descarga de boletos
- Historial de compras
- Validación de comprobantes bancarios

### 👥 Roles de Usuario
- **Super Administrador**: Gestión completa del sistema, creación de administradores, personalización de colores
- **Administrador**: Gestión de buses, frecuencias y cooperativas
- **Oficinista**: Venta de boletos y validación de pagos
- **Usuario Final**: Búsqueda y compra de boletos

### 🎨 Interfaz de Usuario
- Diseño moderno y elegante con Angular Material
- Tema personalizable por administrador
- Modo oscuro (preparado)
- Diseño responsive
- Animaciones y transiciones suaves
- Layout adaptativo con sidebar colapsable

## 🛠️ Tecnologías Utilizadas

- **Angular 21** - Framework principal
- **Angular Material** - Componentes UI
- **TypeScript** - Lenguaje de programación
- **RxJS** - Programación reactiva
- **Angular SSR** - Server-Side Rendering
- **Express** - Servidor Node.js
- **LocalStorage** - Almacenamiento local (mock data)

## 📦 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** (versión 18.x o superior)
- **npm** (versión 10.x o superior) o **yarn**
- **Git** (para clonar el repositorio)

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd movipass-frontend
```

### 2. Instalar dependencias

```bash
npm install
```

O si prefieres usar yarn:

```bash
yarn install
```

### 3. Verificar la instalación

```bash
npm run start
```

El servidor de desarrollo se iniciará en `http://localhost:4200/`

## 🎯 Uso del Proyecto

### Iniciar el servidor de desarrollo

```bash
npm start
# o
ng serve
```

Navega a `http://localhost:4200/` en tu navegador.

### Credenciales de Acceso

El sistema incluye usuarios de prueba predefinidos:

#### Super Administrador
- **Usuario**: `superadmin`
- **Contraseña**: `admin123`
- **Acceso**: Gestión completa del sistema

#### Administrador
- **Usuario**: `admin`
- **Contraseña**: `admin123`
- **Acceso**: Gestión de buses, frecuencias y cooperativas

#### Oficinista
- **Usuario**: `clerk`
- **Contraseña**: `clerk123`
- **Acceso**: Venta de boletos

#### Usuario Final
- **Usuario**: `user`
- **Contraseña**: `user123`
- **Acceso**: Búsqueda y compra de boletos

### Funcionalidades por Rol

#### Super Administrador
1. Crear y gestionar administradores
2. Personalizar colores de la interfaz
3. Configuración general del sistema
4. Acceso a todas las funcionalidades

#### Administrador
1. **Gestión de Buses**
   - Crear, editar y eliminar buses
   - Configurar layout visual de asientos
   - Definir características del bus
   - Subir imágenes del bus

2. **Gestión de Cooperativas**
   - CRUD de cooperativas
   - Configurar logos y colores

3. **Gestión de Frecuencias**
   - Crear y editar frecuencias
   - Configurar paradas intermedias
   - Activar/desactivar frecuencias

4. **Hoja de Ruta**
   - Generar hojas de ruta automáticas
   - Generar hojas de ruta manuales
   - Visualizar asignación de buses

#### Oficinista
1. **Venta de Boletos**
   - Buscar viajes disponibles
   - Seleccionar asientos visualmente
   - Registrar datos de pasajeros
   - Procesar pagos
   - Generar boletos

2. **Validación de Pagos**
   - Revisar comprobantes bancarios
   - Aprobar o rechazar pagos pendientes

#### Usuario Final
1. Buscar viajes por origen y destino
2. Ver detalles del bus y asientos disponibles
3. Seleccionar asientos
4. Completar información de pasajeros
5. Realizar pago
6. Descargar boletos
7. Ver historial de compras

## 📁 Estructura del Proyecto

```
movipass-frontend/
├── src/
│   ├── app/
│   │   ├── auth/              # Módulo de autenticación
│   │   │   └── login/         # Componente de login
│   │   ├── core/              # Servicios core y guards
│   │   │   ├── auth.service.ts
│   │   │   ├── mock-data.service.ts
│   │   │   ├── payment.service.ts
│   │   │   └── ...
│   │   ├── features/          # Módulos de funcionalidades
│   │   │   └── admin/        # Funcionalidades de administración
│   │   ├── models/            # Modelos e interfaces TypeScript
│   │   ├── pages/             # Componentes de páginas
│   │   │   ├── admin/        # Páginas de administración
│   │   │   ├── dashboard/    # Dashboard principal
│   │   │   └── login/        # Página de login
│   │   └── shared/           # Componentes compartidos
│   │       ├── bus-layout-editor/    # Editor visual de layouts
│   │       ├── layout/               # Header y Sidebar
│   │       └── seat-layout/         # Visualizador de asientos
│   ├── environments/         # Configuraciones de entorno
│   └── styles.scss            # Estilos globales
├── public/                    # Archivos estáticos
├── package.json
└── README.md
```

## 🔧 Comandos Disponibles

### Desarrollo

```bash
# Iniciar servidor de desarrollo
npm start

# Iniciar con recarga automática
ng serve

# Iniciar en puerto específico
ng serve --port 4201
```

### Build

```bash
# Build para producción
npm run build

# Build con watch mode
npm run watch

# Build para SSR
npm run build
npm run serve:ssr:movipass-frontend
```

### Testing

```bash
# Ejecutar tests unitarios
npm test

# Ejecutar tests con cobertura
ng test --code-coverage
```

### Linting y Formato

```bash
# Verificar formato (si está configurado)
npm run lint

# Formatear código (si está configurado)
npm run format
```

## 🎨 Personalización

### Tema y Colores

Los administradores pueden personalizar los colores de la interfaz desde la sección de configuración. Los cambios se guardan en localStorage y se aplican globalmente.

### Layout de Buses

El editor visual de layouts permite:
- Configurar número de pisos (1 o 2)
- Definir número total de asientos
- Arrastrar y soltar elementos (asientos, baños, escaleras)
- Configurar tipos de asientos por posición
- Visualización en tiempo real

## 🔐 Autenticación y Seguridad

- Sistema de autenticación basado en roles
- Guards para proteger rutas según permisos
- Interceptores HTTP para manejo de tokens
- Almacenamiento seguro de datos de sesión

**Nota**: Actualmente el proyecto usa datos mock almacenados en localStorage. Para producción, se debe integrar con un backend real.

## 📝 Notas Importantes

### Estado Actual del Proyecto

- ✅ **Frontend completo** con todas las funcionalidades visuales
- ✅ **Sistema de autenticación** con roles y guards
- ✅ **Datos mock** para desarrollo y pruebas
- ⚠️ **Backend**: No integrado (preparado para integración futura)
- ⚠️ **Pagos reales**: No implementados (simulación)

### Próximos Pasos

1. Integración con backend API
2. Implementación de pagos reales (PayPal, bancos)
3. Aplicaciones móviles (iOS/Android)
4. Notificaciones por email
5. Generación de códigos QR para boletos
6. Integración con Android/iOS Wallet

## 🐛 Solución de Problemas

### Error: "Cannot find module"
```bash
# Eliminar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Error: "Port 4200 already in use"
```bash
# Usar otro puerto
ng serve --port 4201
```

### Problemas con Material Icons
Asegúrate de que el archivo `index.html` incluya:
```html
<link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">
```

### Limpiar caché de Angular
```bash
# Limpiar caché de build
rm -rf .angular dist
npm start
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es parte de un proyecto académico de la Universidad Técnica de Ambato.

## 👥 Autores

- Equipo de Desarrollo MoviPass
- Universidad Técnica de Ambato
- Facultad de Ingeniería en Sistemas, Electrónica e Industrial
- Carrera de Software

## 📞 Soporte

Para preguntas o soporte, contacta al equipo de desarrollo o abre un issue en el repositorio.

---

**Desarrollado con ❤️ usando Angular 21**
