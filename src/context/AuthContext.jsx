
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { supabase } from "../services/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  // Guarda temporariamente a pontuação enquanto o jogador não está conectado.
  const [pontuacaoPendente, setPontuacaoPendente] = useState(null);

  // Verifica se existe uma sessão ativa.
  useEffect(() => {
    async function carregarSessao() {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error("Erro ao carregar sessão:", error.message);
      }

      setUsuario(data?.session?.user ?? null);
      setCarregando(false);
    }

    carregarSessao();

    // Acompanha alterações no login e logout.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUsuario(session?.user ?? null);
      setCarregando(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Cadastrar novo jogador.
  async function cadastrar(nome, email, senha) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: {
        data: {
          nome,
        },
        emailRedirectTo: `${window.location.origin}/confirmado`,
      },
    });

    return { data, error };
  }

  // Entrar na conta.
  async function entrar(email, senha) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: senha,
    });

    return { data, error };
  }

  // Recuperar senha.
  async function recuperarSenha(email) {
    const { data, error } =
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/redefinir-senha`,
      });

    return { data, error };
  }

  // Sair da conta.
  async function sair() {
    const { error } = await supabase.auth.signOut();

    return { error };
  }

  // Guarda uma pontuação que ainda precisa ser registrada.
  const guardarPontuacaoPendente = useCallback((pontuacao) => {
    setPontuacaoPendente(pontuacao);
  }, []);

  // Limpa a pontuação depois que ela for processada.
  const limparPontuacaoPendente = useCallback(() => {
    setPontuacaoPendente(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        carregando,
        cadastrar,
        entrar,
        recuperarSenha,
        sair,
        pontuacaoPendente,
        guardarPontuacaoPendente,
        limparPontuacaoPendente,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Permite acessar a autenticação em qualquer página.
// A exceção mantém o hook neste arquivo sem alterar os imports do projeto.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error(
      "useAuth deve ser usado dentro de AuthProvider"
    );
  }

  return contexto;
}
