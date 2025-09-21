import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Typography, CircularProgress, Alert, Button } from '@mui/material';
import { logger } from '../utils/logger';

const RedirectHandler = () => {
  const { shortCode } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const redirect = () => {
      try {
        const storedUrls = JSON.parse(localStorage.getItem('shortenedUrls') || '[]');
        const urlData = storedUrls.find(url => url.shortCode === shortCode);

        if (!urlData) {
          setError('Short URL not found');
          logger.warn('Redirect failed: short URL not found', { shortCode });
          return;
        }

        if (new Date() > new Date(urlData.expiryDate)) {
          setError('This short URL has expired');
          logger.warn('Redirect failed: URL expired', { 
            shortCode,
            expiryDate: urlData.expiryDate,
            currentTime: new Date().toISOString()
          });
          return;
        }

        logger.info('Redirect successful', { 
          shortCode, 
          longUrl: urlData.longUrl,
          redirectTime: new Date().toISOString()
        });
        window.location.href = urlData.longUrl;
      } catch (err) {
        setError('An error occurred during redirect');
        logger.error('Redirect error', { 
          error: err.message, 
          shortCode,
          stack: err.stack 
        });
      } finally {
        setLoading(false);
      }
    };

    redirect();
  }, [shortCode, navigate]);

  if (loading) {
    return (
      <Container sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 4 }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Redirecting...
        </Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={() => navigate('/')}>
          Back to Shortener
        </Button>
      </Container>
    );
  }

  return null;
};

export default RedirectHandler;