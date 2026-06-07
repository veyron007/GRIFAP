import { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Container,
  Grid,
  InputAdornment,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PasswordIcon from '@mui/icons-material/Password';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { useFormik } from 'formik';
import * as Yup from 'yup';

import { login } from '../utils/api';

const schema = Yup.object({
  email: Yup.string().email('Enter a valid email').required('Email is required'),
  password: Yup.string().min(6, 'Use at least 6 characters').required('Password is required'),
});

export default function LoginPage({ onLogin }) {
  const [error, setError] = useState('');

  const formik = useFormik({
    initialValues: {
      email: 'admin@grifap.gov.in',
      password: '',
    },
    validationSchema: schema,
    onSubmit: async (values, helpers) => {
      setError('');
      try {
        const session = await login(values);
        onLogin(session);
      } catch (requestError) {
        setError(requestError.response?.data?.error || 'Unable to sign in');
      } finally {
        helpers.setSubmitting(false);
      }
    },
  });

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        py: { xs: 4, md: 8 },
        background:
          'linear-gradient(135deg, #f4f7fb 0%, #e8f1fb 48%, #f7fbf8 100%)',
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4} alignItems="stretch">
          <Grid item xs={12} md={6}>
            <Paper
              elevation={0}
              sx={{
                height: '100%',
                p: { xs: 3, md: 5 },
                border: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                overflow: 'hidden',
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
                  <ShieldOutlinedIcon />
                </Avatar>
                <Box>
                  <Typography variant="h4" component="h1">
                    grifap
                  </Typography>
                  <Typography color="text.secondary">Risk intelligence console</Typography>
                </Box>
              </Stack>

              <Box sx={{ py: { xs: 5, md: 8 } }}>
                <Typography
                  variant="h2"
                  sx={{
                    maxWidth: 520,
                    fontSize: { xs: '2.35rem', md: '3.35rem' },
                    lineHeight: 1.04,
                    mb: 2,
                  }}
                >
                  Revenue risk signals with analyst-grade clarity.
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500 }}>
                  Secure access for GST intelligence teams, with live ingestion,
                  collusion maps, and audit-ready risk scoring.
                </Typography>
              </Box>

              <Grid container spacing={2}>
                {[
                  ['High priority cases', '18'],
                  ['Average risk', '62'],
                  ['Live sources', '4'],
                ].map(([label, value]) => (
                  <Grid item xs={4} key={label}>
                    <Box
                      sx={{
                        borderLeft: '4px solid',
                        borderColor: 'secondary.main',
                        pl: 1.5,
                        minHeight: 68,
                      }}
                    >
                      <Typography variant="h4">{value}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {label}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper
              elevation={0}
              sx={{
                height: '100%',
                p: { xs: 3, md: 5 },
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Stack spacing={3}>
                <Box>
                  <Typography variant="h5" component="h2">
                    Sign in
                  </Typography>
                  <Typography color="text.secondary">
                    Use demo password <strong>demo123</strong>.
                  </Typography>
                </Box>

                {error ? <Alert severity="error">{error}</Alert> : null}
                {formik.isSubmitting ? <LinearProgress aria-label="Signing in" /> : null}

                <Box
                  component="form"
                  onSubmit={formik.handleSubmit}
                  aria-label="Sign in to grifap"
                  noValidate
                >
                  <Stack spacing={2.5}>
                    <TextField
                      id="email"
                      name="email"
                      label="Email"
                      type="email"
                      autoComplete="email"
                      value={formik.values.email}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.email && Boolean(formik.errors.email)}
                      helperText={formik.touched.email && formik.errors.email}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <MailOutlineIcon color="action" />
                          </InputAdornment>
                        ),
                      }}
                      inputProps={{ 'aria-label': 'Email address' }}
                      fullWidth
                    />
                    <TextField
                      id="password"
                      name="password"
                      label="Password"
                      type="password"
                      autoComplete="current-password"
                      value={formik.values.password}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={formik.touched.password && Boolean(formik.errors.password)}
                      helperText={formik.touched.password && formik.errors.password}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PasswordIcon color="action" />
                          </InputAdornment>
                        ),
                      }}
                      inputProps={{ 'aria-label': 'Password' }}
                      fullWidth
                    />
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      startIcon={<LockOutlinedIcon />}
                      disabled={formik.isSubmitting}
                    >
                      Sign in securely
                    </Button>
                  </Stack>
                </Box>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
