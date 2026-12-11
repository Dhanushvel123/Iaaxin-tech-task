import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  MenuItem, Paper, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Tooltip, Typography,
} from '@mui/material';
import api, { getErrorMessage } from '../api/axios';
import { useAuth } from '../context/AuthContext';

const emptyForm = { title: '', lead: '', assignedTo: '', dueDate: '' };

const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    api
      .get('/tasks')
      .then((res) => setTasks(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [reloadKey]);

  useEffect(() => {
    Promise.all([api.get('/leads', { params: { limit: 100 } }), api.get('/users')])
      .then(([leadsRes, usersRes]) => {
        setLeads(leadsRes.data.data);
        setUsers(usersRes.data);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const markDone = async (taskId) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: 'Completed' });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const openDialog = () => {
    setForm({ ...emptyForm, assignedTo: user.id }); // assign to myself by default
    setFormError('');
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.lead || !form.assignedTo || !form.dueDate) {
      setFormError('Please fill in all the fields');
      return;
    }
    try {
      await api.post('/tasks', form);
      setDialogOpen(false);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <>
      <Stack direction="row" sx={{ mb: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>Tasks</Typography>
        <Button variant="contained" onClick={openDialog}>+ Add Task</Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Lead</TableCell>
              <TableCell>Assigned To</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tasks.map((task) => {
              const isMine = task.assignedTo?._id === user.id;
              return (
                <TableRow key={task._id}>
                  <TableCell>{task.title}</TableCell>
                  <TableCell>{task.lead?.name || '(deleted lead)'}</TableCell>
                  <TableCell>{task.assignedTo?.name}</TableCell>
                  <TableCell>{formatDate(task.dueDate)}</TableCell>
                  <TableCell>{task.status}</TableCell>
                  <TableCell align="right">
                    {task.status === 'Pending' && (
                      <Tooltip title={isMine ? '' : 'Only the assigned user can mark this done'}>
                        {/* span lets the tooltip work on a disabled button */}
                        <span>
                          <Button size="small" disabled={!isMine} onClick={() => markDone(task._id)}>
                            Done
                          </Button>
                        </span>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {tasks.length === 0 && (
              <TableRow><TableCell colSpan={6} align="center">No tasks yet</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Add Task</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField label="Title" name="title" value={form.title} onChange={handleChange} required />
            <TextField select label="Lead" name="lead" value={form.lead} onChange={handleChange} required>
              {leads.map((l) => <MenuItem key={l._id} value={l._id}>{l.name}</MenuItem>)}
            </TextField>
            <TextField select label="Assign To" name="assignedTo" value={form.assignedTo} onChange={handleChange} required>
              {users.map((u) => <MenuItem key={u._id} value={u._id}>{u.name}</MenuItem>)}
            </TextField>
            <TextField
              label="Due Date" name="dueDate" type="date" value={form.dueDate}
              onChange={handleChange} InputLabelProps={{ shrink: true }} required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>Save</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}