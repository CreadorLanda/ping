# 🔥 Ping Messenger - Guia de Desenvolvimento

## 🚀 Início Rápido

### 1. Configuração Inicial
\`\`\`bash
# Executar configuração automática
node setup.js

# Ou configurar manualmente:
cp .env.example .env
# Editar .env com suas configurações
\`\`\`

### 2. Desenvolvimento Local (SEM SMS)
\`\`\`bash
# Iniciar tudo de uma vez
./start.sh

# Ou iniciar separadamente:
npm run server  # Backend na porta 3001
npm run client  # Frontend na porta 3000
\`\`\`

### 3. Com SMS (Twilio configurado)
1. Configure as variáveis Twilio no `.env`
2. Execute `npm run dev`

## 🔧 Estrutura do Projeto

\`\`\`
ping-messenger/
├── server/                 # Backend Node.js
│   ├── index.js           # Servidor principal
│   ├── models/            # Modelos MongoDB
│   ├── routes/            # Rotas da API
│   ├── handlers/          # Handlers Socket.IO
│   ├── middleware/        # Middlewares
│   ├── utils/             # Utilitários
│   ├── scripts/           # Scripts de manutenção
│   └── cron/              # Jobs automáticos
├── client/                # Frontend React
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   ├── contexts/      # Context API
│   │   ├── pages/         # Páginas
│   │   └── utils/         # Utilitários
│   └── public/
├── .env                   # Variáveis de ambiente
└── package.json          # Dependências principais
\`\`\`

## 🔐 Funcionalidades Implementadas

### ✅ Sistema de Autenticação
- [x] Verificação por SMS via Twilio
- [x] JWT para sessões
- [x] Números de telefone sempre ocultos
- [x] Rate limiting para segurança

### ✅ Sistema de Ping
- [x] Geração de códigos únicos
- [x] Uso único por ping
- [x] Expiração automática (24h)
- [x] Invalidação após uso

### ✅ Mensagens Seguras
- [x] Criptografia ponta-a-ponta
- [x] Auto-exclusão configurável
- [x] Exclusão real do banco de dados
- [x] Comunicação em tempo real

### ✅ Interface Moderna
- [x] Design responsivo
- [x] Tema escuro
- [x] Indicadores de status
- [x] Animações suaves

### ✅ Segurança Avançada
- [x] Rotação de VPN simulada
- [x] Helmet para proteção HTTP
- [x] CORS configurado
- [x] Limpeza automática de dados

## 🧪 Testando o Sistema

### Teste Local (Desenvolvimento)
1. Execute `npm run dev`
2. Abra `http://localhost:3000`
3. Use qualquer número de telefone
4. O código de verificação aparecerá no console do servidor
5. Teste a geração e uso de pings

### Fluxo de Teste Completo
1. **Usuário A**: Registra-se com telefone
2. **Usuário A**: Gera um Ping
3. **Usuário A**: Compartilha código com Usuário B
4. **Usuário B**: Registra-se com outro telefone
5. **Usuário B**: Usa o Ping do Usuário A
6. **Resultado**: Ambos se tornam contatos e podem conversar

## 🔧 Configurações Importantes

### MongoDB
\`\`\`bash
# Instalar MongoDB localmente
# Ubuntu/Debian:
sudo apt-get install mongodb

# macOS:
brew install mongodb-community

# Ou usar MongoDB Atlas (cloud)
\`\`\`

### Twilio (SMS)
1. Criar conta em https://www.twilio.com/
2. Obter credenciais:
   - Account SID
   - Auth Token  
   - Número de telefone
3. Configurar no `.env`

### VPNs (Produção)
- Integrar com APIs de VPN reais
- Configurar rotação automática
- Implementar failover

## 🐛 Debugging

### Logs Importantes
- `🔥 Usuário conectado`: Socket.IO connection
- `🔥 Ping gerado`: Novo ping criado
- `🔥 Rotacionando para VPN`: Mudança de VPN
- `🗑️  X mensagens auto-excluídas`: Limpeza automática

### Problemas Comuns
1. **MongoDB não conecta**: Verificar se está rodando
2. **SMS não envia**: Verificar credenciais Twilio
3. **Socket não conecta**: Verificar CORS e porta
4. **Mensagens não chegam**: Verificar autenticação

## 🚀 Deploy em Produção

### Variáveis de Ambiente Críticas
\`\`\`bash
NODE_ENV=production
JWT_SECRET=<chave-super-segura>
MONGODB_URI=<mongodb-atlas-ou-servidor>
TWILIO_ACCOUNT_SID=<twilio-sid>
TWILIO_AUTH_TOKEN=<twilio-token>
TWILIO_PHONE_NUMBER=<numero-twilio>
\`\`\`

### Checklist de Segurança
- [ ] Chaves JWT fortes (64+ caracteres)
- [ ] HTTPS configurado
- [ ] MongoDB com autenticação
- [ ] Rate limiting ativo
- [ ] Logs de segurança
- [ ] Backup automático
- [ ] VPN real configurada

## 📱 Funcionalidades Futuras

### Próximas Implementações
- [ ] Chamadas de voz criptografadas
- [ ] Compartilhamento de arquivos
- [ ] Grupos com Pings
- [ ] Notificações push
- [ ] App móvel nativo
- [ ] Integração com mais VPNs
- [ ] Backup criptografado
- [ ] Modo offline

### Melhorias de UX
- [ ] Indicador de digitação
- [ ] Prévia de links
- [ ] Temas personalizáveis
- [ ] Atalhos de teclado
- [ ] Busca de mensagens
- [ ] Emojis e stickers

## 🤝 Contribuição

### Padrões de Código
- Use TypeScript no frontend
- Comente funções complexas
- Siga convenções de nomenclatura
- Teste antes de commit

### Estrutura de Commits
\`\`\`
feat: adiciona nova funcionalidade
fix: corrige bug
security: melhoria de segurança
ui: mudança na interface
docs: atualização de documentação
\`\`\`

---

**🔥 Ping - Privacidade em primeiro lugar!**