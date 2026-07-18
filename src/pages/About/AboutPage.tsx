import React from 'react';
import { Box, Typography, Card, CardContent, Grid, Divider, Button } from '../../components/plain-ui';
import { ShieldCheck, Info, Heart, Award } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <Box sx={{ p: 4, height: '100%', overflowY: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <Card sx={{ maxWidth: 640, borderRadius: 3, p: 2 }}>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="h4" sx={{ fontWeight: 800, fontFamily: "'Outfit', sans-serif", color: 'primary.main', mb: 0.5 }}>
              VJB Docs
            </Typography>
            <Typography variant="subtitle2" color="text.secondary">
              Student Documentation Management System
            </Typography>
            <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 1 }}>
              Version 1.0.0 (Release build)
            </Typography>
          </Box>

          <Divider />

          <Typography variant="body2" sx={{ lineHeight: 1.6 }} color="text.secondary">
            VJB Docs is an offline-capable, high-performance database-driven desktop administration software designed specifically for school and student record documentation. Built on Electron, React, and SQLite, it offers instant sub-millisecond filtering, sheet import capabilities, and bulk profile editing.
          </Typography>

          <Grid container spacing={2}>
            <Grid size={{xs: 12, sm: 6}}>
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                <ShieldCheck size={20} style={{ marginTop: 2 }} />
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>100% Offline & Secure</Typography>
                  <Typography variant="caption" color="text.secondary">All records compile locally in an encrypted environment inside your computer</Typography>
                </Box>
              </Box>
            </Grid>
            <Grid size={{xs: 12, sm: 6}}>
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                <Award size={20} style={{ marginTop: 2 }} />
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>SheetJS Driven</Typography>
                  <Typography variant="caption" color="text.secondary">Robust Excel spreadsheet importing with custom mapping utilities</Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>

          <Divider />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="caption" color="text.disabled" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              Made with <Heart color="red" fill="red" /> for VJB organization
            </Typography>
            <Typography variant="caption" color="text.disabled">
              © {new Date().getFullYear()} VJB Docs Inc.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
