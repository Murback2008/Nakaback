# SQL do Nakaback

Este diretório contém o script necessário para configurar a tabela de recordes no Supabase.

## Como configurar

1. Abra o projeto no Supabase.
2. Entre em **SQL Editor**.
3. Clique em **New query**.
4. Abra `supabase/setup.sql`, copie todo o conteúdo e cole no editor.
5. Clique em **Run**.

O script cria (ou mantém, caso já exista) a tabela `public.pontuacoes`, cria o índice único por usuário, ativa o RLS, configura as políticas de consulta/inserção/atualização e cria a função `registrar_recorde`.

## Segurança

- A consulta do ranking é pública.
- Inserção e atualização exigem autenticação.
- As políticas RLS vinculam cada registro ao usuário autenticado (`auth.uid()`).
- A função mantém apenas o maior recorde de cada usuário.
- Não coloque a chave `service_role` no código do navegador. Use somente a chave pública/anon ou publishable no frontend, com RLS habilitado.

> Observação: o script foi organizado para o esquema utilizado pelo Nakaback. Se o projeto Supabase já tiver objetos com nomes ou estruturas diferentes, revise-os antes de executar.
