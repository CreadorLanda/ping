import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Tabs,
  Tab,
  Paper,
  IconButton,
  Alert,
  Chip,
  Divider
} from '@mui/material';
import {
  QrCode,
  Share,
  ContentCopy,
  Add,
  Security,
  Timer,
  Warning
} from '@mui/icons-material';
import { useSocket } from '../contexts/SocketContext';

interface PingModalProps {
  open: boolean;
  onClose: () => void;
}

export default function PingModal({ open, onClose }: PingModalProps) {
  const { generatePing, usePing } = useSocket();
  const [tabValue, setTabValue] = useState(0);
  const [pingCode, setPingCode] = useState('');
  const [inputPingCode, setInputPingCode] = useState('');
  const [generatedPing, setGeneratedPing] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  const handleGeneratePing = async () => {
    setLoading(true);
    setError('');
    
    try {
      generatePing();
      
      // Simular geração (em produção, isso viria do socket)
      setTimeout(() => {
        const newPing = Math.random().toString(36).substring(2, 15);
        setGeneratedPing(newPing);
        setSuccess('🔥 Ping gerado com sucesso!');
        setLoading(false);
      }, 1000);
      
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };
  
  const handleUsePing = () => {
    if (!inputPingCode.trim()) {
      setError('Digite o código do ping');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      usePing(inputPingCode.trim());
      setSuccess('🔥 Tentando conectar...');
      
      // Fechar modal após tentativa
      setTimeout(() => {
        onClose();
        setLoading(false);
      }, 2000);
      
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };
  
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setSuccess('Ping copiado! 📋');
  };
  
  const shareViaWebAPI = async (pingCode: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: '🔥 Ping - Conecte-se comigo!',
          text: `Use este Ping para se conectar comigo no Ping Messenger: ${pingCode}`,
          url: `https://ping.app/connect?ping=${pingCode}`
        });
      } catch (error) {
        copyToClipboard(pingCode);
      }
    } else {
      copyToClipboard(pingCode);
    }
  };
  
  const handleClose = () => {
    setTabValue(0);
    setGeneratedPing(null);
    setInputPingCode('');
    setSuccess('');
    setError('');
    onClose();
  };
  
  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: 'background.paper',
          borderRadius: 3,
          background: 'rgba(26, 26, 26, 0.95)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 107, 53, 0.2)'
        }
      }}
    >
      <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
        <Typography
          variant="h5"
          sx={{
            background: 'linear-gradient(45deg, #FF6B35, #FF8A65)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 700
          }}
        >
          🔥 Ping
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Conecte-se com segurança total
        </Typography>
      </DialogTitle>
      
      <DialogContent>
        <Tabs
          value={tabValue}
          onChange={(_, newValue) => setTabValue(newValue)}
          centered
          sx={{ mb: 3 }}
        >
          <Tab label="Gerar Ping" icon={<Add />} />
          <Tab label="Usar Ping" icon={<QrCode />} />
        </Tabs>
        
        {/* Alertas */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}
        
        {/* Tab 1: Gerar Ping */}
        {tabValue === 0 && (
          <Box>
            <Alert
              severity="warning"
              icon={<Warning />}
              sx={{ mb: 3 }}
            >
              <Typography variant="body2">
                <strong>⚠️ IMPORTANTE:</strong> Cada Ping só pode ser usado UMA vez e expira em 24 horas!
              </Typography>
            </Alert>
            
            {!generatedPing ? (
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Gerar Novo Ping
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Crie um código único para alguém se conectar com você
                </Typography>
                
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleGeneratePing}
                  disabled={loading}
                  startIcon={<Security />}
                  sx={{
                    py: 1.5,
                    px: 4,
                    background: 'linear-gradient(45deg, #FF6B35, #FF8A65)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #E64A19, #FF6B35)',
                    }
                  }}
                >
                  {loading ? 'Gerando...' : 'Gerar Ping 🔥'}
                </Button>
              </Box>
            ) : (
              <Box>
                <Typography variant="h6" sx={{ mb: 2, textAlign: 'center' }}>
                  Seu Ping foi gerado! 🔥
                </Typography>
                
                <Paper
                  elevation={3}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    bgcolor: 'rgba(255, 107, 53, 0.1)',
                    border: '2px solid #FF6B35',
                    borderRadius: 2,
                    mb: 3
                  }}
                >
                  <Typography
                    variant="h4"
                    sx={{
                      fontFamily: 'monospace',
                      fontWeight: 700,
                      color: 'primary.main',
                      letterSpacing: 2,
                      mb: 2
                    }}
                  >
                    {generatedPing}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                    <IconButton
                      onClick={() => copyToClipboard(generatedPing)}
                      sx={{ bgcolor: 'primary.main', color: 'white' }}
                    >
                      <ContentCopy />
                    </IconButton>
                    <IconButton
                      onClick={() => shareViaWebAPI(generatedPing)}
                      sx={{ bgcolor: 'secondary.main', color: 'white' }}
                    >
                      <Share />
                    </IconButton>
                  </Box>
                </Paper>
                
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <Chip
                    icon={<Timer />}
                    label="Expira em 24h"
                    color="warning"
                    variant="outlined"
                    size="small"
                  />
                  <Chip
                    icon={<Security />}
                    label="Uso único"
                    color="error"
                    variant="outlined"
                    size="small"
                  />
                </Box>
                
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                  Compartilhe este código apenas com a pessoa que você quer adicionar.
                  Após o primeiro uso, ele será invalidado automaticamente.
                </Typography>
              </Box>
            )}
          </Box>
        )}
        
        {/* Tab 2: Usar Ping */}
        {tabValue === 1 && (
          <Box>
            <Typography variant="h6" sx={{ mb: 2, textAlign: 'center' }}>
              Conectar via Ping
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
              Digite o código Ping que alguém compartilhou com você
            </Typography>
            
            <TextField
              fullWidth
              label="Código do Ping"
              value={inputPingCode}
              onChange={(e) => setInputPingCode(e.target.value.toUpperCase())}
              placeholder="DIGITE_O_CODIGO_AQUI"
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  fontFamily: 'monospace',
                  fontSize: '1.2rem',
                  textAlign: 'center'
                }
              }}
            />
            
            <Alert severity="info" icon={<Security />} sx={{ mb: 3 }}>
              <Typography variant="body2">
                🔒 Ao usar um Ping, você e o criador se tornarão contatos mútuos.
                Seus números permanecerão sempre ocultos.
              </Typography>
            </Alert>
            
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handleUsePing}
              disabled={loading || !inputPingCode.trim()}
              startIcon={<Add />}
              sx={{
                py: 1.5,
                background: 'linear-gradient(45deg, #2196F3, #64B5F6)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #1976D2, #2196F3)',
                }
              }}
            >
              {loading ? 'Conectando...' : 'Usar Ping 🔥'}
            </Button>
          </Box>
        )}
      </DialogContent>
      
      <DialogActions>
        <Button onClick={handleClose} color="inherit">
          Fechar
        </Button>
      </DialogActions>
    </Dialog>
  );
}