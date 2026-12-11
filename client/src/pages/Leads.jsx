import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogContentText,
  DialogTitle, IconButton, MenuItem, Paper, Select, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TablePagination, TableRow, TextField,
  Typography,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { LEAD_STATUSES } from '../constants';

export default function Leads() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');

  // MUI's pagination starts at page 0, our API starts at page 1 - remember to add 1 below.
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState(''); // the debounced version we actually send
  const [status, setStatus] = useState('');

  const [leadToDelete, setLeadToDelete] = useState(null);
  const [reloadKey, setReloadKey] = useState(0); // bump this to force a refetch

  // Wait a little after the user stops typing before hitting the API,
  // otherwise we'd send a request on every single keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchText);
      setPage(0);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    let cancelled = false; // ignore late responses from outdated requests

    api
      .get('/leads', { params: { page: page + 1, limit: rowsPerPage, search, status } })
      .then((res) => {
        if (cancelled) return;
        setLeads(res.data.data);
        setTotal(res.data.pagination.total);
        setError('');
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)));

    return () => { cancelled = true; };
  }, [page, rowsPerPage, search, status, reloadKey]);

  const handleStatusChange = async (leadId, newStatus) => {
    try {
      await api.patch(`/leads/${leadId}/status`, { status: newStatus });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/leads/${leadToDelete._id}`);
      setLeadToDelete(null);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(getErrorMessage(err));
      setLeadToDelete(null);
    }
  };

  // These mirror the backend rules so we don't show buttons that would just fail.
  // The server is still the real gatekeeper - this is only for a nicer experience.
  const canEdit = (lead) =>
    user.role === 'admin' || lead.createdBy === user.id || lead.assignedTo?._id === user.id;
  const canDelete = (lead) => user.role === 'admin' || lead.createdBy === user.id;

  return (
    <>
      <Typography variant="h5" gutterBottom>Leads</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <TextField
          size="small" label="Search By Name & Email" value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <TextField
          select size="small" label="Status" value={status} sx={{ minWidth: 150 }}
          onChange={(e) => { setStatus(e.target.value); setPage(0); }}
        >
          <MenuItem value="">All</MenuItem>
          {LEAD_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </TextField>
        <Box sx={{ flexGrow: 1 }} />
        <Button variant="contained" onClick={() => navigate('/leads/new')}>+ Add Lead</Button>
      </Stack>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leads.map((lead) => (
              <TableRow key={lead._id} hover>
                <TableCell>{lead.name}</TableCell>
                <TableCell>{lead.email}</TableCell>
                <TableCell>
                  {/* Change the status right from the list */}
                  <Select
                    size="small" variant="standard" value={lead.status}
                    disabled={!canEdit(lead)}
                    onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                  >
                    {LEAD_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Select>
                </TableCell>
                <TableCell>{lead.assignedTo?.name || '-'}</TableCell>
                <TableCell align="right">
                  <IconButton disabled={!canEdit(lead)} onClick={() => navigate(`/leads/${lead._id}/edit`)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton disabled={!canDelete(lead)} color="error" onClick={() => setLeadToDelete(lead)}>
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {leads.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center">No leads found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div" count={total} page={page} rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[5, 10, 25]}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
        />
      </TableContainer>

      <Dialog open={Boolean(leadToDelete)} onClose={() => setLeadToDelete(null)}>
        <DialogTitle>Delete lead?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {leadToDelete?.name} will be removed from the lists.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLeadToDelete(null)}>Cancel</Button>
          <Button color="error" onClick={confirmDelete}>Delete</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}