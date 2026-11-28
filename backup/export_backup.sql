-- Read-only JSON export for all public tables in the current DIVINSA schema.
-- Run in the Supabase SQL Editor and save the single backup_json result as JSON.
select jsonb_pretty(
  jsonb_build_object(
    'format', 'divinsa-supabase-public-backup',
    'version', 1,
    'project', 'supabase-divinsa',
    'schema', 'public',
    'created_at', now(),
    'tables', jsonb_build_object(
      'inventory', coalesce(
        (select jsonb_agg(to_jsonb(row_data) order by row_data.created_at)
         from public.inventory as row_data),
        '[]'::jsonb
      ),
      'login_activity', coalesce(
        (select jsonb_agg(to_jsonb(row_data) order by row_data.logged_in_at)
         from public.login_activity as row_data),
        '[]'::jsonb
      ),
      'profiles', coalesce(
        (select jsonb_agg(to_jsonb(row_data) order by row_data.created_at)
         from public.profiles as row_data),
        '[]'::jsonb
      ),
      'requests', coalesce(
        (select jsonb_agg(to_jsonb(row_data) order by row_data.updated_at)
         from public.requests as row_data),
        '[]'::jsonb
      )
    ),
    'row_counts', jsonb_build_object(
      'inventory', (select count(*) from public.inventory),
      'login_activity', (select count(*) from public.login_activity),
      'profiles', (select count(*) from public.profiles),
      'requests', (select count(*) from public.requests)
    )
  )
) as backup_json;
