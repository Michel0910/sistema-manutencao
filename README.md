# ⚙️ ManutControl — Sistema de Controle de Manutenção

## 📋 Descrição do Projeto

O **ManutControl** é uma aplicação web full-stack desenvolvida como projeto final de Desenvolvimento Web para gestão de equipamentos, técnicos, locais e ordens de serviço preventivas e corretivas. O sistema conta com autenticação de usuários, controle de status e persistência completa em banco de dados na nuvem.

## 🌐 Links em Produção

* **Aplicação Web (Front-end — Firebase Hosting):** [https://manutcontrol-web.web.app](https://manutcontrol-web.web.app)
* **API REST (Back-end — Render):** [https://sistema-manutencao-didg.onrender.com](https://sistema-manutencao-didg.onrender.com)
* **Repositório GitHub:** [https://github.com/Michel0910/sistema-manutencao](https://github.com/Michel0910/sistema-manutencao)

## 🛠️ Tecnologias Utilizadas

* **Front-end:** HTML5, CSS3, JavaScript (Vanilla), Firebase Authentication & Firebase Hosting
* **Back-end:** Node.js, Express
* **Banco de Dados:** Supabase (PostgreSQL)
* **Infraestrutura e Deploy:** GitHub, Render (API) e Firebase Hosting (Front-end)

## 📁 Estrutura do Projeto

```text
sistema-manutencao/
├── backend/                 # API REST em Node.js / Express
│   ├── config/              # Configurações de conexão (Supabase / Firebase)
│   ├── controllers/         # Regras de negócio e manipulação de dados
│   ├── middlewares/         # Validação e autenticação de rotas
│   ├── routes/              # Definição dos endpoints da API
│   ├── app.js               # Arquivo principal de inicialização do servidor
│   └── package.json         # Dependências do back-end
├── frontend/                # Interface web publicada no Firebase Hosting
│   ├── css/                 # Folhas de estilo da aplicação
│   ├── js/                  # Lógica de interface, consumo da API (api.js) e auth (firebase.js)
│   └── index.html           # Página principal do sistema
├── firebase.json            # Configurações de roteamento do Firebase Hosting
├── .firebaserc              # Vínculo com o projeto no Firebase
└── README.md                # Documentação do projeto
