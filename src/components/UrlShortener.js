import React, { useState } from 'react';
import {
  Container,
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  Box,
  Card,
  CardContent,
  Link
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { logger } from '../utils/logger';

const UrlShortener = () => {
  const [urls, setUrls] = useState([{ longUrl: '', validity: '', shortCode: '' }]);
  const [results, setResults] = useState([]);
  const [errors, setErrors] = useState({});

  const validateUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const validateInputs = () => {
    const newErrors = {};
    urls.forEach((url, index) => {
      if (!url.longUrl.trim()) {
        newErrors[`longUrl-${index}`] = 'URL is required';
      } else if (!validateUrl(url.longUrl)) {
        newErrors[`longUrl-${index}`] = 'Invalid URL format';
      }
      
      if (url.validity && (isNaN(url.validity) || url.validity < 1)) {
        newErrors[`validity-${index}`] = 'Validity must be a positive number';
      }
      
      if (url.shortCode && !/^[a-zA-Z0-9_-]+$/.test(url.shortCode)) {
        newErrors[`shortCode-${index}`] = 'Shortcode can only contain letters, numbers, hyphens, and underscores';
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (index, field, value) => {
    const newUrls = [...urls];
    newUrls[index][field] = value;
    setUrls(newUrls);
  };

  const addUrlField = () => {
    if (urls.length < 5) {
      setUrls([...urls, { longUrl: '', validity: '', shortCode: '' }]);
      logger.info('Added new URL input field');
    }
  };

  const removeUrlField = (index) => {
    if (urls.length > 1) {
      const newUrls = urls.filter((_, i) => i !== index);
      setUrls(newUrls);
      logger.info('Removed URL input field');
    }
  };

  const generateShortCode = () => {
    return Math.random().toString(36).substring(2, 8);
  };

  const handleSubmit = () => {
    if (!validateInputs()) {
      logger.warn('URL validation failed', { errors });
      return;
    }

    const newResults = urls.map(url => {
      const shortCode = url.shortCode || generateShortCode();
      const validity = url.validity ? parseInt(url.validity) : 30;
      const expiryDate = new Date(Date.now() + validity * 60000);
      
      return {
        longUrl: url.longUrl,
        shortUrl: `http://localhost:3000/${shortCode}`,
        expiryDate: expiryDate.toLocaleString(),
        shortCode,
        clicks: 0,
        createdAt: new Date().toISOString()
      };
    });

    setResults(newResults);
    logger.info('URLs shortened successfully', { 
      count: newResults.length,
      urls: newResults.map(r => ({ shortCode: r.shortCode, longUrl: r.longUrl }))
    });
    
    const existingData = JSON.parse(localStorage.getItem('shortenedUrls') || '[]');
    localStorage.setItem('shortenedUrls', JSON.stringify([...existingData, ...newResults]));
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        URL Shortener
      </Typography>
      
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Shorten URLs
        </Typography>
        
        {urls.map((url, index) => (
          <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Long URL"
                value={url.longUrl}
                onChange={(e) => handleInputChange(index, 'longUrl', e.target.value)}
                error={!!errors[`longUrl-${index}`]}
                helperText={errors[`longUrl-${index}`]}
                required
              />
            </Grid>
            
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Validity (minutes)"
                type="number"
                value={url.validity}
                onChange={(e) => handleInputChange(index, 'validity', e.target.value)}
                error={!!errors[`validity-${index}`]}
                helperText={errors[`validity-${index}`]}
                placeholder="30 (default)"
              />
            </Grid>
            
            <Grid item xs={5}>
              <TextField
                fullWidth
                label="Custom Shortcode"
                value={url.shortCode}
                onChange={(e) => handleInputChange(index, 'shortCode', e.target.value)}
                error={!!errors[`shortCode-${index}`]}
                helperText={errors[`shortCode-${index}`]}
              />
            </Grid>
            
            <Grid item xs={1} sx={{ display: 'flex', alignItems: 'center' }}>
              {urls.length > 1 && (
                <Button
                  color="error"
                  onClick={() => removeUrlField(index)}
                  sx={{ minWidth: 'auto' }}
                >
                  ×
                </Button>
              )}
            </Grid>
          </Grid>
        ))}
        
        <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
          {urls.length < 5 && (
            <Button variant="outlined" onClick={addUrlField}>
              Add Another URL
            </Button>
          )}
          <Button variant="contained" onClick={handleSubmit}>
            Shorten URLs
          </Button>
        </Box>
      </Paper>

      {results.length > 0 && (
        <Paper elevation={3} sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Shortened URLs
          </Typography>
          
          {results.map((result, index) => (
            <Card key={index} sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="body2" color="textSecondary">
                  Original: {result.longUrl}
                </Typography>
                <Typography variant="h6">
                  <Link href={result.shortUrl} target="_blank">
                    {result.shortUrl}
                  </Link>
                </Typography>
                <Typography variant="body2">
                  Expires: {result.expiryDate}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Paper>
      )}

      <Box sx={{ mt: 3, textAlign: 'center' }}>
        <Button
          component={RouterLink}
          to="/statistics"
          variant="outlined"
          color="primary"
        >
          View Statistics
        </Button>
      </Box>
    </Container>
  );
};

export default UrlShortener;