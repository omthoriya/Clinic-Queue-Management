import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Chip,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Divider,
} from '@mui/material';
import {
  LocalHospital,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children, navItems = [] }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5', display: 'flex', flexDirection: 'column' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'primary.main',
          color: '#ffffff',
          borderBottom: 'none',
        }}
      >
        <Toolbar sx={{ gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }} onClick={() => navigate('/')}>
            <LocalHospital sx={{ color: '#ffffff' }} />
            <Typography variant="h6" fontWeight="bold" sx={{ color: '#ffffff' }}>
              Clinic Queue
            </Typography>
          </Box>

          {user && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip label={user.clinicName || user.clinicCode} size="small" sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.15)', border: 'none' }} />
              <Chip label={user.role} size="small" sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.15)', border: 'none', textTransform: 'capitalize' }} />
            </Box>
          )}

          <Box sx={{ flexGrow: 1 }} />

          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, mr: 2 }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                onClick={() => navigate(item.path)}
                sx={{
                  color: location.pathname === item.path || (item.path !== '/patient' && location.pathname.startsWith(item.path)) ? '#ffffff' : 'rgba(255,255,255,0.7)',
                  fontWeight: location.pathname === item.path || (item.path !== '/patient' && location.pathname.startsWith(item.path)) ? 'bold' : 'normal',
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          <Button 
            variant="contained" 
            onClick={handleLogout} 
            sx={{ 
              bgcolor: 'rgba(255,255,255,0.2)', 
              color: 'white', 
              '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
              boxShadow: 'none',
              px: 3,
            }}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      {/* Main content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        {children}
      </Box>
    </Box>
  );
}
