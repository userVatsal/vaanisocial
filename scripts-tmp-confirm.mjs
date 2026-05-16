import { createClient } from '@supabase/supabase-js';
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const { data, error } = await sb.auth.admin.updateUserById('e6eab75e-5e52-49c2-b9af-d2aac1df7e74', { email_confirm: true });
console.log(error || { confirmed: data.user.email_confirmed_at });
