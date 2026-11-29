
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Clock,
  Medal,
  Star,
  Target,
  Sparkles,
  Trophy,
  RotateCcw,
  Home,
} from "lucide-react";

import {
  registrarRecorde,
  buscarRanking,
} from "../services/pontuacoesService";

import {
  formatarTempo,
  nomesDificuldade,
} from "../data/cartas";

import "../styles/Resultado.css";

function Resultado() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    usuario,
    carregando,
    pontuacaoPendente,
    guardarPontuacaoPendente,
    limparPontuacaoPendente,
  } = useAuth();

  const {
    pontuacao = 0,
    jogadas = 0,
    tempo = 0,
    dificuldade = "medio",
    modo = "um-jogador",
  } = location.state || {};

  const [ranking, setRanking] = useState([]);
  const [carregandoRanking, setCarregandoRanking] = useState(true);
  const [mensagem, setMensagem] = useState("");

  // Evita processar duas vezes o mesmo resultado para a mesma conta.
  const processamentoRef = useRef("");

  function jogarNovamente() {
    navigate("/jogo", {
      state: {
        dificuldade,
        modo,
      },
    });
  }

  function voltarMenu() {
    navigate("/modo-jogo");
  }

  async function carregarRanking() {
    try {
      const dados = await buscarRanking();
      setRanking(dados);
    } catch (error) {
      console.error("Erro ao carregar ranking:", error.message);
      setMensagem("Não foi possível carregar o ranking.");
    } finally {
      setCarregandoRanking(false);
    }
  }

  useEffect(() => {
    if (carregando) {
      return;
    }

    let ativo = true;

    async function finalizarResultado() {
      setCarregandoRanking(true);

      // Se não estiver conectado, guarda o resultado temporariamente.
      if (!usuario) {
        if (!pontuacaoPendente) {
          guardarPontuacaoPendente({
            pontuacao,
            jogadas,
            tempo,
            dificuldade,
            modo,
          });
        }

        setMensagem(
          "Entre na sua conta para registrar sua pontuação no ranking."
        );

        await carregarRanking();
        return;
      }

      // Se existir uma pontuação pendente, utiliza ela.
      const resultadoParaSalvar = pontuacaoPendente || {
        pontuacao,
        jogadas,
        tempo,
        dificuldade,
        modo,
      };

      const nomeJogador =
        usuario.user_metadata?.nome || "Jogador";

      const identificador = [
        usuario.id,
        resultadoParaSalvar.pontuacao,
        resultadoParaSalvar.dificuldade,
      ].join("-");

      if (processamentoRef.current === identificador) {
        await carregarRanking();
        return;
      }

      processamentoRef.current = identificador;

      try {
        const novoRecorde = await registrarRecorde({
          nomeJogador,
          pontuacao: resultadoParaSalvar.pontuacao,
          dificuldade: resultadoParaSalvar.dificuldade,
        });

        if (!ativo) return;

        if (novoRecorde) {
          setMensagem("Novo recorde registrado no ranking!");
        } else {
          setMensagem(
            "Sua pontuação não superou seu recorde anterior. Continue tentando!"
          );
        }

        if (pontuacaoPendente) {
          limparPontuacaoPendente();
        }
      } catch (error) {
        console.error("Erro ao registrar recorde:", error.message);

        if (ativo) {
          setMensagem(
            "Não foi possível registrar sua pontuação. Tente novamente."
          );
        }

        processamentoRef.current = "";
      }

      await carregarRanking();
    }

    finalizarResultado();

    return () => {
      ativo = false;
    };
  }, [
    usuario,
    carregando,
    pontuacao,
    jogadas,
    tempo,
    dificuldade,
    modo,
    pontuacaoPendente,
    guardarPontuacaoPendente,
    limparPontuacaoPendente,
  ]);

  return (
    <main className="pagina pagina-estreita resultado">
      <div className="resultado-decoracao" aria-hidden="true">
        <span className="resultado-estrela resultado-estrela-1">✦</span>
        <span className="resultado-estrela resultado-estrela-2">✧</span>
        <span className="resultado-estrela resultado-estrela-3">✦</span>
        <span className="resultado-estrela resultado-estrela-4">✧</span>
      </div>

      <header className="resultado-topo">
        <div className="resultado-selo">
          <Sparkles size={16} aria-hidden="true" />
          <span>Missão concluída</span>
        </div>

        <div className="resultado-trofeu" aria-hidden="true">
          <Trophy size={42} strokeWidth={1.7} />
          <span className="resultado-trofeu-brilho">
            <Sparkles size={17} />
          </span>
        </div>

        <h1>Parabéns!</h1>

        <p>Você completou o jogo da memória!</p>
      </header>

      <section className="resultado-pontuacao">
        <span className="resultado-pontuacao-legenda">
          Sua pontuação
        </span>

        <strong>{pontuacao}</strong>

        <span className="resultado-pontuacao-unidade">
          pontos
        </span>

        <div className="resultado-pontuacao-detalhe">
          <Star size={14} fill="currentColor" />
          <span>Continue superando seus recordes!</span>
          <Star size={14} fill="currentColor" />
        </div>
      </section>

      <dl className="resultado-informacoes">
        <div className="resultado-info-item">
          <span className="resultado-info-icone">
            <Target size={20} aria-hidden="true" />
          </span>

          <dt>Jogadas</dt>
          <dd>{jogadas}</dd>
        </div>

        <div className="resultado-info-item">
          <span className="resultado-info-icone">
            <Clock size={20} aria-hidden="true" />
          </span>

          <dt>Tempo</dt>
          <dd>{formatarTempo(tempo)}</dd>
        </div>

        <div className="resultado-info-item">
          <span className="resultado-info-icone">
            <Star size={20} aria-hidden="true" />
          </span>

          <dt>Dificuldade</dt>
          <dd>{nomesDificuldade[dificuldade] || "Médio"}</dd>
        </div>
      </dl>

      {mensagem && (
        <p className="resultado-mensagem" role="status">
          {mensagem}
        </p>
      )}

      <section className="ranking-container">
        <div className="ranking-cabecalho">
          <span className="ranking-icone">
            <Medal size={23} aria-hidden="true" />
          </span>

          <div>
            <h2>Ranking dos jogadores</h2>
            <p>Os melhores resultados do Nakaback</p>
          </div>
        </div>

        {carregandoRanking ? (
          <div className="ranking-estado">
            <span className="ranking-carregando" />
            <p>Carregando ranking...</p>
          </div>
        ) : ranking.length === 0 ? (
          <p className="ranking-vazio">
            Ainda não existem pontuações no ranking.
            Seja o primeiro a aparecer por aqui!
          </p>
        ) : (
          <ol className="ranking-lista">
            {ranking.map((jogador, index) => (
              <li
                className={`ranking-linha ${
                  usuario?.id === jogador.user_id
                    ? "ranking-voce"
                    : ""
                }`}
                key={jogador.user_id}
              >
                <span className="ranking-posicao">
                  {index + 1}º
                </span>

                <span className="ranking-nome">
                  {jogador.nome_jogador}

                  {usuario?.id === jogador.user_id && (
                    <small>Você</small>
                  )}
                </span>

                <strong className="ranking-pontos">
                  {jogador.pontuacao}
                  <span> pts</span>
                </strong>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="resultado-botoes">
        <button
          type="button"
          className="btn btn-principal resultado-jogar"
          onClick={jogarNovamente}
        >
          <RotateCcw size={18} aria-hidden="true" />
          Jogar novamente
        </button>

        <button
          type="button"
          className="btn btn-contorno resultado-voltar"
          onClick={voltarMenu}
        >
          <Home size={18} aria-hidden="true" />
          Voltar ao menu
        </button>
      </div>

      <p className="resultado-rodape">
        <Sparkles size={13} aria-hidden="true" />
        Nakaback · Sua memória merece brilhar!
      </p>
    </main>
  );
}

export default Resultado;
