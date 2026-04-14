import { useState, useEffect } from 'react';
import {
  Paper, Box, Typography, Chip, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button
} from '@mui/material';
import { Delete } from '@mui/icons-material';

export default function Users() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem('geo_users');
    if (stored) setUsers(JSON.parse(stored));
  }, []);

  const deleteUser = (id) => {
    const updated = users.filter((u) => u.id !== id);
    setUsers(updated);
    localStorage.setItem('geo_users', JSON.stringify(updated));
  };

  return (
    <Paper variant="outlined">
      <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Registered Users</Typography>
        <Chip label={`${users.length} Users`} size="small" color="primary" variant="outlined" />
      </Box>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Joined</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id} hover>
                <TableCell sx={{ fontWeight: 600 }}>{u.name}</TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>{u.email}</TableCell>
                <TableCell><Chip label={u.role} size="small" color="primary" variant="outlined" /></TableCell>
                <TableCell sx={{ color: 'text.secondary' }}>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Button size="small" variant="outlined" color="error" startIcon={<Delete fontSize="small" />} onClick={() => deleteUser(u.id)} sx={{ fontSize: '0.75rem' }}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>No users found</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
