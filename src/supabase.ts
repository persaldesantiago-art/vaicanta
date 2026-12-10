import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabaseConfigured = Boolean(url && anonKey)

// Cliente criado mesmo sem as variáveis, para a tela mostrar o aviso de configuração
// em vez de quebrar. Sem URL/chave ele não consegue ler nem gravar nada.
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-anon-key',
)

export const supabaseUrl = url || ''
