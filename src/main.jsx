// Principal: Cria a aplicação e envolve o React em 3 providers
import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";

import { TemaProvider } from "./context/TemaProvider"; //Tema claro ou escuro
import { MusicaProvider } from "./context/MusicaProvider"; //Músicas e preferências
import { AuthProvider } from "./context/AuthContext"; //autenticação

import "./index.css";

//Providers acima das rotas: Qualquer páginas pode acessar eles(Menu)

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <TemaProvider>
      <MusicaProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MusicaProvider>
    </TemaProvider>
  </React.StrictMode>
);
