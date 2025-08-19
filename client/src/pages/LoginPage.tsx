import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  Stepper,
  Step,
  StepLabel,
  Fade,
  CircularProgress
} from '@mui/material';
import { Phone, Security, Person, Verified } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const steps = ['Número de Telefone', 'Verificação', 'Perfil'];

export default function LoginPage() {
  const { sendVerificationCode, verifyCode, login } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Dados do formulário
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCodeInput, setVerificationCodeInput] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  
  const handleSendCode = async () => {
    if (!phoneNumber) {
      setError('Digite seu número de telefone');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const result = await sendVerificationCode(phoneNumber);
      setSuccess(result.message);
      setActiveStep(1);
      
      // Se estiver em desenvolvimento, mostrar código
      if (result.devCode) {
        setSuccess(`${result.message} - Código: ${result.devCode}`);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleVerifyCode = async () => {
    if (!verificationCodeInput) {
      setError('Digite o código de verificação');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const result = await verifyCode(
        phoneNumber, 
        verificationCodeInput,
        isNewUser ? username : undefined,
        isNewUser ? displayName : undefined
      );
      
      if (result.token) {
        login(result.token, result.user);
      } else if (result.isNewUser) {
        setIsNewUser(true);
        setActiveStep(2);
        setSuccess('Novo usuário! Complete seu perfil.');
      }
    } catch (err: any) {
      if (err.message.includes('Username e nome')) {
        setIsNewUser(true);
        setActiveStep(2);
        setError('Complete seu perfil para continuar');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };
  
  const handleCompleteProfile = async () => {
    if (!username || !displayName) {
      setError('Username e nome de exibição são obrigatórios');
      return;
    }
    
    if (username.length < 3) {
      setError('Username deve ter pelo menos 3 caracteres');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const result = await verifyCode(phoneNumber, verificationCodeInput, username, displayName);
      login(result.token, result.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const formatPhoneNumber = (value: string) => {
    // Remover caracteres não numéricos
    const numbers = value.replace(/\D/g, '');
    
    // Aplicar máscara brasileira
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '+55 ($1) $2-$3');
    }
    return value;
  };
  
  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0A0A0A 0%, #1A1A1A 50%, #2A1A0A 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2
      }}
    >
      <Paper
        elevation={24}
        sx={{
          p: 4,
          maxWidth: 450,
          width: '100%',
          background: 'rgba(26, 26, 26, 0.95)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 107, 53, 0.1)'
        }}
      >
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography
            variant="h3"
            sx={{
              background: 'linear-gradient(45deg, #FF6B35, #FF8A65)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontWeight: 800,
              mb: 1
            }}
          >
            🔥 Ping
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Messenger Seguro
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Conecte-se com segurança total
          </Typography>
        </Box>
        
        {/* Stepper */}
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
        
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
        
        {/* Etapa 1: Número de Telefone */}
        {activeStep === 0 && (
          <Fade in timeout={500}>
            <Box>
              <TextField
                fullWidth
                label="Número de Telefone"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(formatPhoneNumber(e.target.value))}
                placeholder="+55 (11) 99999-9999"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Phone color="primary" />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 3 }}
              />
              
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleSendCode}
                disabled={loading || !phoneNumber}
                startIcon={loading ? <CircularProgress size={20} /> : <Security />}
                sx={{
                  py: 1.5,
                  background: 'linear-gradient(45deg, #FF6B35, #FF8A65)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #E64A19, #FF6B35)',
                  }
                }}
              >
                {loading ? 'Enviando...' : 'Enviar Código 🔥'}
              </Button>
              
              <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block', textAlign: 'center' }}>
                Seu número ficará sempre oculto para outros usuários
              </Typography>
            </Box>
          </Fade>
        )}
        
        {/* Etapa 2: Verificação */}
        {activeStep === 1 && (
          <Fade in timeout={500}>
            <Box>
              <TextField
                fullWidth
                label="Código de Verificação"
                value={verificationCodeInput}
                onChange={(e) => setVerificationCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                inputProps={{ maxLength: 6, style: { textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem' } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Verified color="primary" />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 3 }}
              />
              
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleVerifyCode}
                disabled={loading || verificationCodeInput.length !== 6}
                startIcon={loading ? <CircularProgress size={20} /> : <Security />}
                sx={{
                  py: 1.5,
                  background: 'linear-gradient(45deg, #FF6B35, #FF8A65)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #E64A19, #FF6B35)',
                  }
                }}
              >
                {loading ? 'Verificando...' : 'Verificar Código'}
              </Button>
              
              <Button
                fullWidth
                variant="text"
                onClick={() => setActiveStep(0)}
                sx={{ mt: 2 }}
              >
                Voltar
              </Button>
            </Box>
          </Fade>
        )}
        
        {/* Etapa 3: Perfil (apenas para novos usuários) */}
        {activeStep === 2 && isNewUser && (
          <Fade in timeout={500}>
            <Box>
              <TextField
                fullWidth
                label="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                placeholder="meuusername"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      @
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
                helperText="Apenas letras minúsculas, números e underscore"
              />
              
              <TextField
                fullWidth
                label="Nome de Exibição"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Meu Nome"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person color="primary" />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 3 }}
                helperText="Nome que outros usuários verão"
              />
              
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleCompleteProfile}
                disabled={loading || !username || !displayName}
                startIcon={loading ? <CircularProgress size={20} /> : <Security />}
                sx={{
                  py: 1.5,
                  background: 'linear-gradient(45deg, #FF6B35, #FF8A65)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #E64A19, #FF6B35)',
                  }
                }}
              >
                {loading ? 'Criando Conta...' : 'Entrar no Ping 🔥'}
              </Button>
              
              <Button
                fullWidth
                variant="text"
                onClick={() => setActiveStep(1)}
                sx={{ mt: 2 }}
              >
                Voltar
              </Button>
            </Box>
          </Fade>
        )}
        
        {/* Footer */}
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            🔒 Comunicação 100% criptografada
          </Typography>
          <br />
          <Typography variant="caption" color="text.secondary">
            🔥 Conecte-se apenas via Ping único
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}