const cron = require('node-cron');
const cleanup = require('../scripts/cleanup');

// Executar limpeza automática a cada hora
cron.schedule('0 * * * *', async () => {
  console.log('🔥 Iniciando limpeza automática...');
  await cleanup();
}, {
  scheduled: true,
  timezone: "America/Sao_Paulo"
});

console.log('⏰ Limpeza automática configurada (a cada hora)');