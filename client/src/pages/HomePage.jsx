import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined';

import DataUploadForm from '../components/DataUploadForm';
import ForecastChart from '../components/ForecastChart';
import ResponsiveDrawer from '../components/ResponsiveDrawer';
import RiskDashboard from '../components/RiskDashboard';

function SettingsPanel() {
  const settings = [
    {
      icon: <NotificationsActiveOutlinedIcon color="primary" />,
      title: 'Risk alerts',
      description: 'Notify analysts when critical scores are refreshed.',
      checked: true,
    },
    {
      icon: <SecurityOutlinedIcon color="primary" />,
      title: 'Strict session controls',
      description: 'Require short-lived tokens for sensitive operations.',
      checked: true,
    },
    {
      icon: <SpeedOutlinedIcon color="primary" />,
      title: 'Realtime refresh',
      description: 'Update dashboard views when ingestion jobs complete.',
      checked: true,
    },
  ];

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" component="h1">
          Settings
        </Typography>
        <Typography color="text.secondary">Operational preferences for the demo workspace.</Typography>
      </Box>
      <Grid container spacing={2.5}>
        {settings.map((setting) => (
          <Grid item xs={12} md={4} key={setting.title}>
            <Card>
              <CardContent>
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    {setting.icon}
                    <Typography variant="h6">{setting.title}</Typography>
                  </Stack>
                  <Typography color="text.secondary">{setting.description}</Typography>
                  <Divider />
                  <FormControlLabel
                    control={<Switch defaultChecked={setting.checked} color="secondary" />}
                    label={<Chip size="small" label={setting.checked ? 'Enabled' : 'Disabled'} />}
                  />
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}

export default function HomePage({ session, onLogout }) {
  const [currentSection, setCurrentSection] = useState('dashboard');

  function renderSection() {
    if (currentSection === 'upload') {
      return <DataUploadForm onUploaded={() => setCurrentSection('dashboard')} />;
    }
    if (currentSection === 'forecast') {
      return <ForecastChart />;
    }
    if (currentSection === 'settings') {
      return <SettingsPanel />;
    }
    return <RiskDashboard token={session.token} />;
  }

  return (
    <ResponsiveDrawer
      currentSection={currentSection}
      onSectionChange={setCurrentSection}
      onLogout={onLogout}
      session={session}
    >
      {renderSection()}
    </ResponsiveDrawer>
  );
}
