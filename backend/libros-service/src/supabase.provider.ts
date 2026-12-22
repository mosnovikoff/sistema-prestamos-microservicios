import { Provider } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

/** Token para inyectar el cliente de Supabase */
export const SUPABASE = 'SUPABASE_CLIENT';

/** Fábrica del cliente de Supabase a partir de las variables de entorno */
export const supabaseProvider: Provider = {
  provide: SUPABASE,
  useFactory: (): SupabaseClient => {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env');
    }
    return createClient(url, key);
  },
};
