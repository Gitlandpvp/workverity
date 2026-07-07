# Empleos — Plataforma de empleo (estilo LinkedIn)

App **multiplataforma (Android · iOS · Web)** hecha con **Expo (React Native)** donde las
empresas publican ofertas y los candidatos aplican.

- **Frontend:** Expo SDK 57 + Expo Router (una sola base de código para las 3 plataformas)
- **Backend:** Supabase (PostgreSQL + Auth) — con un **modo demo** integrado para probar sin configurar nada

## Funcionalidades

**Empresas**
- Registro / inicio de sesión
- Publicar, editar y eliminar ofertas
- Ver las candidaturas recibidas y cambiar su estado (pendiente / en revisión / aceptada / rechazada)
- Editar el perfil de empresa

**Candidatos**
- Registro / inicio de sesión
- Explorar y buscar ofertas
- Aplicar con carta de presentación
- Ver el estado de sus candidaturas
- Editar su perfil profesional

---

## 1. Arrancar en modo DEMO (sin configurar nada)

```bash
cd empleos-app
npm install
npm run web        # abre en el navegador
# o:  npm run android   /   npm run ios   (requiere emulador o la app Expo Go)
```

Cuentas de prueba (modo demo):

| Rol       | Email               | Contraseña |
|-----------|---------------------|------------|
| Empresa   | empresa@demo.com    | demo1234   |
| Candidato | candidato@demo.com  | demo1234   |

> En modo demo los datos se guardan **localmente en el dispositivo** (AsyncStorage / localStorage).
> Es solo para probar la interfaz; no hay servidor real.

---

## 2. Conectar Supabase (backend real)

1. Crea un proyecto gratis en <https://supabase.com>.
2. En el **SQL Editor**, pega y ejecuta el contenido de [`supabase/schema.sql`](supabase/schema.sql).
   Esto crea las tablas (`profiles`, `jobs`, `applications`), el trigger que genera el perfil
   al registrarse y las políticas de seguridad (Row Level Security).
3. En **Project Settings → API**, copia la *Project URL* y la *anon public key*.
4. Copia `.env.example` a `.env` y rellena:

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
   ```

5. Reinicia el servidor (`npm run web`). La app detecta las credenciales y usa Supabase
   automáticamente (el modo demo se desactiva solo).

> **Confirmación de email:** por defecto Supabase pide confirmar el email al registrarse.
> Para desarrollo puedes desactivarlo en **Authentication → Providers → Email → "Confirm email"**.

---

## Estructura del proyecto

```
src/
  app/                     # Rutas (Expo Router)
    _layout.tsx            # Layout raíz: AuthProvider + navegación + toasts
    index.tsx              # Redirección según sesión y rol
    (auth)/                # sign-in, sign-up
    (company)/             # Pestañas de empresa: jobs, applications, profile
    (candidate)/           # Pestañas de candidato: explore, applications, profile
    job/[id].tsx           # Detalle de oferta + aplicar
    job-form.tsx           # Crear / editar oferta
  components/              # UI reutilizable (kit, job-card, toast, perfil)
  lib/
    api.ts                 # Capa de datos: enruta a Supabase o al backend demo
    supabase.ts            # Cliente Supabase
    mock/backend.ts        # Backend demo (AsyncStorage)
    auth.tsx               # Contexto de autenticación
    types.ts               # Tipos del dominio
supabase/schema.sql        # Esquema de la base de datos + RLS
```

## Cómo funciona la capa de datos

Toda la app importa desde `src/lib/api.ts`. Ese módulo decide en tiempo de ejecución:
si hay credenciales de Supabase válidas usa Supabase; si no, usa el backend demo local.
El resto de la app no necesita saber cuál está activo.

## Próximos pasos sugeridos

- Subida de CV y logo de empresa (Supabase Storage + `expo-document-picker`)
- Notificaciones push cuando cambia el estado de una candidatura (`expo-notifications`)
- Filtros avanzados (ubicación, salario, tipo) y ofertas guardadas
- Mensajería entre empresa y candidato
