import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { logger } from '../utils/logger';

const Statistics = () => {
  const [urls, setUrls] = useState([]);
  const [selectedUrl, setSelectedUrl] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    const storedUrls = JSON.parse(localStorage.getItem('shortenedUrls') || '[]');
    setUrls(storedUrls);
    logger.info('Statistics page loaded', { 
      urlCount: storedUrls.length,
      urls: storedUrls.map(u => ({ shortCode: u.shortCode, clicks: u.clicks || 0 }))
    });
  }, []);

  const handleRowClick = (url) => {
    const updatedUrl = {
      ...url,
      clicks: (url.clicks || 0) + 1,
      clickData: [
        ...(url.clickData || []),
        {
          timestamp: new Date().toLocaleString(),
          source: 'Direct',
          location: 'Unknown'
        }
      ]
    };

    const updatedUrls = urls.map(u => 
      u.shortCode === url.shortCode ? updatedUrl : u
    );
    
    setUrls(updatedUrls);
    localStorage.setItem('shortenedUrls', JSON.stringify(updatedUrls));
    setSelectedUrl(updatedUrl);
    setOpenDialog(true);
    logger.info('URL details viewed', { shortCode: url.shortCode });
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedUrl(null);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        URL Statistics
      </Typography>

      <Box sx={{ mb: 2 }}>
        <Button component={RouterLink} to="/" variant="outlined">
          Back to Shortener
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Short URL</TableCell>
              <TableCell>Original URL</TableCell>
              <TableCell>Created</TableCell>
              <TableCell>Expires</TableCell>
              <TableCell>Clicks</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {urls.map((url) => (
              <TableRow 
                key={url.shortCode} 
                hover 
                onClick={() => handleRowClick(url)}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell>
                  <Chip 
                    label={url.shortUrl} 
                    variant="outlined" 
                    clickable 
                  />
                </TableCell>
                <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {url.longUrl}
                </TableCell>
                <TableCell>{new Date(url.createdAt).toLocaleString()}</TableCell>
                <TableCell>{url.expiryDate}</TableCell>
                <TableCell>{url.clicks || 0}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>Click Details for {selectedUrl?.shortUrl}</DialogTitle>
        <DialogContent>
          {selectedUrl?.clickData?.length > 0 ? (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Timestamp</TableCell>
                    <TableCell>Source</TableCell>
                    <TableCell>Location</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedUrl.clickData.map((click, index) => (
                    <TableRow key={index}>
                      <TableCell>{click.timestamp}</TableCell>
                      <TableCell>{click.source}</TableCell>
                      <TableCell>{click.location}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Typography>No click data available</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Statistics;