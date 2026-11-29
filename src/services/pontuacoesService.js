
import { supabase } from "./supabase";

// Registra o primeiro recorde ou atualiza somente se a pontuação for maior.
export async function registrarRecorde({
  nomeJogador,
  pontuacao,
  dificuldade,
}) {
  const { data, error } = await supabase.rpc("registrar_recorde", {
    p_nome_jogador: nomeJogador,
    p_pontuacao: pontuacao,
    p_dificuldade: dificuldade,
  });

  if (error) {
    console.error("Erro ao registrar recorde:", error.message);
    throw error;
  }

  return data;
}

// Consulta os recordes públicos, ordenados da maior pontuação para a menor.
export async function buscarRanking() {
  const { data, error } = await supabase
    .from("pontuacoes")
    .select("user_id, nome_jogador, pontuacao, dificuldade, criada_em")
    .order("pontuacao", { ascending: false });

  if (error) {
    console.error("Erro ao buscar ranking:", error.message);
    throw error;
  }

  return data || [];
}
