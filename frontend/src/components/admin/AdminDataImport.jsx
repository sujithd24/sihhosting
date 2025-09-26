import React, { useState, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  LinearProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  Divider,
  Grid,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  FileUpload as FileIcon,
  PersonAdd as PersonAddIcon,
  Storage as DatabaseIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { usersAPI } from '../../services/api';
import Sidebar from '../shared/Sidebar';


/**
 * Admin Data Import Component
 * Allows admin to upload SQL/MongoDB files and create user accounts from extracted data
 */
const AdminDataImport = () => {
  const { user } = useAuth();
  const fileInputRef = useRef(null);
  
  // State management
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileType, setFileType] = useState('sql');
  const [extractedData, setExtractedData] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [previewDialog, setPreviewDialog] = useState(false);
  const [selectedPreviewData, setSelectedPreviewData] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'info' });
  const [importResults, setImportResults] = useState(null);

  // File type options
  const fileTypes = [
    { value: 'sql', label: 'SQL File (.sql)' },
    { value: 'mongodb', label: 'MongoDB Export (.json)' },
    { value: 'csv', label: 'CSV File (.csv)' },
  ];

  // Steps for the import process
  const steps = ['Upload File', 'Extract Data', 'Preview & Map', 'Create Accounts'];

  // Handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setExtractedData([]);
      setImportResults(null);
      setActiveStep(0);
    }
  };

  // Show notification
  const showNotification = (message, type = 'info') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: 'info' }), 5000);
  };

  // Parse file content based on type
  const parseFileContent = async (file, type) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const content = e.target.result;
          let parsedData = [];

          switch (type) {
            case 'sql':
              parsedData = parseSQLContent(content);
              break;
            case 'mongodb':
              parsedData = parseMongoDBContent(content);
              break;
            case 'csv':
              parsedData = parseCSVContent(content);
              break;
            default:
              throw new Error('Unsupported file type');
          }

          resolve(parsedData);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  // Parse SQL content
  const parseSQLContent = (content) => {
    const users = [];
    const lines = content.split('\n');
    
    for (const line of lines) {
      // Look for INSERT statements with user data
      if (line.trim().toUpperCase().startsWith('INSERT INTO') && 
          (line.includes('users') || line.includes('user'))) {
        
        // Extract values from INSERT statement
        const valuesMatch = line.match(/VALUES\s*\((.*?)\)/i);
        if (valuesMatch) {
          const values = valuesMatch[1].split(',').map(v => v.trim().replace(/['"]/g, ''));
          
          if (values.length >= 4) {
            users.push({
              firstName: values[0] || '',
              lastName: values[1] || '',
              email: values[2] || '',
              role: values[3] || 'student',
              company: values[4] || '',
              position: values[5] || '',
              batch: values[6] || '',
              skills: values[7] ? values[7].split(';') : [],
              linkedin: values[8] || '',
              github: values[9] || '',
            });
          }
        }
      }
    }
    
    return users;
  };

  // Parse MongoDB content
  const parseMongoDBContent = (content) => {
    try {
      const data = JSON.parse(content);
      const users = [];
      
      // Handle different MongoDB export formats
      if (Array.isArray(data)) {
        data.forEach(doc => {
          if (doc.email) {
            users.push({
              firstName: doc.firstName || doc.first_name || '',
              lastName: doc.lastName || doc.last_name || '',
              email: doc.email || '',
              role: doc.role || 'student',
              company: doc.company || '',
              position: doc.position || '',
              batch: doc.batch || '',
              skills: Array.isArray(doc.skills) ? doc.skills : [],
              linkedin: doc.linkedin || '',
              github: doc.github || '',
            });
          }
        });
      } else if (data.users && Array.isArray(data.users)) {
        data.users.forEach(user => {
          users.push({
            firstName: user.firstName || user.first_name || '',
            lastName: user.lastName || user.last_name || '',
            email: user.email || '',
            role: user.role || 'student',
            company: user.company || '',
            position: user.position || '',
            batch: user.batch || '',
            skills: Array.isArray(user.skills) ? user.skills : [],
            linkedin: user.linkedin || '',
            github: user.github || '',
            dob: user.dob || user.dateOfBirth || user.birthdate || user.date_of_birth || '',
          });
        });
      }
      
      return users;
    } catch (error) {
      throw new Error('Invalid JSON format');
    }
  };

  // Parse CSV content
  const parseCSVContent = (content) => {
    const lines = content.split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/['"]/g, ''));
    const users = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/['"]/g, ''));
      
      if (values.length >= headers.length && values[0]) {
        const user = {};
        headers.forEach((header, index) => {
          const key = header.toLowerCase().replace(/\s+/g, '');
          user[key] = values[index] || '';
        });
        
        // Map common field names
        users.push({
          firstName: user.firstname || user.first_name || user.fname || '',
          lastName: user.lastname || user.last_name || user.lname || '',
          email: user.email || user.emailaddress || '',
          role: user.role || user.userrole || 'student',
          company: user.company || user.organization || '',
          position: user.position || user.jobtitle || user.title || '',
          batch: user.batch || user.year || user.graduationyear || '',
          skills: user.skills ? user.skills.split(';').map(s => s.trim()) : [],
          linkedin: user.linkedin || user.linkedinurl || '',
          github: user.github || user.githuburl || '',
          dob: user.dob || user.dateofbirth || user.birthdate || user.date_of_birth || '',
        });
      }
    }
    
    return users;
  };

  // Process uploaded file
  const handleProcessFile = async () => {
    if (!selectedFile) {
      showNotification('Please select a file first', 'error');
      return;
    }

    setProcessing(true);
    setUploadProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const data = await parseFileContent(selectedFile, fileType);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      setExtractedData(data);
      setActiveStep(1);
      showNotification(`Successfully extracted ${data.length} user records`, 'success');
      
    } catch (error) {
      showNotification(`Error processing file: ${error.message}`, 'error');
    } finally {
      setProcessing(false);
      setUploadProgress(0);
    }
  };

  // Preview extracted data
  const handlePreviewData = (index) => {
    setSelectedPreviewData(extractedData[index]);
    setPreviewDialog(true);
  };

  // Create user accounts
  const handleCreateAccounts = async () => {
    if (extractedData.length === 0) {
      showNotification('No data to import', 'error');
      return;
    }

    setProcessing(true);
    setActiveStep(3);

    try {
      // Prepare user data for bulk creation
      const usersData = extractedData.map(userData => ({
        ...userData,
        // Set password as date of birth in DDMMYYYY format
        password: userData.dob || userData.dateOfBirth || userData.birthdate
          ? (() => { 
              try { 
                const dob = userData.dob || userData.dateOfBirth || userData.birthdate;
                const d = new Date(dob);
                if (isNaN(d.getTime())) {
                  // Try parsing different date formats
                  const dateStr = dob.toString();
                  const dateMatch = dateStr.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
                  if (dateMatch) {
                    const [, day, month, year] = dateMatch;
                    return `${day.padStart(2,'0')}${month.padStart(2,'0')}${year}`;
                  }
                  return 'Default@123';
                }
                const dd = String(d.getDate()).padStart(2,'0');
                const mm = String(d.getMonth()+1).padStart(2,'0');
                const yyyy = d.getFullYear();
                return `${dd}${mm}${yyyy}`;
              } catch { 
                return 'Default@123'; 
              } 
            })()
          : 'Default@123',
        status: 'active'
      }));

      // Use bulk creation API
      const response = await usersAPI.createUsersBulk(usersData);
      const results = response.data.results;

      setImportResults(results);
      showNotification(
        `Import completed: ${results.successful.length} successful, ${results.failed.length} failed`,
        results.failed.length > 0 ? 'warning' : 'success'
      );

    } catch (error) {
      showNotification(`Import failed: ${error.response?.data?.message || error.message}`, 'error');
    } finally {
      setProcessing(false);
    }
  };

  // Reset form
  const handleReset = () => {
    setSelectedFile(null);
    setExtractedData([]);
    setImportResults(null);
    setActiveStep(0);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      <Sidebar open={true} userRole="admin" />
      <Box sx={{ p: 3 , width: '100%' }}>
        
        <Typography variant="h4" gutterBottom>
          Data Import
        </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Upload SQL, MongoDB, or CSV files to extract user data and create accounts
      </Typography>

      {/* Notification */}
      {notification.show && (
        <Alert 
          severity={notification.type} 
          sx={{ mb: 3 }}
          onClose={() => setNotification({ show: false, message: '', type: 'info' })}
        >
          {notification.message}
        </Alert>
      )}

      {/* Progress Stepper */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      <Grid container spacing={3}>
        {/* File Upload Section */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <FileIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Upload File
              </Typography>
              
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>File Type</InputLabel>
                <Select
                  value={fileType}
                  onChange={(e) => setFileType(e.target.value)}
                  label="File Type"
                >
                  {fileTypes.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Box sx={{ mb: 2 }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".sql,.json,.csv"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
                <Button
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  onClick={() => fileInputRef.current?.click()}
                  fullWidth
                  sx={{ mb: 2 }}
                >
                  Select File
                </Button>
                
                {selectedFile && (
                  <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                    <Typography variant="body2">
                      <strong>Selected:</strong> {selectedFile.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Size: {(selectedFile.size / 1024).toFixed(2)} KB
                    </Typography>
                  </Paper>
                )}
              </Box>

              {processing && (
                <Box sx={{ mb: 2 }}>
                  <LinearProgress variant="determinate" value={uploadProgress} />
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Processing... {uploadProgress}%
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Parsing {fileType.toUpperCase()} file and extracting user records
                  </Typography>
                </Box>
              )}

              <Button
                variant="contained"
                onClick={handleProcessFile}
                disabled={!selectedFile || processing}
                fullWidth
                sx={{ mb: 2 }}
              >
                Process File
              </Button>

              <Button
                variant="outlined"
                onClick={handleReset}
                disabled={processing}
                fullWidth
              >
                Reset
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Extracted Data Section */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <DatabaseIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Extracted Data
              </Typography>
              
              {extractedData.length > 0 ? (
                <>
                  <Box sx={{ mb: 2 }}>
                    <Chip 
                      label={`${extractedData.length} records found`}
                      color="primary"
                      icon={<CheckIcon />}
                    />
                  </Box>
                  
                  <List sx={{ maxHeight: 300, overflow: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    {extractedData.slice(0, 10).map((user, index) => (
                      <ListItem key={index} divider>
                        <ListItemText
                          primary={`${user.firstName} ${user.lastName}`}
                          secondary={`${user.email} • ${user.role}`}
                        />
                        <ListItemSecondaryAction>
                          <IconButton onClick={() => handlePreviewData(index)}>
                            <InfoIcon />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                    {extractedData.length > 10 && (
                      <ListItem>
                        <ListItemText
                          primary={`... and ${extractedData.length - 10} more records`}
                          color="text.secondary"
                        />
                      </ListItem>
                    )}
                  </List>

                  <Button
                    variant="contained"
                    startIcon={<PersonAddIcon />}
                    onClick={handleCreateAccounts}
                    disabled={processing}
                    fullWidth
                    sx={{ mt: 2 }}
                  >
                    Create User Accounts
                  </Button>
                </>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <DatabaseIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body2" color="text.secondary">
                    No data extracted yet. Upload and process a file to see results.
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Import Results */}
      {importResults && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Import Results
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'success.light', color: 'white' }}>
                  <Typography variant="h4">{importResults.successful.length}</Typography>
                  <Typography variant="body2">Successful</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'error.light', color: 'white' }}>
                  <Typography variant="h4">{importResults.failed.length}</Typography>
                  <Typography variant="body2">Failed</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.light', color: 'white' }}>
                  <Typography variant="h4">{importResults.total}</Typography>
                  <Typography variant="body2">Total</Typography>
                </Paper>
              </Grid>
            </Grid>

            {importResults.failed.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Failed Imports:
                </Typography>
                <List>
                  {importResults.failed.map((error, index) => (
                    <ListItem key={index}>
                      <ListItemText
                        primary={error.email}
                        secondary={error.error}
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Preview Dialog */}
      <Dialog open={previewDialog} onClose={() => setPreviewDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>User Data Preview</DialogTitle>
        <DialogContent>
          {selectedPreviewData && (
            <Box>
              <Typography variant="h6" gutterBottom>
                {selectedPreviewData.firstName} {selectedPreviewData.lastName}
              </Typography>
              <Divider sx={{ mb: 2 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Email:</Typography>
                  <Typography variant="body1">{selectedPreviewData.email}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Role:</Typography>
                  <Typography variant="body1">{selectedPreviewData.role}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Company:</Typography>
                  <Typography variant="body1">{selectedPreviewData.company || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Position:</Typography>
                  <Typography variant="body1">{selectedPreviewData.position || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Batch:</Typography>
                  <Typography variant="body1">{selectedPreviewData.batch || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Skills:</Typography>
                  <Typography variant="body1">
                    {selectedPreviewData.skills?.length > 0 ? selectedPreviewData.skills.join(', ') : 'N/A'}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
      </Box>
    </Box>
  );
};

export default AdminDataImport;
