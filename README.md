# Mi rutina

App de gimnasio: rutina PPL de 3 días, carga de series (peso, reps, RIR), sugerencia de progresión doble, temporizador de descanso, gráfico de progreso y armado de rutinas nuevas rotando ejercicios de un repertorio de 75.

Mismo esquema que mi-portafolio: **React + Vite**, datos en **Supabase** (login con Google), deploy en **Vercel** desde GitHub.

## Cómo funciona sin conexión

- Todo lo que cargás se guarda primero en el teléfono, así que la app anda sin señal.
- Los cambios quedan en una cola y se suben a Supabase apenas vuelve la conexión (al abrir la app, al recuperar señal o al volver a la app). Arriba a la derecha se ve el estado: "Guardado en la nube", "Sin conexión · N cambios por subir", etc.
- Un service worker (`public/sw.js`) guarda la app instalada en el teléfono para que abra sin internet.
- La primera vez hay que entrar con Google con conexión. Después la sesión queda guardada.

## Puesta en marcha (una sola vez)

### 1. Supabase
Podés usar el mismo proyecto del portafolio: el login con Google ya está configurado.
1. Supabase → **SQL Editor** → pegá el contenido de `supabase-gym.sql` → **Run**. Crea las tablas `gym_plans` y `gym_sessions` con RLS (cada usuario ve solo lo suyo).
2. Supabase → **Authentication → URL Configuration** → en **Redirect URLs** agregá la URL que te dé Vercel (por ejemplo `https://mi-rutina.vercel.app`). Si no, Google te devuelve al portafolio.

### 2. Vercel
1. Vercel → **Add New → Project** → importá el repositorio `mi-rutina` de GitHub. Detecta Vite solo.
2. En **Environment Variables** cargá las mismas dos variables del portafolio (Supabase → Project Settings → API):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. **Deploy**. Cada push a `main` vuelve a publicar.

### 3. En el celular
Abrí la URL de Vercel, entrá con Google y agregala a la pantalla de inicio:
- iPhone: Safari → Compartir → **Agregar a inicio**.
- Android: Chrome → menú ⋮ → **Instalar app**.

## Desarrollo local

```bash
npm install
cp .env.example .env   # completar con los datos de Supabase (sin .env funciona en modo local, sin nube)
npm run dev
npm test               # tests de la lógica de entrenamiento
```

## Estructura

- `src/data/exercises.js`: repertorio de 75 ejercicios, rangos de reps, estructura de la semana (huecos) y rutina inicial. **No cambiar los `id`**: con ellos se guardan los registros.
- `src/utils/training.js`: lógica pura (sugerencia de peso, armado de rutinas, series para el gráfico, semanas).
- `src/hooks/useGym.js`: guardado local + cola de sincronización con Supabase.
- `src/components/`: pantallas Rutinas, Progreso y las hojas de rutina nueva / cambiar ejercicio.
- `supabase-gym.sql`: tablas y políticas.
