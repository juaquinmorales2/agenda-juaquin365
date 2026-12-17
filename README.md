# Agenda Juaquin 365

Página para agendar videollamadas de 30 minutos con Juaquin (lunes a viernes, 18 a 20 h, hora de Uruguay).
Las reservas se guardan en Supabase (tabla `agenda_reservas`), con RLS: el público solo ve qué horarios están ocupados y puede reservar; no puede leer datos de otros.

- `index.html`: la página (HTML + JS, sin build).
- `supabase.sql`: tabla y funciones; pegar una vez en Supabase → SQL Editor → Run.
- Ver reservas: Supabase → Table Editor → `agenda_reservas`.
- Cambiar horarios/días: `HORAS` y `DIAS_HABILES` en `index.html` y la validación en `agenda_reservar` del SQL.
