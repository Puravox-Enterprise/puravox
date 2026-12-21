const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = 'https://yhyduaffewfrutoaupum.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InloeWR1YWZmZXdmcnV0b2F1cHVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1MTk3MDgsImV4cCI6MjA5OTA5NTcwOH0.vuuUdoW12WfM58hIVseAE107Nu0r1wh4ebvfGjUM4Rk'
const supabase = createClient(supabaseUrl, supabaseKey)

async function run() {
  const { data, error } = await supabase.from('users').select('*')
  if (error) console.error(error)
  else console.log(data)
}

run()
