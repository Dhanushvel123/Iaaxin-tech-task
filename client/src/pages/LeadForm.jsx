import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, CircularProgress, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import api, { getErrorMessage } from '../api/axios';
import { LEAD_STATUSES } from '../constants';

export default function LeadForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', email: '', phone: '', status: 'New', assignedTo: '', company: '',
  });
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const requests = [api.get('/users'), api.get('/companies', { params: { limit: 100 } })];
    if (isEdit) requests.push(api.get(`/leads/${id}`));

    Promise.all(requests)
      .then(([usersRes, companiesRes, leadRes]) => {
        setUsers(usersRes.data);
        setCompanies(companiesRes.data.data);
        if (leadRes) {
          const lead = leadRes.data;
          setForm({
            name: lead.name,
            email: lead.email,
            phone: lead.phone || '',
            status: lead.status,
            assignedTo: lead.assignedTo?._id || '',
            company: lead.company?._id || '',
          });
        }
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim()) {
      setError('Name and email are required');
      return;
    }

    setSaving(true);
    try {
      if (isEdit) await api.put(`/leads/${id}`, form);
      else await api.post('/leads', form);
      navigate('/leads');
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <CircularProgress />;

  return (
    <Paper sx={{ p: 3, maxWidth: 520 }}>
      <Typography variant="h5" gutterBottom>{isEdit ? 'Edit Lead' : 'Add Lead'}</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <form onSubmit={handleSubmit}>
        <Stack spacing={2}>
          <TextField label="Name" name="name" value={form.name} onChange={handleChange} required />
          <TextField label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
          <TextField label="Phone" name="phone" value={form.phone} onChange={handleChange} />

          <TextField select label="Status" name="status" value={form.status} onChange={handleChange}>
            {LEAD_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>

          <TextField select label="Assigned To" name="assignedTo" value={form.assignedTo} onChange={handleChange}>
            <MenuItem value="">Me (default)</MenuItem>
            {users.map((u) => <MenuItem key={u._id} value={u._id}>{u.name}</MenuItem>)}
          </TextField>

          <TextField select label="Company" name="company" value={form.company} onChange={handleChange}>
            <MenuItem value="">None</MenuItem>
            {companies.map((c) => <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>)}
          </TextField>

          <Stack direction="row" spacing={2}>
            <Button type="submit" variant="contained" disabled={saving}>Save</Button>
            <Button onClick={() => navigate('/leads')}>Cancel</Button>
          </Stack>
        </Stack>
      </form>
    </Paper>
  );
}