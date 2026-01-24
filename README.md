# Sistema de Chat em Tempo Real

Sistema de chat fullstack desenvolvido com **Node.js/Express** no backend e **Next.js** no frontend, utilizando **WebSockets (Socket.IO)** para comunicação em tempo real e **MongoDB** para persistência de dados.

## Funcionalidades

- Autenticação com JWT (cookies httpOnly)
- Chat em tempo real via WebSockets
- Armazenamento de mensagens no MongoDB
- Notificações de novas mensagens
- Lista de usuários online/offline
- **Infraestrutura Dockerizada** (Backend e Banco de Dados)

---

## Como Executar o Projeto (Guia Rápido)

Para facilitar o teste, o Backend e o Banco de Dados são gerenciados via Docker, enquanto o Frontend roda localmente para facilitar a execução.

### 1. Subir Backend e Banco (Docker)
Na raiz do projeto, execute o comando abaixo para subir os containers:

```bash
docker compose up -d --build
```

> O backend estará disponível em \`http://localhost:3001\` e o MongoDB na porta \`27017\`.

### 2. Rodar o Frontend (Local)

Abra um novo terminal e navegue até a pasta do frontend:

```bash
cd frontend
```

#### Variáveis de Ambiente
O projeto já conta com um arquivo `.env.local` na pasta `/frontend` pré-configurado para facilitar o teste imediato:

```env
JWT_SECRET=7ae74f56dcae0ea2c5c7223f9da896d11d28b7f000433b382d950dafac735443
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

#### Instalação e Execução
Instale as dependências e inicie a aplicação em modo produção para testar a performance final:

```bash
npm install
npm run build
npm start
```

> O frontend estará disponível em: **http://localhost:3000**

---

## Estrutura do Projeto

```text
.
├── backend/                # Backend Node.js/Express
│   ├── src/
│   │   ├── server.ts       # Servidor HTTP e Socket.IO
|   |   ├── auth/           # Estratégia Passport
|   |   ├── config/         # Conexão Mongo
│   │   ├── models/         # Modelos Mongoose
│   │   ├── routes/         # Rotas de API
|   |   ├── services/       # Handlers dos Modelos
│   │   └── sockets/        # Handlers do Socket.IO
│   ├── Dockerfile          # Dockerfile do backend
│   └── package.json
├── frontend/               # Frontend Next.js (App Router)
│   ├── app/                # Páginas e Rotas
│   ├── components/         # Componentes React
│   ├── lib/                # Utilitários e Socket Client
|   └── proxy.ts            # Middleware de autenticação
├── docker-compose.yml      # Orquestração do Backend + MongoDB
└── README.md
```

---

## API Endpoints Principais

* `POST /api/login` - Login de usuário
* `POST /api/register` - Registro de novo usuário
* `GET /api/chat/messages/:otherUserId` - Histórico de mensagens
* `GET /api/chat/users` - Lista de usuários para chat

## WebSocket Events

* `message:send` / `message:receive` - Troca de mensagens em tempo real.
* `user:online` / `user:offline` - Monitoramento de presença.
* `notification:new_message` - Alerta de novas interações.

---

## Docker e Infraestrutura

O suporte a Docker foi implementado seguindo os requisitos técnicos:

* **Dockerfile**: Localizado em `./backend/Dockerfile`, focado em imagem leve (**Node Alpine**).
* **Docker Compose**: Gerencia o container do **MongoDB 7** e do **Backend Express**, isolando-os em uma rede interna (`chat-network`) e garantindo a persistência de dados através de volumes.

---

## Testando a Aplicação

1. Certifique-se de que os containers do Docker estão rodando (`docker ps`).
2. Acesse **http://localhost:3000**.
3. Registre um novo usuário.
4. Faça login com o novo usuário.
5. **Dica**: Abra uma janela anônima para registrar um segundo usuário e testar o chat em tempo real entre ambos.