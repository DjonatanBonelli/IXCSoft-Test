# Sistema de Chat em Tempo Real

Sistema de chat em tempo real desenvolvido com Node.js/Express no backend e Next.js no frontend, utilizando WebSockets (Socket.IO) para comunicação em tempo real e MongoDB para persistência de dados.

## 🚀 Funcionalidades

- ✅ Autenticação com JWT (cookies httpOnly)
- ✅ Chat em tempo real via WebSockets
- ✅ Armazenamento de mensagens no MongoDB
- ✅ Notificações de novas mensagens
- ✅ Lista de usuários online/offline
- ✅ Suporte a Docker

## 📋 Pré-requisitos

- Node.js 20+ e npm
- MongoDB (ou use Docker Compose)
- Docker e Docker Compose (opcional, para execução via containers)

## 🛠️ Instalação e Configuração

### Opção 1: Instalação Local (Sem Docker)

#### Backend

1. Navegue até a pasta do backend:
```bash
cd backend
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente. Crie um arquivo `.env` na pasta `backend`:
```env
PORT=3001
MONGO_URI=mongodb://127.0.0.1:27017/chat-app
JWT_SECRET=sua-chave-secreta-aqui
FRONTEND_URL=http://localhost:3000
```

4. Certifique-se de que o MongoDB está rodando na porta 27017.

5. Inicie o servidor:
```bash
# Modo desenvolvimento (com hot reload)
npm run dev

# Modo produção
npm start
```

O backend estará disponível em `http://localhost:3001`

#### Frontend

1. Navegue até a pasta do frontend:
```bash
cd frontend
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente. Crie um arquivo `.env.local` na pasta `frontend`:
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

4. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

O frontend estará disponível em `http://localhost:3000`

### Opção 2: Execução com Docker (Recomendado)

#### Pré-requisitos
- Docker instalado
- Docker Compose instalado

#### Passos

1. Configure as variáveis de ambiente. Crie um arquivo `.env` na raiz do projeto:
```env
JWT_SECRET=sua-chave-secreta-aqui
FRONTEND_URL=http://localhost:3000
```

2. Execute o Docker Compose:
```bash
docker-compose up -d
```

Isso irá:
- Subir o MongoDB na porta 27017
- Construir e iniciar o backend na porta 3001
- Criar uma rede Docker para comunicação entre os serviços

3. Para ver os logs:
```bash
docker-compose logs -f
```

4. Para parar os containers:
```bash
docker-compose down
```

5. Para parar e remover volumes (apaga dados do MongoDB):
```bash
docker-compose down -v
```

#### Comandos úteis do Docker

```bash
# Reconstruir as imagens
docker-compose build

# Reiniciar os serviços
docker-compose restart

# Ver status dos containers
docker-compose ps

# Executar comandos dentro do container do backend
docker-compose exec backend sh

# Ver logs apenas do backend
docker-compose logs -f backend

# Ver logs apenas do MongoDB
docker-compose logs -f mongodb
```

## 📁 Estrutura do Projeto

```
.
├── backend/                 # Backend Node.js/Express
│   ├── src/
│   │   ├── app.ts          # Configuração do Express
│   │   ├── server.ts       # Servidor HTTP e Socket.IO
│   │   ├── config/         # Configurações (DB, etc)
│   │   ├── models/         # Modelos Mongoose
│   │   ├── routes/         # Rotas da API
│   │   ├── services/       # Lógica de negócio
│   │   └── sockets/        # Handlers do Socket.IO
│   ├── Dockerfile          # Dockerfile do backend
│   └── package.json
├── frontend/               # Frontend Next.js
│   ├── app/                # App Router do Next.js
│   ├── components/         # Componentes React
│   └── lib/                # Utilitários e helpers
├── docker-compose.yml      # Configuração Docker Compose
└── README.md
```

## 🔧 Variáveis de Ambiente

