import * as React from 'react';
import {
    Avatar,
    Button,
    CssBaseline,
    TextField,
    Box,
    Grid,
    Typography,
    Container,
    Card,
    CardContent,
    Fade,
    Slide,
    IconButton,
    InputAdornment,
    Alert,
    Snackbar
} from '@mui/material';
import {
    LockOutlined as LockOutlinedIcon,
    Person as PersonIcon,
    Visibility,
    VisibilityOff,
    VideoCall as VideoCallIcon,
    Login as LoginIcon,
    PersonAdd as PersonAddIcon
} from '@mui/icons-material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { AuthContext } from '../contexts/AuthContext';

const theme = createTheme({
    palette: {
        primary: {
            
            main: '#0d9488',
            light: '#5eead4',
            dark: '#0f766e',
        },
        secondary: {
            
            main: '#475569',
            light: '#94a3b8',
            dark: '#334155',
        },
        background: {
            
            default: 'linear-gradient(135deg, #0f6f68 0%, #0b5a56 100%)',
        },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        h4: {
            fontWeight: 700,
        },
        h6: {
            fontWeight: 600,
        },
    },
    shape: {
        borderRadius: 16,
    },
});

export default function Authentication() {
    const [username, setUsername] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [name, setName] = React.useState('');
    const [error, setError] = React.useState('');
    const [message, setMessage] = React.useState('');
    const [formState, setFormState] = React.useState(0);
    const [open, setOpen] = React.useState(false);
    const [showPassword, setShowPassword] = React.useState(false);
    const [loading, setLoading] = React.useState(false);

    const { handleRegister, handleLogin } = React.useContext(AuthContext);

    const handleAuth = async () => {
        setLoading(true);
        setError('');
        
        try {
            if (formState === 0) {
                await handleLogin(username, password);
            } else {
                const result = await handleRegister(name, username, password);
                setUsername('');
                setName('');
                setPassword('');
                setMessage(result);
                setOpen(true);
                setFormState(0);
            }
        } catch (err) {
            console.log(err);
            const message = err.response?.data?.message || 'An error occurred';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const switchForm = (newState) => {
        setFormState(newState);
        setError('');
        setUsername('');
        setPassword('');
        setName('');
    };

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box
                sx={{
                    minHeight: '100vh',
                    background: 'linear-gradient(135deg, #0f6f68 0%, #0b5a56 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 2,
                }}
            >
                <Container maxWidth="lg">
                    <Grid container spacing={0} alignItems="center" justifyContent="center">
                        {/* Left Side - Branding */}
                        <Grid item xs={12} md={6} sx={{ display: { xs: 'none', md: 'flex' } }}>
                            <Slide direction="right" in={true} timeout={1000}>
                                <Box
                                    sx={{
                                        textAlign: 'center',
                                        color: 'white',
                                        padding: 4,
                                    }}
                                >
                                    <Box
                                        sx={{
                                            width: 120,
                                            height: 120,
                                            backgroundColor: 'rgba(255, 255, 255, 0.25)',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            margin: '0 auto 2rem',
                                            backdropFilter: 'blur(15px)',
                                            border: '2px solid rgba(255, 255, 255, 0.4)',
                                            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                                        }}
                                    >
                                        <VideoCallIcon sx={{ fontSize: 60, color: '#f8fafc' }} />
                                    </Box>
                                    
                                    <Typography variant="h3" gutterBottom sx={{ 
                                        fontWeight: 'bold',
                                        color: '#f8fafc',
                                        textShadow: '2px 2px 8px rgba(0,0,0,0.4)',
                                        letterSpacing: '0.5px'
                                    }}>
                                        Welcome to Tidewell
                                    </Typography>
                                    
                                    <Typography variant="h6" sx={{ 
                                        opacity: 0.95, 
                                        mb: 4,
                                        color: '#e2e8f0',
                                        textShadow: '1px 1px 4px rgba(0,0,0,0.3)',
                                        fontSize: '1.1rem'
                                    }}>
                                        Connect with friends and family through high-quality video calls
                                    </Typography>

                                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, mt: 4 }}>
                                        <Box sx={{ textAlign: 'center' }}>
                                            <Box
                                                sx={{
                                                    width: 80,
                                                    height: 80,
                                                    backgroundColor: 'rgba(255, 255, 255, 0.25)',
                                                    borderRadius: '50%',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    margin: '0 auto 1rem',
                                                    backdropFilter: 'blur(10px)',
                                                }}
                                            >
                                                <Typography variant="h5" sx={{ 
                                                    fontWeight: 'bold',
                                                    color: '#f8fafc',
                                                    textShadow: '1px 1px 3px rgba(0,0,0,0.3)'
                                                }}>
                                                    HD
                                                </Typography>
                                            </Box>
                                            <Typography variant="body2" sx={{ 
                                                color: '#e2e8f0',
                                                textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
                                            }}>High Quality</Typography>
                                        </Box>
                                        
                                        <Box sx={{ textAlign: 'center' }}>
                                            <Box
                                                sx={{
                                                    width: 80,
                                                    height: 80,
                                                    backgroundColor: 'rgba(255, 255, 255, 0.25)',
                                                    borderRadius: '50%',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    margin: '0 auto 1rem',
                                                    backdropFilter: 'blur(10px)',
                                                }}
                                            >
                                                <Typography variant="h5" sx={{ 
                                                    fontWeight: 'bold',
                                                    color: '#f8fafc',
                                                    textShadow: '1px 1px 3px rgba(0,0,0,0.3)'
                                                }}>
                                                    ∞
                                                </Typography>
                                            </Box>
                                            <Typography variant="body2" sx={{ 
                                                color: '#e2e8f0',
                                                textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
                                            }}>Unlimited</Typography>
                                        </Box>
                                        
                                        <Box sx={{ textAlign: 'center' }}>
                                            <Box
                                                sx={{
                                                    width: 80,
                                                    height: 80,
                                                    backgroundColor: 'rgba(255, 255, 255, 0.25)',
                                                    borderRadius: '50%',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    margin: '0 auto 1rem',
                                                    backdropFilter: 'blur(10px)',
                                                }}
                                            >
                                                <Typography variant="h5" sx={{ 
                                                    fontWeight: 'bold',
                                                    color: '#f8fafc',
                                                    textShadow: '1px 1px 3px rgba(0,0,0,0.3)'
                                                }}>
                                                    🔒
                                                </Typography>
                                            </Box>
                                            <Typography variant="body2" sx={{ 
                                                color: '#e2e8f0',
                                                textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
                                            }}>Secure</Typography>
                                        </Box>
                                    </Box>
                                </Box>
                            </Slide>
                        </Grid>

                        {/* Right Side - Authentication Form */}
                        <Grid item xs={12} md={6}>
                            <Fade in={true} timeout={1200}>
                                <Card
                                    elevation={24}
                                    sx={{
                                        maxWidth: 480,
                                        margin: '0 auto',
                                        backgroundColor: 'rgba(255, 255, 255, 0.98)',
                                        backdropFilter: 'blur(20px)',
                                        borderRadius: 4,
                                        border: '1px solid rgba(255, 255, 255, 0.3)',
                                        boxShadow: '0 16px 40px rgba(0,0,0,0.15)',
                                    }}
                                >
                                    <CardContent sx={{ padding: 4 }}>
                                        {/* Avatar and Title */}
                                        <Box sx={{ textAlign: 'center', mb: 3 }}>
                                            <Avatar
                                                sx={{
                                                    m: '0 auto 1rem',
                                                    bgcolor: 'primary.main',
                                                    width: 64,
                                                    height: 64,
                                                }}
                                            >
                                                <LockOutlinedIcon sx={{ fontSize: 32 }} />
                                            </Avatar>
                                            
                                            <Typography variant="h4" gutterBottom>
                                                {formState === 0 ? 'Welcome Back' : 'Join Tidewell'}
                                            </Typography>
                                            
                                            <Typography variant="body1" color="text.secondary">
                                                {formState === 0 
                                                    ? 'Sign in to your account to continue' 
                                                    : 'Create your account to get started'
                                                }
                                            </Typography>
                                        </Box>

                                        {/* Form Toggle Buttons */}
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                mb: 3,
                                                // subtle teal-tinted background for the toggle
                                                backgroundColor: 'rgba(15, 111, 104, 0.06)',
                                                borderRadius: 2,
                                                padding: 0.5,
                                            }}
                                        >
                                            <Button
                                                fullWidth
                                                variant={formState === 0 ? 'contained' : 'text'}
                                                onClick={() => switchForm(0)}
                                                startIcon={<LoginIcon />}
                                                sx={{
                                                    borderRadius: 1.5,
                                                    textTransform: 'none',
                                                    fontWeight: 600,
                                                }}
                                            >
                                                Sign In
                                            </Button>
                                            <Button
                                                fullWidth
                                                variant={formState === 1 ? 'contained' : 'text'}
                                                onClick={() => switchForm(1)}
                                                startIcon={<PersonAddIcon />}
                                                sx={{
                                                    borderRadius: 1.5,
                                                    textTransform: 'none',
                                                    fontWeight: 600,
                                                }}
                                            >
                                                Sign Up
                                            </Button>
                                        </Box>

                                        {/* Form Fields */}
                                        <Box component="form" noValidate sx={{ mt: 1 }}>
                                            {formState === 1 && (
                                                <Slide direction="down" in={formState === 1} timeout={300}>
                                                    <TextField
                                                        margin="normal"
                                                        required
                                                        fullWidth
                                                        id="name"
                                                        label="Full Name"
                                                        name="name"
                                                        value={name}
                                                        onChange={(e) => setName(e.target.value)}
                                                        InputProps={{
                                                            startAdornment: (
                                                                <InputAdornment position="start">
                                                                    <PersonIcon color="primary" />
                                                                </InputAdornment>
                                                            ),
                                                        }}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                borderRadius: 2,
                                                            },
                                                        }}
                                                    />
                                                </Slide>
                                            )}

                                            <TextField
                                                margin="normal"
                                                required
                                                fullWidth
                                                id="username"
                                                label="Username"
                                                name="username"
                                                value={username}
                                                onChange={(e) => setUsername(e.target.value)}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <PersonIcon color="primary" />
                                                        </InputAdornment>
                                                    ),
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2,
                                                    },
                                                }}
                                            />

                                            <TextField
                                                margin="normal"
                                                required
                                                fullWidth
                                                name="password"
                                                label="Password"
                                                type={showPassword ? 'text' : 'password'}
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <LockOutlinedIcon color="primary" />
                                                        </InputAdornment>
                                                    ),
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <IconButton
                                                                onClick={togglePasswordVisibility}
                                                                edge="end"
                                                            >
                                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                                            </IconButton>
                                                        </InputAdornment>
                                                    ),
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2,
                                                    },
                                                }}
                                            />

                                            {error && (
                                                <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                                                    {error}
                                                </Alert>
                                            )}

                                            <Button
                                                type="button"
                                                fullWidth
                                                variant="contained"
                                                size="large"
                                                onClick={handleAuth}
                                                disabled={loading}
                                                sx={{
                                                    mt: 3,
                                                    mb: 2,
                                                    py: 1.5,
                                                    borderRadius: 2,
                                                    textTransform: 'none',
                                                    fontSize: '1.1rem',
                                                    fontWeight: 600,
                                                    background: 'linear-gradient(45deg, #0f6f68 30%, #0b5a56 90%)',
                                                    '&:hover': {
                                                        background: 'linear-gradient(45deg, #0b5a56 30%, #084941 90%)',
                                                    },
                                                }}
                                            >
                                                {loading ? 'Please wait...' : (formState === 0 ? 'Sign In' : 'Create Account')}
                                            </Button>

                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                align="center"
                                                sx={{ mt: 2 }}
                                            >
                                                {formState === 0 ? "Don't have an account? " : "Already have an account? "}
                                                <Button
                                                    variant="text"
                                                    onClick={() => switchForm(formState === 0 ? 1 : 0)}
                                                    sx={{ textTransform: 'none', fontWeight: 600 }}
                                                >
                                                    {formState === 0 ? 'Sign up here' : 'Sign in here'}
                                                </Button>
                                            </Typography>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Fade>
                        </Grid>
                    </Grid>
                </Container>

                <Snackbar
                    open={open}
                    autoHideDuration={4000}
                    onClose={() => setOpen(false)}
                    anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                >
                    <Alert
                        onClose={() => setOpen(false)}
                        severity="success"
                        sx={{ width: '100%', borderRadius: 2 }}
                    >
                        {message}
                    </Alert>
                </Snackbar>
            </Box>
        </ThemeProvider>
    );
}