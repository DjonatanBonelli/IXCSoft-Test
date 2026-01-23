# Fluxo Completo dos Sockets - Documentação Detalhada

Este documento explica em detalhes todo o fluxo de comunicação via WebSockets (Socket.IO) no sistema de chat em tempo real.

## 📋 Índice

1. [Inicialização do Servidor Socket](#1-inicialização-do-servidor-socket)
2. [Conexão do Cliente](#2-conexão-do-cliente)
3. [Autenticação](#3-autenticação)
4. [Registro de Usuário Online](#4-registro-de-usuário-online)
5. [Envio de Mensagens](#5-envio-de-mensagens)
6. [Recebimento de Mensagens](#6-recebimento-de-mensagens)
7. [Presença (Online/Offline)](#7-presença-onlineoffline)
8. [Notificações](#8-notificações)
9. [Desconexão](#9-desconexão)

---

## 1. Inicialização do Servidor Socket

### Backend: `backend/src/server.ts`

```typescript
const server = http.createServer(app);
initSocket(server);  // Inicializa Socket.IO
```

**Fluxo:**
1. O servidor HTTP Express é criado
2. `initSocket()` é chamado passando o servidor HTTP
3. Socket.IO é anexado ao servidor HTTP existente

### Backend: `backend/src/sockets/index.ts` - `initSocket()`

```typescript
export const initSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
    },
  });
  // ...
}
```

**O que acontece:**
- Cria uma instância do Socket.IO Server
- Configura CORS para permitir conexões do frontend
- Habilita `credentials: true` para enviar cookies

**Estrutura criada:**
- `onlineUsers` Map: Armazena mapeamento `userId → socketId`
- Middleware de autenticação configurado
- Handlers de eventos configurados

---

## 2. Conexão do Cliente

### Frontend: `frontend/app/providers/SocketProvider.tsx`

**Fluxo de inicialização:**

1. **Componente monta** → `useEffect` é executado

2. **Obter token JWT:**
   ```typescript
   const token = await getToken();
   ```
   - Chama `GET /api/auth/socket-token`
   - Backend lê o cookie httpOnly `jwt`
   - Retorna o token JWT para o cliente

3. **Criar conexão Socket.IO:**
   ```typescript
   const socketInstance = getSocket(token);
   ```

### Frontend: `frontend/lib/socket/socket.ts` - `getSocket()`

```typescript
socket = io(BACKEND_URL, {
  auth: { token },
  transports: ['websocket', 'polling'],
});
```

**O que acontece:**
- Cria uma instância do cliente Socket.IO
- Envia o token JWT no handshake (`auth: { token }`)
- Tenta primeiro WebSocket, depois polling como fallback
- Estabelece conexão com o servidor

**Handshake HTTP:**
```
GET /socket.io/?EIO=4&transport=websocket
Headers:
  Authorization: (não usado, token vai em auth)
  Cookie: jwt=...
```

---

## 3. Autenticação

### Backend: `backend/src/sockets/index.ts` - Middleware

```typescript
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) {
    return next(new Error('Token não fornecido'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    socket.data.userId = decoded.userId;  // Armazena userId no socket
    next();  // Autoriza conexão
  } catch (error) {
    next(new Error('Token inválido'));  // Rejeita conexão
  }
});
```

**Fluxo:**
1. Cliente envia token no handshake (`auth: { token }`)
2. Servidor extrai token de `socket.handshake.auth.token`
3. Verifica e decodifica o JWT
4. Armazena `userId` em `socket.data.userId`
5. Chama `next()` para autorizar ou `next(error)` para rejeitar

**Se autenticação falhar:**
- Conexão é rejeitada
- Cliente recebe evento `connect_error`
- Socket não é criado

**Se autenticação passar:**
- Prossegue para o evento `connection`

---

## 4. Registro de Usuário Online

### Backend: `backend/src/sockets/index.ts` - Evento `connection`

```typescript
io.on('connection', (socket) => {
  const userId = socket.data.userId;  // Já autenticado

  // 1. Registrar no Map
  onlineUsers.set(userId, socket.id);
  
  // 2. Notificar outros usuários
  socket.broadcast.emit('user:online', userId);

  // 3. Enviar lista de online para o novo usuário
  const onlineUserIds = Array.from(onlineUsers.keys());
  socket.emit('users:online', onlineUserIds);
  
  // 4. Configurar handlers
  chatSocket(io, socket, userId);
  presenceSocket(socket, userId);
});
```

**Fluxo detalhado:**

1. **Registro no Map:**
   ```typescript
   onlineUsers.set(userId, socket.id);
   ```
   - Mapeia `userId` → `socketId`
   - Permite encontrar o socket de um usuário específico

2. **Notificar outros usuários:**
   ```typescript
   socket.broadcast.emit('user:online', userId);
   ```
   - Envia `user:online` para TODOS os outros sockets conectados
   - Não envia para o próprio socket que acabou de conectar

3. **Enviar lista inicial:**
   ```typescript
   socket.emit('users:online', onlineUserIds);
   ```
   - Envia apenas para o NOVO socket
   - Lista todos os userIds que estão online

### Frontend: `frontend/app/chat/page.tsx` - Recebendo eventos

```typescript
socket.on('user:online', (userId: string) => {
  // Atualiza status do usuário para online
  setUsers((prev) =>
    prev.map((user) =>
      user._id === userId ? { ...user, online: true } : user
    )
  );
});

socket.on('users:online', (userIds: string[]) => {
  // Atualiza status de todos os usuários
  setUsers((prev) =>
    prev.map((user) => ({
      ...user,
      online: userIds.includes(user._id),
    }))
  );
});
```

**Resultado:**
- Lista de usuários atualizada em tempo real
- Indicadores visuais (🟢/⚪) atualizados automaticamente

---

## 5. Envio de Mensagens

### Frontend: `frontend/components/chat/ChatWindow.tsx` - `sendMessage()`

```typescript
const sendMessage = async () => {
  if (!text.trim() || !socket || !socket.connected) return;

  socket.emit('message:send', {
    to: toUserId,      // ID do destinatário
    content: text.trim(),
  });
};
```

**Fluxo do cliente:**
1. Usuário digita mensagem e pressiona Enter ou clica "Enviar"
2. Valida se socket está conectado
3. Emite evento `message:send` com payload:
   ```json
   {
     "to": "userId-do-destinatario",
     "content": "Texto da mensagem"
   }
   ```

### Backend: `backend/src/sockets/chat.socket.ts` - Handler `message:send`

```typescript
socket.on('message:send', async (payload: { to: string; content: string }) => {
  const { to, content } = payload;
  const userId = socket.data.userId;  // Remetente (já autenticado)
```

**Fluxo completo no backend:**

#### Passo 1: Validação
```typescript
if (!content || !content.trim()) {
  return socket.emit('message:error', { error: 'Mensagem vazia' });
}
```

#### Passo 2: Persistência no Banco
```typescript
const message = await createMessage({
  from: userId,
  to: to,
  content: content.trim(),
  read: false,
});
```
- Cria documento no MongoDB
- Popula campos `from` e `to` com referências aos usuários
- Retorna mensagem completa com dados populados

#### Passo 3: Preparar Dados
```typescript
const messageData = {
  _id: message._id,
  from: { _id, name, username },
  to: { _id, name, username },
  content: message.content,
  read: message.read,
  createdAt: message.createdAt,
};
```

#### Passo 4: Encontrar Socket do Destinatário
```typescript
const recipientSocketId = onlineUsers.get(to);
```
- Busca no Map `onlineUsers` usando o `userId` do destinatário
- Retorna o `socketId` correspondente

#### Passo 5: Confirmar para Remetente
```typescript
socket.emit('message:sent', messageData);
```
- Envia apenas para o socket do REMETENTE
- Confirma que a mensagem foi processada e salva

#### Passo 6: Enviar para Destinatário (se online)
```typescript
if (recipientSocketId) {
  // Enviar mensagem
  io.to(recipientSocketId).emit('message:receive', messageData);
  
  // Enviar notificação
  io.to(recipientSocketId).emit('notification:new_message', {
    from: { _id, name },
    content: messageData.content,
    conversationId: userId,
  });
}
```

**Detalhes importantes:**
- `io.to(socketId)` envia para um socket específico
- Se destinatário estiver offline, mensagem é salva mas não enviada
- Notificação é enviada mesmo se usuário não estiver na conversa

### Frontend: Recebendo Confirmação

```typescript
socket.on('message:sent', (message: Message) => {
  // Adiciona mensagem à lista local
  setMessages((prev) => [...prev, message]);
  scrollToBottom();
});
```

**Resultado:**
- Mensagem aparece imediatamente na tela do remetente
- Não precisa esperar resposta do servidor

---

## 6. Recebimento de Mensagens

### Backend: Envio para Destinatário

```typescript
io.to(recipientSocketId).emit('message:receive', messageData);
```

**O que acontece:**
- Servidor envia evento `message:receive` para o socket específico
- Payload contém mensagem completa com dados do remetente

### Frontend: `frontend/components/chat/ChatWindow.tsx` - Handler

```typescript
socket.on('message:receive', (message: Message) => {
  // Verificar se é para esta conversa
  if (message.from._id === toUserId || message.to._id === toUserId) {
    setMessages((prev) => {
      // Evitar duplicatas
      if (prev.some(m => m._id === message._id)) {
        return prev;
      }
      return [...prev, message];
    });
    scrollToBottom();
  }
});
```

**Fluxo:**
1. Socket recebe evento `message:receive`
2. Verifica se a mensagem é para a conversa atual
3. Verifica duplicatas (pode acontecer em reconexões)
4. Adiciona mensagem ao estado
5. Faz scroll automático para a última mensagem

**Proteção contra duplicatas:**
- Usa `_id` da mensagem para verificar se já existe
- Importante em caso de reconexão ou múltiplas abas

---

## 7. Presença (Online/Offline)

### Indicador de Digitação

#### Frontend: (Implementação futura)
```typescript
// Quando usuário começa a digitar
socket.emit('typing:start', toUserId);

// Quando para de digitar
socket.emit('typing:stop', toUserId);
```

#### Backend: `backend/src/sockets/presence.socket.ts`

```typescript
socket.on('typing:start', (toUserId: string) => {
  socket.to(toUserId).emit('typing:start', userId);
});

socket.on('typing:stop', (toUserId: string) => {
  socket.to(toUserId).emit('typing:stop', userId);
});
```

**Fluxo:**
1. Usuário A começa a digitar
2. Emite `typing:start` com ID do destinatário
3. Backend reenvia para o socket do destinatário
4. Destinatário vê indicador "Usuário está digitando..."

**Nota:** `socket.to(userId)` não funciona diretamente - precisa usar `socketId`. Esta implementação precisa ser corrigida.

---

## 8. Notificações

### Backend: Envio de Notificação

```typescript
io.to(recipientSocketId).emit('notification:new_message', {
  from: { _id, name },
  content: messageData.content,
  conversationId: userId,  // ID do remetente
});
```

**Quando é enviada:**
- Sempre que uma mensagem é recebida
- Mesmo se o usuário não estiver na conversa ativa

### Frontend: `frontend/app/chat/page.tsx`

```typescript
socket.on('notification:new_message', (notificationData: NotificationData) => {
  setNotification(notificationData);
});
```

**Componente de Notificação:**
- Exibe toast/notificação na tela
- Mostra nome do remetente e preview da mensagem
- Desaparece automaticamente após 5 segundos

---

## 9. Desconexão

### Cenários de Desconexão

#### 1. Usuário fecha aba/navegador
- Socket.IO detecta desconexão automaticamente
- Evento `disconnect` é disparado

#### 2. Usuário faz logout
```typescript
disconnectSocket();  // Desconecta manualmente
```

#### 3. Perda de conexão de rede
- Socket.IO tenta reconectar automaticamente
- Emite eventos `disconnect` e depois `connect`

### Backend: Handler de Desconexão

```typescript
socket.on('disconnect', () => {
  const userId = socket.data.userId;
  
  // Remover do Map
  onlineUsers.delete(userId);
  
  // Notificar outros usuários
  socket.broadcast.emit('user:offline', userId);
});
```

**Fluxo:**
1. Socket desconecta
2. Remove `userId` do Map `onlineUsers`
3. Notifica todos os outros sockets que o usuário ficou offline
4. Outros usuários veem status atualizado (⚪)

### Frontend: Recebendo Desconexão

```typescript
socket.on('disconnect', () => {
  setConnected(false);
});

socket.on('user:offline', (userId: string) => {
  setUsers((prev) =>
    prev.map((user) =>
      user._id === userId ? { ...user, online: false } : user
    )
  );
});
```

**Reconexão Automática:**
- Socket.IO tenta reconectar automaticamente
- Emite `connect` quando reconecta
- Estado `connected` é atualizado

---

## 🔄 Fluxo Completo: Exemplo Prático

### Cenário: Usuário A envia mensagem para Usuário B

```
1. [Frontend A] Usuário digita "Olá!" e pressiona Enter
   ↓
2. [Frontend A] socket.emit('message:send', { to: 'userIdB', content: 'Olá!' })
   ↓
3. [Backend] Recebe evento 'message:send'
   ↓
4. [Backend] Valida conteúdo (não vazio)
   ↓
5. [Backend] createMessage() → Salva no MongoDB
   ↓
6. [Backend] onlineUsers.get('userIdB') → Obtém socketId de B
   ↓
7. [Backend] socket.emit('message:sent', messageData) → Para A
   ↓
8. [Frontend A] Recebe 'message:sent' → Adiciona à lista local
   ↓
9. [Backend] io.to(socketIdB).emit('message:receive', messageData) → Para B
   ↓
10. [Backend] io.to(socketIdB).emit('notification:new_message', ...) → Para B
   ↓
11. [Frontend B] Recebe 'message:receive' → Adiciona à lista
   ↓
12. [Frontend B] Recebe 'notification:new_message' → Mostra notificação
```

**Tempo total:** < 100ms (dependendo da latência de rede)

---

## 📊 Estrutura de Dados

### Map `onlineUsers`
```typescript
Map<string, string>  // userId → socketId
```

**Exemplo:**
```javascript
{
  "507f1f77bcf86cd799439011": "socket-id-abc123",
  "507f1f77bcf86cd799439012": "socket-id-def456"
}
```

### Objeto Message
```typescript
{
  _id: string;
  from: { _id: string; name: string; username: string };
  to: { _id: string; name: string; username: string };
  content: string;
  read: boolean;
  createdAt: Date;
}
```

---

## 🔐 Segurança

1. **Autenticação obrigatória:** Sem token válido, conexão é rejeitada
2. **Token no handshake:** Token enviado uma vez na conexão
3. **Validação JWT:** Token verificado antes de permitir conexão
4. **userId isolado:** Cada socket só pode enviar como seu próprio userId
5. **CORS configurado:** Apenas frontend autorizado pode conectar

---

## 🐛 Troubleshooting

### Mensagens não aparecem em tempo real

**Possíveis causas:**
1. Socket não está conectado → Verificar `socket.connected`
2. Destinatário não está no Map → Verificar `onlineUsers`
3. Event listeners não configurados → Verificar `useEffect` no ChatWindow
4. Mensagem filtrada por conversa → Verificar lógica de `toUserId`

### Usuário não aparece como online

**Possíveis causas:**
1. Socket não conectou → Verificar logs de autenticação
2. Evento `user:online` não recebido → Verificar listeners
3. Estado não atualizado → Verificar `setUsers`

### Reconexão não funciona

**Solução:**
- Socket.IO reconecta automaticamente
- Verificar se token ainda é válido
- Verificar se `getToken()` ainda retorna token válido

---

## 📝 Resumo dos Eventos

### Cliente → Servidor
- `message:send` - Enviar mensagem
- `message:read` - Marcar como lida
- `typing:start` - Começar a digitar
- `typing:stop` - Parar de digitar

### Servidor → Cliente
- `message:receive` - Nova mensagem recebida
- `message:sent` - Confirmação de envio
- `message:error` - Erro ao enviar
- `notification:new_message` - Notificação de nova mensagem
- `user:online` - Usuário ficou online
- `user:offline` - Usuário ficou offline
- `users:online` - Lista de usuários online
- `connect` - Conexão estabelecida
- `disconnect` - Desconexão
- `connect_error` - Erro de conexão

---

Este documento cobre todo o fluxo de comunicação via WebSockets no sistema. Para dúvidas específicas, consulte o código fonte nos arquivos mencionados.

