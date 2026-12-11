import { useState } from 'react';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar, Box, Button, Dialog, DialogActions, DialogContent, DialogContentText,
  DialogTitle, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Toolbar, Typography,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  TaskAlt as TaskAltIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 220;

const menu = [
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
  { label: 'Leads', path: '/leads', icon: <PeopleIcon /> },
  { label: 'Companies', path: '/companies', icon: <BusinessIcon /> },
  { label: 'Tasks', path: '/tasks', icon: <TaskAltIcon /> },
];


export default function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
const [logoutOpen, setLogoutOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }} onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
            MINI CRM
          </Typography>
          <Typography sx={{ mr: 2 }}>{user.name}</Typography>
          <Button color="inherit" onClick={() => setLogoutOpen(true)}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
      >
        <Toolbar /> {/* empty spacer so the menu starts below the top bar */}
        <List>
          {menu.map((item) => (
            <ListItemButton
              key={item.path}
              component={RouterLink}
              to={item.path}
              selected={pathname.startsWith(item.path)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3, minWidth: 0 }}>
        <Toolbar />
        <Outlet />
      </Box>
      <Dialog open={logoutOpen} onClose={() => setLogoutOpen(false)}>
  <DialogTitle>Log out?</DialogTitle>
  <DialogContent>
    <DialogContentText>
      Are you sure you want to log out of Mini CRM?
    </DialogContentText>
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setLogoutOpen(false)}>Cancel</Button>
    <Button color="error" onClick={handleLogout}>Logout</Button>
  </DialogActions>
</Dialog>
    </Box>
  );
}