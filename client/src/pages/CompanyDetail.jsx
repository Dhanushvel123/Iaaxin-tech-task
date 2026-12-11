import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  Alert, Button, CircularProgress, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Typography,
} from '@mui/material';
import api, { getErrorMessage } from '../api/axios';

export default function CompanyDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null); // { company, leads }
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/companies/${id}`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return <CircularProgress />;

  const { company, leads } = data;

  return (
    <>
      <Button component={RouterLink} to="/companies" sx={{ mb: 1 }}>&larr; Back to companies</Button>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom>{company.name}</Typography>
        <Typography>Industry: {company.industry || '-'}</Typography>
        <Typography>Location: {company.location || '-'}</Typography>
      </Paper>

      <Typography variant="h6" gutterBottom>Associated Leads</Typography>
      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned To</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leads.map((lead) => (
              <TableRow key={lead._id}>
                <TableCell>{lead.name}</TableCell>
                <TableCell>{lead.email}</TableCell>
                <TableCell>{lead.status}</TableCell>
                <TableCell>{lead.assignedTo?.name || '-'}</TableCell>
              </TableRow>
            ))}
            {leads.length === 0 && (
              <TableRow><TableCell colSpan={4} align="center">No leads linked to this company</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}