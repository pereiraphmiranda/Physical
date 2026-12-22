import { createClient } from '@supabase/supabase-js';
export const OWNER = 'pereiraphmiranda@gmail.com';
export const supabase = createClient(
  'https://ibdyttkyxlwxzjhqbemf.supabase.co',
  'sb_publishable_Tm7gUaOhOb-ZOy0Tyi-uuw_Z1w-_41x', // chave pública; o acesso é protegido por RLS
  { auth: { storageKey: 'physical-auth' } }
);
