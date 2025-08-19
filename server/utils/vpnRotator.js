const fetch = require('node-fetch');

// Lista de VPNs gratuitas e suas APIs
const FREE_VPN_APIS = [
  {
    name: 'ProtonVPN',
    endpoint: 'https://api.protonvpn.ch/vpn/config',
    type: 'free'
  },
  {
    name: 'Windscribe',
    endpoint: 'https://api.windscribe.com/serverlist',
    type: 'free'
  },
  {
    name: 'TunnelBear',
    endpoint: 'https://api.tunnelbear.com/servers',
    type: 'free'
  }
];

// Simulação de rotação de VPN (em produção, integrar com VPNs reais)
class VPNRotator {
  constructor() {
    this.currentVPNIndex = 0;
    this.connectionHistory = [];
  }
  
  async getRandomVPN() {
    try {
      // Rotacionar entre VPNs disponíveis
      const vpn = FREE_VPN_APIS[this.currentVPNIndex];
      this.currentVPNIndex = (this.currentVPNIndex + 1) % FREE_VPN_APIS.length;
      
      // Log da rotação (em produção, implementar conexão real)
      console.log(`🔥 Rotacionando para VPN: ${vpn.name}`);
      
      // Simular latência de conexão
      await new Promise(resolve => setTimeout(resolve, Math.random() * 1000));
      
      // Registrar conexão
      this.connectionHistory.push({
        vpnName: vpn.name,
        connectedAt: new Date(),
        endpoint: vpn.endpoint
      });
      
      // Manter apenas últimas 100 conexões
      if (this.connectionHistory.length > 100) {
        this.connectionHistory = this.connectionHistory.slice(-100);
      }
      
      return {
        vpnName: vpn.name,
        connected: true,
        ip: this.generateRandomIP(),
        location: this.getRandomLocation()
      };
      
    } catch (error) {
      console.error('Erro na rotação de VPN:', error);
      return {
        vpnName: 'Direct',
        connected: false,
        ip: 'local',
        location: 'Unknown'
      };
    }
  }
  
  generateRandomIP() {
    return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  }
  
  getRandomLocation() {
    const locations = [
      'Netherlands', 'Switzerland', 'Iceland', 'Germany', 
      'Sweden', 'Norway', 'Canada', 'Singapore'
    ];
    return locations[Math.floor(Math.random() * locations.length)];
  }
  
  getConnectionHistory() {
    return this.connectionHistory.slice(-10); // Últimas 10 conexões
  }
}

const vpnRotator = new VPNRotator();

// Função para usar em toda a aplicação
const getRandomVPN = () => vpnRotator.getRandomVPN();
const getVPNHistory = () => vpnRotator.getConnectionHistory();

module.exports = { getRandomVPN, getVPNHistory, VPNRotator };