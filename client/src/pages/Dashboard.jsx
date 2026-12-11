import { useEffect, useState } from 'react';
import { Alert, CircularProgress, Grid, Paper, Typography } from '@mui/material';
import api, { getErrorMessage } from '../api/axios';

function StatCard({ label, value }) {
  return (
    <Paper sx={{ p: 3, textAlign: 'center' }}>
      <Typography color="text.secondary">{label}</Typography>
      <Typography variant="h3">{value}</Typography>
    </Paper>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then((res) => setStats(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!stats) return <CircularProgress />;

  return (
    <>
      <Typography variant="h5" gutterBottom>Dashboard</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}><StatCard label="Total Leads" value={stats.totalLeads} /></Grid>
        <Grid item xs={12} sm={6}><StatCard label="Qualified Leads" value={stats.qualifiedLeads} /></Grid>
        <Grid item xs={12} sm={6}><StatCard label="Tasks Due Today" value={stats.tasksDueToday} /></Grid>
        <Grid item xs={12} sm={6}><StatCard label="Completed Tasks" value={stats.completedTasks} /></Grid>
      </Grid>
    </>
  );
}