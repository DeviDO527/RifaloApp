# RifaloApp 🎟️

RifaloApp es una aplicación móvil multiplataforma diseñada para la creación y gestión de rifas digitales de manera sencilla y atractiva. Permite a los organizadores crear rifas, asignar boletos (del 00 al 99) a los participantes y gestionar visualmente el estado de los boletos.

## 🚀 Tecnologías Utilizadas

*   **Frontend:** React Native con Expo (Aplicación Móvil)
*   **Backend:** Node.js con Express.js (API REST)
*   **Base de Datos:** PostgreSQL (Alojado en NeonDB)
*   **ORM:** Prisma

## 📦 Estructura del Proyecto

El repositorio está estructurado en un monorepo con dos carpetas principales:

*   `/frontend`: Contiene todo el código de la aplicación móvil.
*   `/backend`: Contiene la lógica del servidor, API y conexión a la base de datos.

## 🛠️ Instalación y Configuración Local

Sigue estos pasos para ejecutar el proyecto en tu entorno local.

### Prerrequisitos
*   [Node.js](https://nodejs.org/) instalado.
*   Base de datos PostgreSQL (puedes usar [Neon](https://neon.tech/) para una base de datos en la nube gratuita).

### Configuración del Backend

1. Navega al directorio del backend:
   ```bash
   cd backend
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Configura las variables de entorno. Crea un archivo `.env` en la raíz de la carpeta `backend` y añade tu cadena de conexión:
   ```env
   DATABASE_URL="postgresql://[usuario]:[contraseña]@[host]/[nombre_bd]?sslmode=require"
   PORT=3000
   ```
4. Sincroniza el esquema de Prisma con tu base de datos:
   ```bash
   npx prisma db push
   ```
5. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

### Configuración del Frontend

1. En una nueva terminal, navega al directorio del frontend:
   ```bash
   cd frontend
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Inicia la aplicación con Expo:
   ```bash
   npx expo start
   ```
4. Usa la aplicación **Expo Go** en tu dispositivo físico (iOS/Android) y escanea el código QR para ver la app, o usa un emulador de iOS/Android.

## 🔒 Notas de Seguridad

Se ha implementado un archivo `.gitignore` para prevenir que información sensible sea subida al repositorio público. Esto incluye:
*   Carpetas `node_modules`
*   Archivos `.env` con credenciales de base de datos
*   Archivos de compilación y logs
