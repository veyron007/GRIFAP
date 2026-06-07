import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { fetchForecast } from '../utils/api';

export default function ForecastChart() {
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchForecast()
      .then(setForecast)
      .catch(() => setError('Unable to load forecast'))
      .finally(() => setLoading(false));
  }, []);

  const aprilBaseline = forecast.find((item) => item.month === 'Apr 2026');
  const peakEway = forecast.reduce(
    (peak, item) =>
      (item.ewayBillsMillion || 0) > (peak.ewayBillsMillion || 0) ? item : peak,
    {},
  );

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" component="h1">
          Forecast
        </Typography>
        <Typography color="text.secondary">
          Public GST and e-way movement baselines with modeled enforcement workload.
        </Typography>
      </Box>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Grid container spacing={2.5}>
        {[
          {
            label: 'Apr 2026 gross GST',
            value: aprilBaseline ? `₹${aprilBaseline.grossGstCrore.toLocaleString('en-IN')} cr` : '-',
            helper: 'Publicly reported record month',
          },
          {
            label: 'Peak e-way volume',
            value: peakEway.ewayBillsMillion ? `${peakEway.ewayBillsMillion}M` : '-',
            helper: peakEway.month || 'GSTN reported',
          },
          {
            label: 'Projected May workload',
            value: forecast.find((item) => item.month === 'May 2026')?.expectedCases || '-',
            helper: 'Modeled analyst cases',
          },
        ].map((metric) => (
          <Grid item xs={12} md={4} key={metric.label}>
            <Card>
              <CardContent>
                <Stack spacing={1}>
                  <Typography variant="body2" color="text.secondary">
                    {metric.label}
                  </Typography>
                  <Typography variant="h4">{metric.value}</Typography>
                  <Chip label={metric.helper} size="small" variant="outlined" sx={{ alignSelf: 'flex-start' }} />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Stack spacing={2}>
                <Typography variant="h6">Public baselines and case projection</Typography>
                <Box sx={{ width: '100%', height: { xs: 340, md: 440 } }}>
                  {loading ? (
                    <Stack alignItems="center" justifyContent="center" sx={{ height: '100%' }}>
                      <CircularProgress aria-label="Loading forecast" />
                    </Stack>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={forecast} margin={{ top: 20, right: 24, bottom: 8, left: 0 }}>
                        <defs>
                          <linearGradient id="casesGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0b4ea2" stopOpacity={0.34} />
                            <stop offset="95%" stopColor="#0b4ea2" stopOpacity={0.04} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#d9e2ef" strokeDasharray="3 3" />
                        <XAxis dataKey="month" tick={{ fill: '#4b5563' }} />
                        <YAxis
                          yAxisId="left"
                          tick={{ fill: '#4b5563' }}
                          label={{ value: 'Cases / e-way bills (M)', angle: -90, position: 'insideLeft' }}
                        />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          tick={{ fill: '#4b5563' }}
                          label={{ value: 'Recovery crore', angle: 90, position: 'insideRight' }}
                        />
                        <RechartsTooltip />
                        <Legend />
                        <Area
                          yAxisId="left"
                          type="monotone"
                          dataKey="expectedCases"
                          name="Expected cases"
                          stroke="#0b4ea2"
                          fill="url(#casesGradient)"
                          strokeWidth={3}
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="projectedRecovery"
                          name="Projected recovery"
                          stroke="#007f5f"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                        />
                        <Line
                          yAxisId="left"
                          type="monotone"
                          dataKey="ewayBillsMillion"
                          name="E-way bills (M)"
                          stroke="#5b21b6"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                        />
                        <Line
                          yAxisId="left"
                          type="monotone"
                          dataKey="confidence"
                          name="Confidence"
                          stroke="#b7791f"
                          strokeWidth={2}
                          strokeDasharray="6 4"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}
