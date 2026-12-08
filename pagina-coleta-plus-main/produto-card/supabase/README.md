# Configuração dos avisos no mapa

Antes de usar os avisos geolocalizados, aplique
[`migrations/20261126170000_create_avisos_mapa.sql`](./migrations/20261126170000_create_avisos_mapa.sql)
no projeto Supabase pelo SQL Editor ou pelo Supabase CLI.

A migration cria `public.avisos_mapa`, permite a leitura pública dos avisos,
restringe inserção, edição e exclusão aos usuários cadastrados em
`public.administradores` e habilita as atualizações em tempo real usadas pelo
mapa.