### Backend

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `PORT` | Porta do servidor | `3001` |
| `MONGO_URI` | URI de conexão do MongoDB | `mongodb://127.0.0.1:27017/chat-app` |
| `JWT_SECRET` | Chave secreta para JWT | **Obrigatório** |
| `FRONTEND_URL` | URL do frontend para CORS | `http://localhost:3000` |

### Frontend

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `NEXT_PUBLIC_BACKEND_URL` | URL do backend | `http://localhost:3001` |

## 🐳 Docker

### Dockerfile

O Dockerfile do backend está localizado em `backend/Dockerfile` e utiliza:
- Node.js 20 Alpine (imagem leve)
- Instala apenas dependências de produção
- Expõe a porta 3001

### Docker Compose

O arquivo `docker-compose.yml` na raiz do projeto configura:
- **mongodb**: Container MongoDB na porta 27017
- **backend**: Container da aplicação Node.js na porta 3001
- Volume persistente para dados do MongoDB
- Rede Docker para comunicação entre serviços

### Desenvolvimento com Docker

Para desenvolvimento com hot reload, você pode modificar o `docker-compose.yml` para montar o código como volume:

```yaml
volumes:
  - ./backend:/app
  - /app/node_modules
```

E usar `npm run dev` no Dockerfile ou via comando.

## 📡 API Endpoints

### Autenticação
- `POST /api/login` - Login de usuário
- `POST /api/register` - Registro de novo usuário
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Obter dados do usuário autenticado
- `GET /api/auth/socket-token` - Obter token para Socket.IO

### Mensagens
- `GET /api/messages/:otherUserId` - Buscar mensagens entre usuários
- `GET /api/messages/unread/count` - Contar mensagens não lidas

### Usuários
- `GET /api/users` - Listar todos os usuários

## 🔌 WebSocket Events

### Cliente → Servidor
- `message:send` - Enviar mensagem
- `message:read` - Marcar mensagem como lida
- `typing:start` - Indicar que está digitando
- `typing:stop` - Parar de indicar digitação

### Servidor → Cliente
- `message:receive` - Nova mensagem recebida
- `message:sent` - Confirmação de mensagem enviada
- `message:error` - Erro ao enviar mensagem
- `notification:new_message` - Notificação de nova mensagem
- `user:online` - Usuário ficou online
- `user:offline` - Usuário ficou offline
- `users:online` - Lista de IDs de usuários online

## 🧪 Testando a Aplicação

1. Inicie o backend e frontend (ou use Docker Compose)
2. Acesse `http://localhost:3000`
3. Registre um novo usuário ou faça login
4. Abra duas abas/janelas diferentes com usuários diferentes
5. Envie mensagens entre os usuários para testar o chat em tempo real

## 🐛 Troubleshooting

### Problemas com Docker

**Erro: Porta já em uso**
- Verifique se há outros serviços usando as portas 3001 ou 27017
- Pare os containers: `docker-compose down`
- Altere as portas no `docker-compose.yml` se necessário

**Erro: MongoDB não conecta**
- Verifique se o serviço `mongodb` está rodando: `docker-compose ps`
- Verifique os logs: `docker-compose logs mongodb`
- Certifique-se de que a variável `MONGO_URI` está correta

**Erro: Backend não inicia**
- Verifique os logs: `docker-compose logs backend`
- Certifique-se de que todas as variáveis de ambiente estão configuradas
- Reconstrua a imagem: `docker-compose build --no-cache backend`

### Problemas com Socket.IO

**Conexão não estabelecida**
- Verifique se o token JWT está sendo enviado corretamente
- Verifique os logs do backend para erros de autenticação
- Certifique-se de que o CORS está configurado corretamente

## 📝 Notas

- O JWT é armazenado em cookie httpOnly para segurança
- As mensagens são persistidas no MongoDB
- O status online/offline é atualizado em tempo real via WebSockets
- O sistema suporta múltiplos usuários simultâneos

## 📄 Licença

Este projeto é privado.
