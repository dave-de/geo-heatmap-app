import { Paper, Box, Typography, Chip } from '@mui/material';
import HeatmapView from '../components/Shared/HeatmapView';
import { useHotZones } from '../context/HotZonesContext';

export default function Heatmap() {
  const { zones } = useHotZones();

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Live Heatmap View</Typography>
        <Chip label={`${zones.length} Zones`} size="small" color="success" />
      </Box>
      <HeatmapView hotzones={zones} />
    </Paper>
  );
}
