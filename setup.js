const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🔥 Configurando Ping Messenger...\n');

// Gerar chaves seguras
const jwtSecret = crypto.randomBytes(64).toString('hex');
const encryptionKey = crypto.randomBytes(32).toString('hex');
const pingSecret = crypto.randomBytes(32).toString('hex');

// Ler arquivo .env
let envContent = fs.readFileSync('.env', 'utf8');

// Substituir chaves de desenvolvimento por chaves seguras
envContent = envContent.replace(
  'JWT_SECRET=ping_super_secret_jwt_key_development_only_change_in_production',
  `JWT_SECRET=${jwtSecret}`
);

envContent = envContent.replace(
  'ENCRYPTION_KEY=ping_encryption_key_32_chars_long',
  `ENCRYPTION_KEY=${encryptionKey}`
);

envContent = envContent.replace(
  'PING_SECRET=ping_generation_secret_key_here',
  `PING_SECRET=${pingSecret}`
);

// Salvar arquivo .env atualizado
fs.writeFileSync('.env', envContent);

console.log('✅ Chaves de segurança geradas');
console.log('✅ Arquivo .env configurado');

// Verificar se MongoDB está instalado
console.log('\n📋 Próximos passos:');
console.log('1. Instale o MongoDB: https://www.mongodb.com/try/download/community');
console.log('2. Configure suas credenciais do Twilio no arquivo .env');
console.log('3. Execute: npm run dev');

console.log('\n🔧 Configuração do Twilio:');
console.log('1. Crie uma conta em: https://www.twilio.com/');
console.log('2. Obtenha Account SID, Auth Token e número de telefone');
console.log('3. Substitua as variáveis TWILIO_* no arquivo .env');

console.log('\n🔥 Para iniciar em modo desenvolvimento (sem SMS):');
console.log('npm run dev');

console.log('\n🚀 Ping Messenger configurado com sucesso!');