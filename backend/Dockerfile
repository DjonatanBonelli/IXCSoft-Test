# Dockerfile para o backend Node.js
FROM node:20-alpine

# Instalar dumb-init para gerenciar processos corretamente
RUN apk add --no-cache dumb-init

# Definir diretório de trabalho
WORKDIR /app

# Copiar arquivos de dependências
COPY package*.json ./

# Instalar todas as dependências (incluindo devDependencies para TypeScript/tsx)
RUN npm ci

# Copiar código fonte
COPY . .

# Expor porta da aplicação
EXPOSE 3001

# Usar dumb-init para gerenciar processos corretamente
ENTRYPOINT ["dumb-init", "--"]

# Comando para iniciar a aplicação
CMD ["npm", "start"]

