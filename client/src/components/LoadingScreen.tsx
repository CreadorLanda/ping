import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

export default function LoadingScreen() {
  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #0A0A0A 0%, #1A1A1A 50%, #2A1A0A 100%)',
      }}
    >
      <Typography
        variant="h2"
        sx={{
          background: 'linear-gradient(45deg, #FF6B35, #FF8A65)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 800,
          mb: 3,
          fontSize: { xs: '3rem', md: '4rem' }
        }}
      >
        🔥 Ping
      </Typography>
      
      <CircularProgress
        size={60}
        thickness={4}
        sx={{
          color: '#FF6B35',
          mb: 2
        }}
      />
      
      <Typography variant="h6" color="text.secondary">
        Conectando com segurança...
      </Typography>
    </Box>
  );
}