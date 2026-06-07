import { useEffect, useMemo, useRef } from 'react';
import {
  Box,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
  useMediaQuery,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useTheme } from '@mui/material/styles';
import ForceGraph2D from 'react-force-graph-2d';

const groupColors = {
  taxpayer: '#0b4ea2',
  critical: '#b42318',
  high: '#c2410c',
  medium: '#b7791f',
  low: '#067647',
  vehicle: '#5b21b6',
  checkpoint: '#007f5f',
};

export default function RiskDetailsDialog({ open, onClose, row, network }) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const graphRef = useRef();
  const graphData = useMemo(() => network?.graph || { nodes: [], links: [] }, [network]);
  const width = fullScreen ? 330 : 760;
  const height = fullScreen ? 360 : 430;

  useEffect(() => {
    if (open && graphRef.current) {
      window.setTimeout(() => graphRef.current?.zoomToFit?.(450, 40), 120);
    }
  }, [open, graphData]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      fullScreen={fullScreen}
      aria-labelledby="risk-details-title"
    >
      <DialogTitle id="risk-details-title" sx={{ pr: 7 }}>
        <Stack spacing={0.75}>
          <Typography variant="h5">{row?.taxpayerName || network?.taxpayer?.name}</Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={row?.gstin || network?.taxpayer?.gstin} size="small" />
            <Chip
              label={row?.dataClass || network?.taxpayer?.dataClass || 'anonymized-demo'}
              size="small"
              color="secondary"
              variant="outlined"
            />
            <Chip label={row?.state || network?.taxpayer?.state} size="small" variant="outlined" />
            <Chip label={row?.sector || network?.taxpayer?.sector} size="small" variant="outlined" />
          </Stack>
        </Stack>
        <IconButton
          aria-label="Close risk details"
          onClick={onClose}
          sx={{ position: 'absolute', right: 16, top: 16 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={3}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <Box
              sx={{
                flex: '1 1 66%',
                border: '1px solid',
                borderColor: 'divider',
                overflow: 'hidden',
                bgcolor: '#f8fafc',
              }}
            >
              <ForceGraph2D
                ref={graphRef}
                graphData={graphData}
                width={width}
                height={height}
                backgroundColor="#f8fafc"
                nodeLabel={(node) => `${node.name} | risk ${node.risk}`}
                linkLabel={(link) => link.label}
                nodeRelSize={7}
                linkDirectionalParticles={2}
                linkDirectionalParticleSpeed={0.004}
                linkWidth={(link) => Math.max(1, link.value)}
                linkColor={() => 'rgba(75, 85, 99, 0.48)'}
                nodeCanvasObject={(node, ctx, globalScale) => {
                  const label = node.name;
                  const fontSize = Math.max(9, 12 / globalScale);
                  const radius = node.group === 'taxpayer' ? 8 : 6;
                  ctx.beginPath();
                  ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
                  ctx.fillStyle = groupColors[node.group] || '#334155';
                  ctx.fill();
                  ctx.strokeStyle = '#ffffff';
                  ctx.lineWidth = 1.5;
                  ctx.stroke();
                  ctx.font = `${fontSize}px Inter, sans-serif`;
                  ctx.fillStyle = '#111827';
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'top';
                  ctx.fillText(label, node.x, node.y + radius + 3);
                }}
              />
            </Box>
            <Box sx={{ flex: '1 1 34%', minWidth: 260 }}>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Risk score
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="baseline">
                    <Typography variant="h3">{row?.riskScore}</Typography>
                    <Chip label={row?.riskLevel} color={row?.riskLevel === 'critical' ? 'error' : 'warning'} />
                  </Stack>
                </Box>
                <Divider />
                <Box>
                  <Typography variant="h6">Typology</Typography>
                  <Typography color="text.secondary">
                    {row?.typology || network?.taxpayer?.typology}
                  </Typography>
                </Box>
                <Divider />
                <Box>
                  <Typography variant="h6">Primary drivers</Typography>
                  <List dense disablePadding>
                    {(row?.drivers || []).map((driver) => (
                      <ListItem key={driver.key} disableGutters>
                        <ListItemText
                          primary={driver.label}
                          secondary={`${driver.value}% signal strength`}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Stack>
            </Box>
          </Stack>

          <Box>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Cluster indicators
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {(network?.indicators || []).map((indicator) => (
                <Chip key={indicator} label={indicator} variant="outlined" />
              ))}
            </Stack>
          </Box>

          {network?.sourceNotes?.length ? (
            <Box>
              <Typography variant="h6" sx={{ mb: 1 }}>
                Public sources
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {network.sourceNotes.map((source) => (
                  <Chip
                    key={source.id}
                    label={source.label}
                    component="a"
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    clickable
                    variant="outlined"
                  />
                ))}
              </Stack>
            </Box>
          ) : null}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
