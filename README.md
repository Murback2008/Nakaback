# Nakaback – Jogo da Memória

## 1. Sobre o projeto

O **Nakaback** é uma aplicação web de jogo da memória desenvolvida com React e Supabase. O projeto tem como objetivo proporcionar entretenimento por meio de desafios que estimulam a concentração, a atenção e a memorização.

A aplicação permite partidas individuais ou em dupla, com diferentes níveis de dificuldade, sistema de pontuação, cronômetro e ranking de jogadores.

O sistema também oferece cadastro, autenticação e gerenciamento de contas, permitindo que os jogadores salvem seus recordes e acompanhem seu desempenho.

## 2. Funcionalidades

### Jogo
- Modo de jogo para 1 jogador.
- Modo de jogo para 2 jogadores.
- Três níveis de dificuldade: fácil, médio e difícil.
- Cartas embaralhadas a cada partida.
- Cronômetro para acompanhar o tempo.
- Contagem de jogadas.
- Sistema de pontuação.
- Tela de resultados ao finalizar uma partida.

### Usuários e autenticação
- Cadastro de usuários com nome, e-mail e senha.
- Login e logout.
- Autenticação e gerenciamento de sessão com Supabase.
- Confirmação de e-mail.
- Recuperação de senha por e-mail.
- Redefinição de senha por link enviado ao e-mail cadastrado.
- Possibilidade de jogar sem estar conectado a uma conta.

### Ranking
- Consulta pública das melhores pontuações.
- Armazenamento dos recordes no banco de dados Supabase.
- Identificação dos jogadores pelo nome, sem exibir seus e-mails.
- Um recorde por usuário.
- Atualização do recorde somente quando a nova pontuação for maior que a anterior.
- Pontuações de jogadores não autenticados ficam temporariamente na memória da aplicação até que façam login.

### Personalização
- Opções de personalização de tema.
- Controle de música do jogo.

## 3. Tecnologias utilizadas

| Tecnologia | Utilização |
|---|---|
| React | Desenvolvimento da interface e dos componentes. |
| Vite | Ambiente de desenvolvimento e geração da versão de produção. |
| JavaScript | Implementação da lógica da aplicação. |
| CSS | Estilização das páginas e componentes. |
| Supabase | Autenticação e armazenamento das pontuações. |
| PostgreSQL | Banco de dados utilizado pelo Supabase. |
| React Router DOM | Navegação entre as páginas. |
| Lucide React | Biblioteca de ícones. |
| Zod | Validação de formulários. |

## 4. Como executar o projeto

### 4.1. Pré-requisitos

Para executar o projeto, é necessário ter instalado:

- Node.js
- npm
- Git

### 4.2. Clonar o repositório

Clone o repositório do GitHub:

```bash
git clone https://github.com/Murback2008/Nakaback.git
```

Entre na pasta do projeto:

```bash
cd Nakaback
```

### 4.3. Instalar as dependências

Execute:

```bash
npm install
```

### 4.4. Configurar as variáveis de ambiente

Na raiz do projeto, crie um arquivo chamado `.env`.

Utilize o arquivo `.env.example` como modelo e configure as credenciais do seu projeto Supabase:

```env
VITE_SUPABASE_URL=URL_DO_SEU_PROJETO
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA
```

As informações podem ser encontradas nas configurações do projeto Supabase.

**Importante:** o arquivo `.env` contém configurações locais e não deve ser enviado ao GitHub. A chave `service_role` não deve ser utilizada no frontend.

### 4.5. Configurar o banco de dados Supabase

O projeto utiliza o Supabase para armazenar os recordes dos jogadores.

Para configurar o banco de dados:

1. Crie um projeto no Supabase.
2. Acesse o SQL Editor.
3. Abra o arquivo `supabase/setup.sql` deste repositório.
4. Copie o conteúdo do arquivo e cole no SQL Editor.
5. Execute o script.

O arquivo configura:

- Tabela `pontuacoes`.
- Identificação do usuário associado ao recorde.
- Índice único para garantir um registro por usuário.
- Políticas de segurança Row Level Security (RLS).
- Permissões de consulta, inserção e atualização.
- Função `registrar_recorde`, responsável por inserir ou atualizar a maior pontuação do usuário.

O ranking permite consulta pública, enquanto as operações de gravação exigem autenticação e respeitam as políticas de segurança.

### 4.6. Executar a aplicação

Após configurar as dependências e as variáveis de ambiente, execute:

```bash
npm run dev
```

O Vite apresentará um endereço local para acessar a aplicação, geralmente:

http://localhost:5173

## 5. Comandos disponíveis

Para iniciar o ambiente de desenvolvimento:

```bash
npm run dev
```

Para verificar possíveis problemas no código:

```bash
npm run lint
```

Para gerar a versão de produção:

```bash
npm run build
```

Para visualizar a versão de produção localmente:

```bash
npm run preview
```

## 6. Estrutura do projeto

```text
Nakaback/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── data/
│   ├── hooks/
│   ├── pages/
│   ├── services/
│   └── styles/
├── supabase/
│   ├── setup.sql
│   └── README.md
├── .env
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js
```

O arquivo `.env` é criado localmente pelo desenvolvedor e não deve ser versionado no GitHub.

## 7. Sistema de pontuação e ranking

No modo individual, o jogador recebe pontos pelos pares encontrados e perde pontos de acordo com a quantidade de jogadas realizadas.

No modo para dois jogadores, cada par encontrado vale um ponto. Os jogadores alternam suas jogadas, e vence aquele que encontrar mais pares.

O ranking utiliza o banco de dados Supabase para armazenar os recordes.

Cada usuário autenticado possui um único registro no ranking. Quando uma nova partida é finalizada:

- Se ainda não existir um recorde, a pontuação é inserida.
- Se a nova pontuação for maior, o registro é atualizado.
- Se a nova pontuação for menor ou igual, o recorde anterior é mantido.

O jogador pode iniciar e concluir partidas sem estar autenticado. Entretanto, para salvar sua pontuação no ranking compartilhado, precisa entrar ou criar uma conta.

## 8. Segurança

O projeto utiliza os recursos de autenticação e segurança do Supabase.

As principais medidas implementadas são:

- Autenticação de usuários.
- Row Level Security (RLS) na tabela de pontuações.
- Consulta pública do ranking.
- Inserção e atualização restritas a usuários autenticados.
- Verificação de propriedade do registro por meio do identificador do usuário autenticado.
- Utilização de chave pública no frontend, sem exposição da chave administrativa `service_role`.

## 9. Publicação

**Endereço da aplicação:** a ser preenchido após a publicação.

**Repositório GitHub:**  
https://github.com/Murback2008/Nakaback

---

**Projeto:** Nakaback – Jogo da Memória  
**Curso:** Técnico Integrado  
**Instituição:** Universidade Tecnológica Federal do Paraná (UTFPR) – Campus Campo Mourão

