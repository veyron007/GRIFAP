import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Link,
  LinearProgress,
  Stack,
  Tooltip as MuiTooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import SensorsOutlinedIcon from '@mui/icons-material/SensorsOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { io } from 'socket.io-client';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';

import RiskDetailsDialog from './RiskDetailsDialog';
import { fetchNetwork, fetchRiskScores, fetchRiskSummary, SOCKET_URL } from '../utils/api';

const riskPalette = {
  low: '#067647',
  medium: '#b7791f',
  high: '#c2410c',
  critical: '#b42318',
};

function riskColor(levelOrScore) {
  if (typeof levelOrScore === 'string') {
    return riskPalette[levelOrScore] || '#0b4ea2';
  }
  if (levelOrScore >= 85) return riskPalette.critical;
  if (levelOrScore >= 70) return riskPalette.high;
  if (levelOrScore >= 45) return riskPalette.medium;
  return riskPalette.low;
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCrore(value) {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(value);
}

function formatSystemMetric(item) {
  if (!item) return '';
  return `${item.value} ${item.unit}`;
}

function HeatMapSquare({ cx, cy, payload }) {
  const size = 34;
  return (
    <g>
      <rect
        x={cx - size / 2}
        y={cy - size / 2}
        width={size}
        height={size}
        rx={5}
        fill={riskColor(payload.risk)}
        opacity={0.88}
      />
      <text x={cx} y={cy + 4} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
        {payload.risk}
      </text>
    </g>
  );
}

export default function RiskDashboard({ token }) {
  const theme = useTheme();
  const [riskScores, setRiskScores] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [liveEvent, setLiveEvent] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [network, setNetwork] = useState(null);

  const loadDashboard = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const [scores, nextSummary] = await Promise.all([fetchRiskScores(), fetchRiskSummary()]);
      setRiskScores(scores);
      setSummary(nextSummary);
    } catch (requestError) {
      setError('Unable to load risk analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      path: '/ws/risk',
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('risk:connected', (payload) => {
      setLiveEvent({ label: 'Risk stream connected', timestamp: payload.timestamp });
    });

    socket.on('risk:update', (payload) => {
      setLiveEvent({
        label: `${payload.source || 'Data'} refreshed`,
        timestamp: payload.timestamp,
      });
      loadDashboard({ silent: true });
    });

    return () => socket.disconnect();
  }, [loadDashboard, token]);

  async function openDetails(row) {
    setSelectedRow(row);
    setNetwork(null);
    const nextNetwork = await fetchNetwork(row.taxpayerId);
    setNetwork(nextNetwork);
  }

  const distribution = useMemo(() => {
    const byLevel = summary?.byLevel || {};
    return ['critical', 'high', 'medium', 'low'].map((level) => ({
      level,
      count: byLevel[level] || 0,
    }));
  }, [summary]);

  const heatMap = useMemo(() => {
    const sectors = [...new Set(riskScores.map((row) => row.sector))];
    const states = [...new Set(riskScores.map((row) => row.state))];
    const points = riskScores.map((row) => ({
      x: sectors.indexOf(row.sector),
      y: states.indexOf(row.state),
      risk: row.riskScore,
      taxpayerName: row.taxpayerName,
      sector: row.sector,
      state: row.state,
    }));
    return { sectors, states, points };
  }, [riskScores]);

  const benchmarkCards = useMemo(() => {
    const benchmarks = summary?.publicBenchmarks;
    const octGst = benchmarks?.gstCollections?.find((item) => item.period === 'Oct 2025');
    const fyGst = benchmarks?.gstCollections?.find((item) => item.period === 'Apr-Dec FY26');
    const aprilEway = benchmarks?.ewayBills?.find((item) => item.period === 'Apr 2026');
    const registeredTaxpayers = benchmarks?.systemScale?.find(
      (item) => item.metric === 'Registered taxpayers',
    );

    return [
      {
        label: 'Oct 2025 gross GST',
        value: `₹${formatCrore(octGst?.grossRevenueCrore || 0)} cr`,
        helper: `${octGst?.yoyGrowthPercent || 0}% YoY`,
      },
      {
        label: 'Apr-Dec FY26 GST',
        value: `₹${formatCrore(fyGst?.grossRevenueCrore || 0)} cr`,
        helper: `${fyGst?.yoyGrowthPercent || 0}% YoY`,
      },
      {
        label: 'Apr 2026 e-way bills',
        value: `${aprilEway?.generatedMillion || 0}M`,
        helper: `${aprilEway?.yoyGrowthPercent || 0}% YoY`,
      },
      {
        label: 'GSTN taxpayer base',
        value: formatSystemMetric(registeredTaxpayers),
        helper: `As of ${registeredTaxpayers?.asOf || 'public release'}`,
      },
    ];
  }, [summary]);

  const columns = useMemo(
    () => [
      { field: 'taxpayerName', headerName: 'Anonymized case', flex: 1.4, minWidth: 250 },
      { field: 'gstin', headerName: 'GSTIN / record id', flex: 1, minWidth: 170 },
      { field: 'state', headerName: 'State', width: 140 },
      { field: 'sector', headerName: 'Sector', width: 190 },
      {
        field: 'riskScore',
        headerName: 'Risk',
        width: 110,
        type: 'number',
        renderCell: (params) => (
          <Chip
            label={params.value}
            size="small"
            sx={{
              bgcolor: riskColor(params.row.riskLevel),
              color: '#ffffff',
              fontWeight: 800,
              minWidth: 54,
            }}
          />
        ),
      },
      {
        field: 'riskLevel',
        headerName: 'Level',
        width: 130,
        renderCell: (params) => (
          <Chip
            label={params.value}
            size="small"
            variant="outlined"
            sx={{ borderColor: riskColor(params.value), color: riskColor(params.value) }}
          />
        ),
      },
      {
        field: 'typology',
        headerName: 'Typology',
        flex: 1,
        minWidth: 230,
      },
      {
        field: 'driver',
        headerName: 'Top driver',
        flex: 1,
        minWidth: 210,
        valueGetter: (_, row) => row.drivers?.[0]?.label || 'Routine monitoring',
      },
      {
        field: 'actions',
        headerName: '',
        sortable: false,
        filterable: false,
        width: 72,
        renderCell: (params) => (
          <MuiTooltip title="Open network details">
            <IconButton
              aria-label={`Open network details for ${params.row.taxpayerName}`}
              onClick={() => openDetails(params.row)}
              size="small"
            >
              <AccountTreeOutlinedIcon />
            </IconButton>
          </MuiTooltip>
        ),
      },
    ],
    [],
  );

  if (loading) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 420 }}>
        <CircularProgress aria-label="Loading risk dashboard" />
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            Risk Dashboard
          </Typography>
          <Typography color="text.secondary">
            Source-backed public GST baselines with anonymized enforcement-style case records.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          {liveEvent ? (
            <Chip
              icon={<SensorsOutlinedIcon />}
              label={liveEvent.label}
              color="success"
              variant="outlined"
            />
          ) : null}
          <Button
            variant="outlined"
            startIcon={<RefreshOutlinedIcon />}
            onClick={() => loadDashboard({ silent: true })}
            disabled={refreshing}
          >
            Refresh
          </Button>
        </Stack>
      </Stack>

      {refreshing ? <LinearProgress aria-label="Refreshing dashboard" /> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}
      {summary?.dataIntegrityNote ? <Alert severity="info">{summary.dataIntegrityNote}</Alert> : null}

      <Grid container spacing={2.5}>
        {[
          {
            label: 'Anonymized cases',
            value: summary?.totals.taxpayers,
            icon: <TrendingUpOutlinedIcon color="primary" />,
          },
          {
            label: 'High priority',
            value: summary?.totals.highPriority,
            icon: <WarningAmberOutlinedIcon sx={{ color: riskPalette.high }} />,
          },
          {
            label: 'Average risk',
            value: summary?.totals.averageRisk,
            icon: <SensorsOutlinedIcon color="secondary" />,
          },
          {
            label: 'Estimated exposure',
            value: formatCurrency(summary?.totals.estimatedExposure || 0),
            icon: <AccountTreeOutlinedIcon color="primary" />,
          },
        ].map((metric) => (
          <Grid item xs={12} sm={6} lg={3} key={metric.label}>
            <Card>
              <CardContent>
                <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {metric.label}
                    </Typography>
                    <Typography variant="h4" sx={{ mt: 0.75 }}>
                      {metric.value}
                    </Typography>
                  </Box>
                  {metric.icon}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <CardContent>
          <Stack spacing={2.5}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={1.5}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', md: 'center' }}
            >
              <Stack direction="row" spacing={1.25} alignItems="center">
                <FactCheckOutlinedIcon color="primary" />
                <Box>
                  <Typography variant="h6">Public baselines used</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Official GST and GSTN-reported aggregate signals used to calibrate this demo.
                  </Typography>
                </Box>
              </Stack>
              <Chip label="Aggregate public data" color="secondary" variant="outlined" />
            </Stack>

            <Grid container spacing={2}>
              {benchmarkCards.map((item) => (
                <Grid item xs={12} sm={6} lg={3} key={item.label}>
                  <Box
                    sx={{
                      p: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      bgcolor: '#f8fbff',
                      minHeight: 116,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      {item.label}
                    </Typography>
                    <Typography variant="h5" sx={{ mt: 0.75 }}>
                      {item.value}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.helper}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>

            <Divider />

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {(summary?.sourceNotes || []).slice(0, 5).map((source) => (
                <Chip
                  key={source.id}
                  component={Link}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  clickable
                  icon={<OpenInNewIcon />}
                  label={source.label}
                  variant="outlined"
                  sx={{
                    maxWidth: { xs: '100%', sm: 360 },
                    '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis' },
                  }}
                />
              ))}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h6">Risk distribution</Typography>
                <Box sx={{ height: 310 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={distribution} margin={{ top: 16, right: 8, left: -20, bottom: 0 }}>
                      <CartesianGrid stroke={theme.palette.divider} strokeDasharray="3 3" />
                      <XAxis dataKey="level" tick={{ fill: theme.palette.text.secondary }} />
                      <YAxis allowDecimals={false} tick={{ fill: theme.palette.text.secondary }} />
                      <RechartsTooltip />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {distribution.map((entry) => (
                          <Cell key={entry.level} fill={riskColor(entry.level)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={7}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h6">Sector-state case heat map</Typography>
                <Box sx={{ height: 310 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 32, left: 34 }}>
                      <CartesianGrid stroke={theme.palette.divider} strokeDasharray="3 3" />
                      <XAxis
                        type="number"
                        dataKey="x"
                        domain={[-1, Math.max(heatMap.sectors.length, 1)]}
                        ticks={heatMap.sectors.map((_, index) => index)}
                        tickFormatter={(value) => heatMap.sectors[value] || ''}
                        tick={{ fill: theme.palette.text.secondary, fontSize: 11 }}
                        interval={0}
                      />
                      <YAxis
                        type="number"
                        dataKey="y"
                        domain={[-1, Math.max(heatMap.states.length, 1)]}
                        ticks={heatMap.states.map((_, index) => index)}
                        tickFormatter={(value) => heatMap.states[value] || ''}
                        tick={{ fill: theme.palette.text.secondary, fontSize: 11 }}
                      />
                      <RechartsTooltip
                        cursor={{ strokeDasharray: '3 3' }}
                        formatter={(value, name, props) => [
                          `${props.payload.risk}`,
                          `${props.payload.taxpayerName}`,
                        ]}
                      />
                      <Scatter data={heatMap.points} shape={<HeatMapSquare />} />
                    </ScatterChart>
                  </ResponsiveContainer>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h6">Anonymized risk queue</Typography>
            <DataGrid
              rows={riskScores}
              columns={columns}
              getRowId={(row) => row.id}
              autoHeight
              disableRowSelectionOnClick
              pageSizeOptions={[5, 10, 25]}
              initialState={{
                pagination: { paginationModel: { pageSize: 8, page: 0 } },
                sorting: { sortModel: [{ field: 'riskScore', sort: 'desc' }] },
              }}
              onRowDoubleClick={(params) => openDetails(params.row)}
              sx={{
                '& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus': {
                  outline: `2px solid ${theme.palette.primary.main}`,
                  outlineOffset: -2,
                },
              }}
            />
          </Stack>
        </CardContent>
      </Card>

      <RiskDetailsDialog
        open={Boolean(selectedRow)}
        row={selectedRow}
        network={network}
        onClose={() => {
          setSelectedRow(null);
          setNetwork(null);
        }}
      />
    </Stack>
  );
}
