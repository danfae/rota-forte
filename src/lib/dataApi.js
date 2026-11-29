import { supabase } from './supabaseClient'

const TABLES = {
  pessoas: 'pessoas',
  caminhoes: 'caminhoes',
  rotas: 'rotas',
}

export async function fetchAll() {
  const entries = await Promise.all(
    Object.entries(TABLES).map(async ([key, table]) => {
      const { data, error } = await supabase.from(table).select('*').order('created_at', { ascending: false })
      if (error) throw error
      return [key, data ?? []]
    }),
  )
  return Object.fromEntries(entries)
}

export async function createRecord(collection, payload) {
  const { error } = await supabase.from(TABLES[collection]).insert(payload)
  if (error) throw error
}

export async function updateRecord(collection, id, payload) {
  const { error } = await supabase.from(TABLES[collection]).update(payload).eq('id', id)
  if (error) throw error
}

export async function deleteRecord(collection, id) {
  const { error } = await supabase.from(TABLES[collection]).delete().eq('id', id)
  if (error) throw error
}
