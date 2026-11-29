-- NAKABACK - Configuração do banco de dados Supabase
-- Execute este arquivo no SQL Editor do projeto Supabase.
-- O script pode ser executado novamente sem recriar objetos já existentes.

-- 1. Tabela de pontuações
CREATE TABLE IF NOT EXISTS public.pontuacoes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    nome_jogador TEXT NOT NULL,
    pontuacao INTEGER NOT NULL,
    dificuldade TEXT NOT NULL,
    criada_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Garante um único recorde por usuário.
CREATE UNIQUE INDEX IF NOT EXISTS pontuacoes_user_id_unique
    ON public.pontuacoes (user_id);

-- 2. Row Level Security (RLS)
ALTER TABLE public.pontuacoes ENABLE ROW LEVEL SECURITY;

-- Remove as políticas com os nomes usados neste projeto antes de recriá-las.
DROP POLICY IF EXISTS "Classificação pública" ON public.pontuacoes;
DROP POLICY IF EXISTS "Salvar própria pontuação" ON public.pontuacoes;
DROP POLICY IF EXISTS "Atualizar a própria pontuação" ON public.pontuacoes;

-- Qualquer visitante pode consultar a classificação.
CREATE POLICY "Classificação pública"
ON public.pontuacoes
FOR SELECT
TO anon, authenticated
USING (true);

-- Usuários autenticados só podem inserir uma linha vinculada ao próprio ID.
CREATE POLICY "Salvar própria pontuação"
ON public.pontuacoes
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Usuários autenticados só podem atualizar uma linha vinculada ao próprio ID.
CREATE POLICY "Atualizar a própria pontuação"
ON public.pontuacoes
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Permissões SQL necessárias, além das políticas RLS.
GRANT SELECT ON TABLE public.pontuacoes TO anon, authenticated;
GRANT INSERT, UPDATE ON TABLE public.pontuacoes TO authenticated;

-- 3. Função para registrar ou atualizar o recorde do usuário conectado.
-- A função respeita as permissões do usuário que a executa.
CREATE OR REPLACE FUNCTION public.registrar_recorde(
    p_nome_jogador TEXT,
    p_pontuacao INTEGER,
    p_dificuldade TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $function$
DECLARE
    v_user_id UUID;
    v_registros_afetados INTEGER;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Usuário não autenticado.';
    END IF;

    IF p_nome_jogador IS NULL OR TRIM(p_nome_jogador) = '' THEN
        RAISE EXCEPTION 'Nome do jogador inválido.';
    END IF;

    IF p_pontuacao IS NULL OR p_pontuacao < 0 THEN
        RAISE EXCEPTION 'Pontuação inválida.';
    END IF;

    IF p_dificuldade IS NULL OR TRIM(p_dificuldade) = '' THEN
        RAISE EXCEPTION 'Dificuldade inválida.';
    END IF;

    INSERT INTO public.pontuacoes (
        user_id,
        nome_jogador,
        pontuacao,
        dificuldade,
        criada_em
    )
    VALUES (
        v_user_id,
        TRIM(p_nome_jogador),
        p_pontuacao,
        TRIM(p_dificuldade),
        NOW()
    )
    ON CONFLICT (user_id)
    DO UPDATE SET
        nome_jogador = EXCLUDED.nome_jogador,
        pontuacao = EXCLUDED.pontuacao,
        dificuldade = EXCLUDED.dificuldade,
        criada_em = NOW()
    WHERE EXCLUDED.pontuacao > public.pontuacoes.pontuacao;

    GET DIAGNOSTICS v_registros_afetados = ROW_COUNT;

    RETURN v_registros_afetados > 0;
END;
$function$;

GRANT EXECUTE ON FUNCTION public.registrar_recorde(TEXT, INTEGER, TEXT)
    TO authenticated;
