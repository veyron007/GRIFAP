import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  Grid,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DatasetOutlinedIcon from '@mui/icons-material/DatasetOutlined';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';

import { fetchIngestionSources, ingestData } from '../utils/api';

const scenarioRecords = {
  mixed: [
    {
      taxpayerId: 'TX-UP-9001',
      gstin: '27AAACU9001A1Z5',
      name: 'Uploaded Precision Tools',
      state: 'Maharashtra',
      sector: 'Manufacturing',
      returnVariance: 58,
      ewayMismatchRate: 52,
      anprDiscrepancyRate: 49,
      lateFilingCount: 3,
      peerDeviation: 61,
      inputCreditSpike: 57,
      networkDensity: 46,
    },
    {
      taxpayerId: 'TX-UP-9002',
      gstin: '09AAACU9002A1Z7',
      name: 'Uploaded Metals Trading',
      state: 'Uttar Pradesh',
      sector: 'Metals',
      returnVariance: 86,
      ewayMismatchRate: 81,
      anprDiscrepancyRate: 78,
      lateFilingCount: 6,
      peerDeviation: 82,
      inputCreditSpike: 79,
      networkDensity: 88,
    },
  ],
  logistics: [
    {
      taxpayerId: 'TX-UP-9101',
      gstin: '29AAACU9101A1Z3',
      name: 'Uploaded Freight Corridor',
      state: 'Karnataka',
      sector: 'Logistics',
      returnVariance: 44,
      ewayMismatchRate: 76,
      anprDiscrepancyRate: 83,
      lateFilingCount: 2,
      peerDeviation: 52,
      inputCreditSpike: 33,
      networkDensity: 64,
    },
  ],
  lowRisk: [
    {
      taxpayerId: 'TX-UP-9201',
      gstin: '33AAACU9201A1Z8',
      name: 'Uploaded Pharma Distributor',
      state: 'Tamil Nadu',
      sector: 'Pharmaceuticals',
      returnVariance: 18,
      ewayMismatchRate: 12,
      anprDiscrepancyRate: 10,
      lateFilingCount: 0,
      peerDeviation: 16,
      inputCreditSpike: 22,
      networkDensity: 19,
    },
  ],
};

export default function DataUploadForm({ onUploaded }) {
  const [sources, setSources] = useState([]);
  const [source, setSource] = useState('gst-return');
  const [scenario, setScenario] = useState('mixed');
  const [fileName, setFileName] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchIngestionSources()
      .then((result) => {
        setSources(result);
        if (result[0]?.id) {
          setSource(result[0].id);
        }
      })
      .catch(() => setSources([]));
  }, []);

  const selectedRecords = useMemo(() => scenarioRecords[scenario] || scenarioRecords.mixed, [scenario]);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const result = await ingestData({
        source,
        records: selectedRecords,
      });
      setStatus({
        severity: 'success',
        message: `${result.accepted} records ingested. ${result.summary.highPriority} high-priority cases queued.`,
      });
      onUploaded?.(result);
    } catch (error) {
      setStatus({
        severity: 'error',
        message: error.response?.data?.error || 'Upload failed',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" component="h1">
          Data Upload
        </Typography>
        <Typography color="text.secondary">
          Ingest structured intelligence records and refresh risk scoring.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <Paper
            component="form"
            onSubmit={handleSubmit}
            aria-label="Ingest taxpayer intelligence"
            sx={{ p: { xs: 2.5, md: 3 }, border: '1px solid', borderColor: 'divider' }}
          >
            <Stack spacing={3}>
              {loading ? <LinearProgress aria-label="Uploading records" /> : null}
              {status ? <Alert severity={status.severity}>{status.message}</Alert> : null}

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel id="source-label">Source</InputLabel>
                    <Select
                      labelId="source-label"
                      id="source"
                      label="Source"
                      value={source}
                      onChange={(event) => setSource(event.target.value)}
                    >
                      {sources.map((item) => (
                        <MenuItem key={item.id} value={item.id}>
                          {item.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel id="scenario-label">Scenario</InputLabel>
                    <Select
                      labelId="scenario-label"
                      id="scenario"
                      label="Scenario"
                      value={scenario}
                      onChange={(event) => setScenario(event.target.value)}
                    >
                      <MenuItem value="mixed">Mixed risk sample</MenuItem>
                      <MenuItem value="logistics">Logistics anomaly</MenuItem>
                      <MenuItem value="lowRisk">Low risk sample</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Box
                sx={{
                  border: '1px dashed',
                  borderColor: 'primary.main',
                  bgcolor: '#f8fbff',
                  minHeight: 180,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  p: 3,
                }}
              >
                <Stack spacing={2} alignItems="center">
                  <CloudUploadOutlinedIcon color="primary" sx={{ fontSize: 48 }} />
                  <Box>
                    <Typography variant="h6">
                      {fileName || 'Select a CSV or use the sample payload'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Demo ingestion uses curated records so scoring is reproducible.
                    </Typography>
                  </Box>
                  <Button component="label" variant="outlined" startIcon={<DatasetOutlinedIcon />}>
                    Choose file
                    <input
                      type="file"
                      hidden
                      accept=".csv,.json"
                      aria-label="Choose data file"
                      onChange={(event) => setFileName(event.target.files?.[0]?.name || '')}
                    />
                  </Button>
                </Stack>
              </Box>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="space-between">
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {selectedRecords.map((record) => (
                    <Chip key={record.taxpayerId} label={record.name} variant="outlined" />
                  ))}
                </Stack>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  startIcon={<PlayArrowOutlinedIcon />}
                  disabled={loading}
                >
                  Run ingestion
                </Button>
              </Stack>
            </Stack>
          </Paper>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Grid container spacing={2}>
            {sources.map((item) => (
              <Grid item xs={12} sm={6} key={item.id}>
                <Card>
                  <CardContent>
                    <Stack spacing={1.5}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <DatasetOutlinedIcon color="primary" />
                        <Typography variant="h6">{item.name}</Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary">
                        {item.cadence}
                      </Typography>
                      <Chip
                        size="small"
                        color={item.status === 'connected' ? 'success' : 'warning'}
                        label={item.status}
                        sx={{ alignSelf: 'flex-start' }}
                      />
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>
    </Stack>
  );
}
