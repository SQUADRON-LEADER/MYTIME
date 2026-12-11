import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    IconButton,
    Switch,
    FormControlLabel,
    Divider,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Chip,
    Tab,
    Tabs,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Alert
} from '@mui/material';
import {
    SmartToy as AIIcon,
    Mic as MicIcon,
    MicOff as MicOffIcon,
    RecordVoiceOver as TranscriptIcon,
    AutoAwesome as SmartIcon,
    Summarize as SummaryIcon,
    Lightbulb as InsightIcon,
    Close as CloseIcon,
    ExpandMore as ExpandMoreIcon,
    VolumeOff as NoiseIcon,
    Wallpaper as BackgroundIcon,
    Psychology as BrainIcon
} from '@mui/icons-material';

const AIAssistantPanel = ({ 
    aiFeatures, 
    onClose, 
    isOpen, 
    noiseSuppression, 
    onNoiseSuppressionChange,
    virtualBackground,
    onVirtualBackgroundChange,
    backgroundType,
    onBackgroundTypeChange
}) => {
    const [tabValue, setTabValue] = useState(0);
    const [transcriptionEnabled, setTranscriptionEnabled] = useState(false);
    const [liveTranscript, setLiveTranscript] = useState([]);
    const [smartSuggestion, setSmartSuggestion] = useState('');
    const [meetingInsights, setMeetingInsights] = useState(null);
    const [lastVoiceCommand, setLastVoiceCommand] = useState('');

    useEffect(() => {
        if (aiFeatures && isOpen) {
            // Set up AI callbacks
            aiFeatures.onTranscriptionUpdate = (finalText, interimText) => {
                if (finalText) {
                    setLiveTranscript(prev => [...prev, {
                        text: finalText,
                        timestamp: new Date().toLocaleTimeString(),
                        type: 'final'
                    }]);
                }
            };

            // Set up voice command callback
            const originalVoiceCommand = aiFeatures.onVoiceCommand;
            aiFeatures.onVoiceCommand = (command) => {
                console.log('Voice command in panel:', command);
                setLastVoiceCommand(`${command} (${new Date().toLocaleTimeString()})`);
                if (originalVoiceCommand) {
                    originalVoiceCommand(command);
                }
            };

            // Get smart suggestions periodically
            const suggestionInterval = setInterval(() => {
                setSmartSuggestion(aiFeatures.getSmartSuggestions());
            }, 30000); // Every 30 seconds

            return () => {
                clearInterval(suggestionInterval);
                if (aiFeatures.onTranscriptionUpdate) {
                    aiFeatures.onTranscriptionUpdate = null;
                }
            };
        }
    }, [aiFeatures, isOpen]);

    const handleTranscriptionToggle = async () => {
        if (aiFeatures) {
            try {
                // Request microphone permission first
                await navigator.mediaDevices.getUserMedia({ audio: true });
                
                const newState = aiFeatures.toggleTranscription();
                setTranscriptionEnabled(newState);
                
                if (newState) {
                    console.log('Transcription enabled successfully');
                } else {
                    console.log('Transcription disabled');
                }
            } catch (error) {
                console.error('Microphone permission denied:', error);
                alert('Microphone access is required for live transcription. Please allow microphone access and try again.');
                setTranscriptionEnabled(false);
            }
        }
    };

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const generateMeetingInsights = () => {
        if (aiFeatures) {
            const insights = aiFeatures.getMeetingInsights();
            setMeetingInsights(insights);
        }
    };

    if (!isOpen) return null;

    return (
        <Box sx={{
            position: 'absolute',
            top: 20,
            left: 20,
            width: 400,
            height: '85vh',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: 3,
            boxShadow: '0 16px 40px rgba(0,0,0,0.2)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            overflow: 'hidden',
            zIndex: 1000
        }}>
            <Card sx={{ height: '100%', borderRadius: 3 }}>
                <CardContent sx={{ p: 0, height: '100%', display: 'flex', flexDirection: 'column' }}>
                    {/* Header */}
                    <Box sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        p: 2,
                        background: 'linear-gradient(45deg, #0d9488 30%, #0f766e 90%)',
                        color: 'white'
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <BrainIcon />
                            <Typography variant="h6" fontWeight="bold">
                                AI Assistant
                            </Typography>
                        </Box>
                        <IconButton onClick={onClose} sx={{ color: 'white' }}>
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    {/* Tabs */}
                    <Tabs value={tabValue} onChange={handleTabChange} variant="fullWidth">
                        <Tab label="Live AI" icon={<SmartIcon />} />
                        <Tab label="Transcript" icon={<TranscriptIcon />} />
                        <Tab label="Insights" icon={<InsightIcon />} />
                    </Tabs>

                    {/* Tab Content */}
                    <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
                        {/* Live AI Tab */}
                        {tabValue === 0 && (
                            <Box>
                                {/* Smart Suggestion */}
                                {smartSuggestion && (
                                    <Alert severity="info" sx={{ mb: 2 }}>
                                        <Typography variant="body2">
                                            {smartSuggestion}
                                        </Typography>
                                    </Alert>
                                )}

                                {/* Voice Command Feedback */}
                                {lastVoiceCommand && (
                                    <Alert severity="success" sx={{ mb: 2 }}>
                                        <Typography variant="body2">
                                            🗣️ Last command: {lastVoiceCommand}
                                        </Typography>
                                    </Alert>
                                )}

                                {/* Noise Level Indicator */}
                                {transcriptionEnabled && (
                                    <Card sx={{ mb: 2, backgroundColor: '#f8fafc' }}>
                                        <CardContent sx={{ py: 1 }}>
                                            <Typography variant="subtitle2" gutterBottom>
                                                🎙️ Audio Quality Monitor
                                            </Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Typography variant="body2" sx={{ minWidth: '80px' }}>
                                                    Input Level:
                                                </Typography>
                                                <Box sx={{ 
                                                    width: '100%', 
                                                    height: '8px', 
                                                    backgroundColor: '#e2e8f0', 
                                                    borderRadius: '4px',
                                                    overflow: 'hidden'
                                                }}>
                                                    <Box sx={{
                                                        width: `${Math.min(100, Math.max(0, (Math.random() * 80) + 10))}%`,
                                                        height: '100%',
                                                        backgroundColor: noiseSuppression ? '#10b981' : '#0d9488',
                                                        transition: 'width 0.1s ease-in-out'
                                                    }} />
                                                </Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    {noiseSuppression ? '🔇 Filtered' : '🔊 Raw'}
                                                </Typography>
                                            </Box>
                                            
                                            {noiseSuppression && (
                                                <Box sx={{ mt: 1 }}>
                                                    <Typography variant="caption" sx={{ 
                                                        color: '#059669',
                                                        fontWeight: 'medium'
                                                    }}>
                                                        ✓ AI Noise Suppression Active
                                                    </Typography>
                                                </Box>
                                            )}
                                        </CardContent>
                                    </Card>
                                )}

                                {/* AI Features Controls */}
                                <Typography variant="h6" gutterBottom>
                                    🤖 AI Features
                                </Typography>

                                {/* Debug Info */}
                                <Alert severity="info" sx={{ mb: 2, fontSize: '0.8rem' }}>
                                    Browser: {navigator.userAgent.includes('Chrome') ? 'Chrome ✓' : 
                                             navigator.userAgent.includes('Edge') ? 'Edge ✓' : 
                                             navigator.userAgent.includes('Safari') ? 'Safari ✓' : 'Other'}
                                    <br />
                                    Speech API: {'webkitSpeechRecognition' in window || 'SpeechRecognition' in window ? '✓ Available' : '✗ Not Available'}
                                </Alert>

                                <List>
                                    <ListItem>
                                        <ListItemIcon>
                                            <TranscriptIcon color={transcriptionEnabled ? "primary" : "disabled"} />
                                        </ListItemIcon>
                                        <ListItemText 
                                            primary="Live Transcription"
                                            secondary="Real-time speech-to-text conversion"
                                        />
                                        <Switch
                                            checked={transcriptionEnabled}
                                            onChange={handleTranscriptionToggle}
                                        />
                                    </ListItem>

                                    <ListItem>
                                        <ListItemIcon>
                                            <NoiseIcon color={noiseSuppression ? "primary" : "disabled"} />
                                        </ListItemIcon>
                                        <ListItemText 
                                            primary="AI Noise Suppression"
                                            secondary="Reduce background noise"
                                        />
                                        <Switch
                                            checked={noiseSuppression}
                                            onChange={(e) => onNoiseSuppressionChange?.(e.target.checked)}
                                        />
                                    </ListItem>

                                    <ListItem>
                                        <ListItemIcon>
                                            <BackgroundIcon color={virtualBackground ? "primary" : "disabled"} />
                                        </ListItemIcon>
                                        <ListItemText 
                                            primary="Virtual Background"
                                            secondary="AI-powered background replacement"
                                        />
                                        <Switch
                                            checked={virtualBackground}
                                            onChange={(e) => onVirtualBackgroundChange?.(e.target.checked)}
                                        />
                                    </ListItem>
                                </List>

                                {/* Background Type Selection */}
                                {virtualBackground && (
                                    <Box sx={{ mb: 2 }}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            🎭 Background Options
                                        </Typography>
                                        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
                                            {[
                                                { type: 'blur', label: 'Blur', emoji: '🌫️' },
                                                { type: 'office', label: 'Office', emoji: '🏢' },
                                                { type: 'nature', label: 'Nature', emoji: '🌲' },
                                                { type: 'gradient', label: 'Gradient', emoji: '🌈' },
                                                { type: 'space', label: 'Space', emoji: '🌌' }
                                            ].map((bg) => (
                                                <Button
                                                    key={bg.type}
                                                    variant={backgroundType === bg.type ? "contained" : "outlined"}
                                                    size="small"
                                                    onClick={() => onBackgroundTypeChange?.(bg.type)}
                                                    sx={{ 
                                                        minWidth: 'auto',
                                                        aspectRatio: '1',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        gap: 0.5,
                                                        fontSize: '0.7rem'
                                                    }}
                                                >
                                                    <span style={{ fontSize: '1.2rem' }}>{bg.emoji}</span>
                                                    {bg.label}
                                                </Button>
                                            ))}
                                        </Box>
                                    </Box>
                                )}

                                <Divider sx={{ my: 2 }} />

                                {/* Voice Commands Help */}
                                <Accordion>
                                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                        <Typography variant="subtitle1">
                                            🗣️ Voice Commands {transcriptionEnabled && '(Active)'}
                                        </Typography>
                                    </AccordionSummary>
                                    <AccordionDetails>
                                        {!transcriptionEnabled && (
                                            <Alert severity="warning" sx={{ mb: 2 }}>
                                                Enable live transcription first to use voice commands
                                            </Alert>
                                        )}
                                        
                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                            Try saying any of these commands:
                                        </Typography>
                                        <List dense>
                                            <ListItem>
                                                <Chip label="Mute microphone" size="small" variant="outlined" />
                                            </ListItem>
                                            <ListItem>
                                                <Chip label="Unmute microphone" size="small" variant="outlined" />
                                            </ListItem>
                                            <ListItem>
                                                <Chip label="Turn off camera" size="small" variant="outlined" />
                                            </ListItem>
                                            <ListItem>
                                                <Chip label="Turn on camera" size="small" variant="outlined" />
                                            </ListItem>
                                            <ListItem>
                                                <Chip label="Share screen" size="small" variant="outlined" />
                                            </ListItem>
                                            <ListItem>
                                                <Chip label="Open chat" size="small" variant="outlined" />
                                            </ListItem>
                                            <ListItem>
                                                <Chip label="End meeting" size="small" variant="outlined" />
                                            </ListItem>
                                        </List>
                                        
                                        {/* Test Voice Command */}
                                        <Button 
                                            variant="outlined" 
                                            size="small" 
                                            onClick={() => {
                                                if (aiFeatures && aiFeatures.onVoiceCommand) {
                                                    aiFeatures.analyzeForKeywords("mute microphone");
                                                }
                                            }}
                                            sx={{ mt: 2 }}
                                            disabled={!transcriptionEnabled}
                                        >
                                            Test "Mute" Command
                                        </Button>
                                    </AccordionDetails>
                                </Accordion>
                            </Box>
                        )}

                        {/* Live Transcript Tab */}
                        {tabValue === 1 && (
                            <Box>
                                <Typography variant="h6" gutterBottom>
                                    📝 Live Transcript
                                </Typography>
                                
                                {!transcriptionEnabled ? (
                                    <Alert severity="warning" sx={{ mb: 2 }}>
                                        Enable live transcription to see real-time speech-to-text.
                                        <br />
                                        <small>Note: Requires microphone permission and works best in Chrome/Edge.</small>
                                    </Alert>
                                ) : (
                                    <>
                                        <Alert severity="success" sx={{ mb: 2 }}>
                                            🎤 Live transcription is active. Start speaking to see real-time text.
                                        </Alert>
                                        <Box sx={{
                                            maxHeight: 300,
                                            overflow: 'auto',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: 2,
                                            p: 2,
                                            backgroundColor: '#f8fafc'
                                        }}>
                                            {liveTranscript.length === 0 ? (
                                                <Typography variant="body2" color="text.secondary" style={{ fontStyle: 'italic' }}>
                                                    🎙️ Listening... Start speaking to see transcript appear here.
                                                </Typography>
                                            ) : (
                                                liveTranscript.map((entry, index) => (
                                                    <Box key={index} sx={{ mb: 1, p: 1, bgcolor: 'white', borderRadius: 1 }}>
                                                        <Typography variant="caption" color="primary" sx={{ fontWeight: 'bold' }}>
                                                            {entry.timestamp}
                                                        </Typography>
                                                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                                                            {entry.text}
                                                        </Typography>
                                                    </Box>
                                                ))
                                            )}
                                        </Box>
                                    </>
                                )}
                            </Box>
                        )}

                        {/* Insights Tab */}
                        {tabValue === 2 && (
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Typography variant="h6">
                                        📊 Meeting Insights
                                    </Typography>
                                    <Button 
                                        variant="outlined" 
                                        size="small"
                                        onClick={generateMeetingInsights}
                                        startIcon={<SummaryIcon />}
                                    >
                                        Generate
                                    </Button>
                                </Box>

                                {meetingInsights ? (
                                    <Box>
                                        <Accordion defaultExpanded>
                                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                <Typography variant="subtitle1">📋 Summary</Typography>
                                            </AccordionSummary>
                                            <AccordionDetails>
                                                <Typography variant="body2">
                                                    {meetingInsights.summary}
                                                </Typography>
                                            </AccordionDetails>
                                        </Accordion>

                                        <Accordion>
                                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                <Typography variant="subtitle1">🎯 Key Topics</Typography>
                                            </AccordionSummary>
                                            <AccordionDetails>
                                                {meetingInsights.keyTopics?.map((topic, index) => (
                                                    <Chip 
                                                        key={index}
                                                        label={`${topic.topic} (${topic.mentions})`}
                                                        size="small"
                                                        sx={{ mr: 1, mb: 1 }}
                                                        variant="outlined"
                                                    />
                                                ))}
                                            </AccordionDetails>
                                        </Accordion>

                                        <Accordion>
                                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                <Typography variant="subtitle1">✅ Action Items</Typography>
                                            </AccordionSummary>
                                            <AccordionDetails>
                                                {meetingInsights.actionItems?.length > 0 ? (
                                                    meetingInsights.actionItems.map((item, index) => (
                                                        <Box key={index} sx={{ mb: 1 }}>
                                                            <Typography variant="body2" color="primary">
                                                                {item.timestamp}
                                                            </Typography>
                                                            <Typography variant="body2">
                                                                {item.content}
                                                            </Typography>
                                                        </Box>
                                                    ))
                                                ) : (
                                                    <Typography variant="body2" color="text.secondary">
                                                        No action items identified yet
                                                    </Typography>
                                                )}
                                            </AccordionDetails>
                                        </Accordion>
                                    </Box>
                                ) : (
                                    <Alert severity="info">
                                        Click "Generate" to analyze the current meeting and get AI-powered insights
                                    </Alert>
                                )}
                            </Box>
                        )}
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
};

export default AIAssistantPanel;