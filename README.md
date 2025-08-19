# 🔥 Ping - Messenger Seguro

Um aplicativo de mensagens focado em **segurança e privacidade**, inspirado no Telegram mas com funcionalidades únicas de proteção.

## 🚀 Funcionalidades Principais

### 🔒 Segurança Total
- **Autenticação por telefone** com verificação SMS
- **Números sempre ocultos** - outros usuários nunca veem seu telefone
- **Criptografia ponta-a-ponta** em todas as mensagens
- **Auto-exclusão de mensagens** configurável
- **Rotação automática de VPN** para comunicação segura

### 🔥 Sistema de Ping Único
- **Conexão apenas via Ping** - não é possível adicionar contatos por telefone
- **Pings de uso único** - cada código só funciona uma vez
- **Expiração automática** - pings expiram em 24 horas
- **Compartilhamento seguro** - códigos únicos para cada conexão

### 💬 Mensagens Inteligentes
- **Exclusão real** - mensagens são realmente removidas do servidor
- **Indicadores de segurança** - visualização do status de criptografia
- **Auto-destruição** - mensagens se autodestroem após período configurado
- **Interface moderna** - design clean e intuitivo

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js** + Express
- **Socket.IO** para comunicação em tempo real
- **MongoDB** com Mongoose
- **JWT** para autenticação
- **Twilio** para SMS
- **Crypto** para criptografia

### Frontend
- **React** + TypeScript
- **Material-UI** para interface moderna
- **Socket.IO Client** para tempo real
- **Axios** para requisições HTTP

## 📦 Instalação e Configuração

### 1. Clonar e Instalar Dependências
\`\`\`bash
# Instalar dependências do servidor e cliente
npm run install-all
\`\`\`

### 2. Configuração do Ambiente
\`\`\`bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar variáveis de ambiente
nano .env
\`\`\`

### 3. Configurar Twilio (SMS)
1. Criar conta no [Twilio](https://www.twilio.com/)
2. Obter Account SID, Auth Token e número de telefone
3. Adicionar as credenciais no arquivo `.env`

### 4. Configurar MongoDB
\`\`\`bash
# Instalar MongoDB localmente ou usar MongoDB Atlas
# Atualizar MONGODB_URI no .env
\`\`\`

### 5. Executar a Aplicação
\`\`\`bash
# Desenvolvimento (servidor + cliente)
npm run dev

# Ou executar separadamente:
npm run server  # Backend na porta 3001
npm run client  # Frontend na porta 3000
\`\`\`

## 🔧 Scripts Disponíveis

- \`npm run dev\` - Executar em modo desenvolvimento
- \`npm run server\` - Apenas backend
- \`npm run client\` - Apenas frontend
- \`npm run build\` - Build para produção
- \`npm run install-all\` - Instalar todas as dependências

## 🔐 Funcionalidades de Segurança

### Sistema de Ping
1. **Gerar Ping**: Cria código único válido por 24h
2. **Compartilhar**: Enviar código apenas para pessoa desejada
3. **Usar Ping**: Conectar usando código recebido
4. **Auto-invalidação**: Ping se torna inválido após primeiro uso

### Criptografia
- Todas as mensagens são criptografadas antes de salvar
- Chaves únicas por mensagem
- Descriptografia apenas no cliente
- Conteúdo nunca fica exposto no servidor

### Auto-Exclusão
- Mensagens são automaticamente excluídas após período configurado
- Exclusão real do banco de dados
- Configurável por chat (padrão: 7 dias)

### VPN e Anonimato
- Rotação automática entre VPNs gratuitas
- IPs diferentes para cada sessão
- Números de telefone sempre ocultos
- Impossível rastrear por telefone

## 🎯 Como Usar

### 1. Registro/Login
1. Digite seu número de telefone
2. Receba código SMS
3. Verifique o código
4. Configure username e nome (novos usuários)

### 2. Adicionar Contatos
1. Clique no botão "+" 
2. Gere um novo Ping
3. Compartilhe o código com a pessoa
4. A pessoa usa o código para se conectar
5. Vocês se tornam contatos automaticamente

### 3. Conversar
1. Selecione o chat na lista
2. Digite mensagens normalmente
3. Todas as mensagens são criptografadas
4. Mensagens são auto-excluídas conforme configurado

## ⚠️ Avisos Importantes

- **Pings são únicos**: Cada código só funciona uma vez
- **Números ocultos**: Impossível descobrir telefone de outros usuários
- **Mensagens temporárias**: Auto-exclusão ativada por padrão
- **Segurança máxima**: Todas as comunicações são criptografadas

## 🔄 Scripts de Manutenção

### Limpeza Automática
\`\`\`bash
# Executar limpeza manual
node server/scripts/cleanup.js

# Configurar cron job para limpeza automática (recomendado a cada hora)
0 * * * * cd /path/to/ping && node server/scripts/cleanup.js
\`\`\`

## 📱 Recursos Móveis

- Interface responsiva
- PWA (Progressive Web App)
- Notificações push (em desenvolvimento)
- Instalação como app nativo

## 🛡️ Política de Privacidade

- **Zero logs**: Não armazenamos logs de conversas
- **Dados mínimos**: Apenas o essencial para funcionamento
- **Criptografia total**: Impossível ler mensagens no servidor
- **Auto-limpeza**: Dados são automaticamente removidos

## 🚀 Próximas Funcionalidades

- [ ] Chamadas de voz criptografadas
- [ ] Compartilhamento de arquivos seguro
- [ ] Grupos com Pings
- [ ] Notificações push
- [ ] App móvel nativo
- [ ] Integração com mais VPNs

---

**🔥 Ping - Onde a privacidade é prioridade!**