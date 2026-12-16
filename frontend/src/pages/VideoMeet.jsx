import React, { useEffect, useRef, useState } from 'react'
import io from "socket.io-client";
import { 
    Badge, 
    IconButton, 
    TextField, 
    Button, 
    Box, 
    Typography, 
    Card, 
    CardContent, 
    Container,
    Avatar,
    Fade,
    Tooltip
} from '@mui/material';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff'
import PersonIcon from '@mui/icons-material/Person';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import styles from "../styles/videoComponent.module.css";
import CallEndIcon from '@mui/icons-material/CallEnd'
import MicIcon from '@mui/icons-material/Mic'
import MicOffIcon from '@mui/icons-material/MicOff'
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare'
import ChatIcon from '@mui/icons-material/Chat'
import SmartToyIcon from '@mui/icons-material/SmartToy';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import PhotoCameraBackIcon from '@mui/icons-material/PhotoCameraBack';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import StopIcon from '@mui/icons-material/Stop';
import server from '../environment';
import AIFeatures from '../utils/aiFeatures';
import AIAssistantPanel from '../components/AIAssistantPanel';

const server_url = server;

var connections = {};

const peerConfigConnections = {
    "iceServers": [
        { "urls": "stun:stun.l.google.com:19302" }
    ]
}

export default function VideoMeetComponent() {

    var socketRef = useRef();
    let socketIdRef = useRef();

    let localVideoref = useRef();

    let [videoAvailable, setVideoAvailable] = useState(true);

    let [audioAvailable, setAudioAvailable] = useState(true);

    let [video, setVideo] = useState([]);

    let [audio, setAudio] = useState();

    let [screen, setScreen] = useState();

    let [showModal, setModal] = useState(true);

    let [screenAvailable, setScreenAvailable] = useState();

    let [messages, setMessages] = useState([])

    let [message, setMessage] = useState("");

    let [newMessages, setNewMessages] = useState(3);

    let [askForUsername, setAskForUsername] = useState(true);

    let [username, setUsername] = useState("");

    const videoRef = useRef([])

    let [videos, setVideos] = useState([])

    // AI Features State
    const [aiFeatures] = useState(() => new AIFeatures());
    const [showAIPanel, setShowAIPanel] = useState(false);
    const [aiNotification, setAiNotification] = useState('');
    const [noiseSuppression, setNoiseSuppression] = useState(false);
    const [noiseLevel, setNoiseLevel] = useState(0);
    const [virtualBackground, setVirtualBackground] = useState(false);
    const [backgroundType, setBackgroundType] = useState('blur');
    
    // Recording State
    const [isRecording, setIsRecording] = useState(false);
    const [recordingStartTime, setRecordingStartTime] = useState(null);
    const [recordingDuration, setRecordingDuration] = useState(0);
    const [mediaRecorder, setMediaRecorder] = useState(null);
    const [recordedChunks, setRecordedChunks] = useState([]);

    // TODO
    // if(isChrome() === false) {


    // }

    useEffect(() => {
        console.log("HELLO")
        getPermissions();

        // Initialize AI Features
        if (aiFeatures) {
            console.log('Initializing AI features...');
            
            aiFeatures.onVoiceCommand = (command) => {
                console.log('Voice command received in VideoMeet:', command);
                setAiNotification(`🗣️ Voice: ${command.replace('_', ' ')}`);
                setTimeout(() => setAiNotification(''), 4000);
                
                switch(command) {
                    case 'mute_audio':
                        console.log('Executing mute audio');
                        setAudio(false);
                        break;
                    case 'unmute_audio':
                        console.log('Executing unmute audio');
                        setAudio(true);
                        break;
                    case 'disable_video':
                        console.log('Executing disable video');
                        setVideo(false);
                        break;
                    case 'enable_video':
                        console.log('Executing enable video');
                        setVideo(true);
                        break;
                    case 'end_call':
                        console.log('Executing end call');
                        handleEndCall();
                        break;
                    case 'share_screen':
                        console.log('Executing share screen');
                        setScreen(true);
                        break;
                    case 'open_chat':
                        console.log('Executing open chat');
                        setModal(true);
                        break;
                    case 'close_chat':
                        console.log('Executing close chat');
                        setModal(false);
                        break;
                    case 'start_recording':
                        console.log('Executing start recording');
                        if (!isRecording) {
                            startRecording();
                        }
                        break;
                    case 'stop_recording':
                        console.log('Executing stop recording');
                        if (isRecording) {
                            stopRecording();
                        }
                        break;
                    default:
                        console.log('Unknown voice command:', command);
                        break;
                }
            };
            
            // Test if speech recognition is available
            const isAvailable = aiFeatures.initializeSpeechRecognition();
            console.log('Speech recognition available:', isAvailable);
        }

    })

    // Recording timer update effect
    useEffect(() => {
        let interval = null;
        if (isRecording && recordingStartTime) {
            interval = setInterval(() => {
                setRecordingDuration(Math.floor((Date.now() - recordingStartTime) / 1000));
            }, 1000);
        } else {
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [isRecording, recordingStartTime]);

    let getDislayMedia = () => {
        if (screen) {
            if (navigator.mediaDevices.getDisplayMedia) {
                navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
                    .then(getDislayMediaSuccess)
                    .then((stream) => { })
                    .catch((e) => console.log(e))
            }
        }
    }

    const getPermissions = async () => {
        try {
            const videoPermission = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoPermission) {
                setVideoAvailable(true);
                console.log('Video permission granted');
            } else {
                setVideoAvailable(false);
                console.log('Video permission denied');
            }

            const audioPermission = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (audioPermission) {
                setAudioAvailable(true);
                console.log('Audio permission granted');
            } else {
                setAudioAvailable(false);
                console.log('Audio permission denied');
            }

            if (navigator.mediaDevices.getDisplayMedia) {
                setScreenAvailable(true);
            } else {
                setScreenAvailable(false);
            }

            if (videoAvailable || audioAvailable) {
                const userMediaStream = await navigator.mediaDevices.getUserMedia({ video: videoAvailable, audio: audioAvailable });
                if (userMediaStream) {
                    window.localStream = userMediaStream;
                    if (localVideoref.current) {
                        localVideoref.current.srcObject = userMediaStream;
                    }
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        if (video !== undefined && audio !== undefined) {
            getUserMedia();
            console.log("SET STATE HAS ", video, audio);

        }


    }, [video, audio])
    let getMedia = () => {
        setVideo(videoAvailable);
        setAudio(audioAvailable);
        connectToSocketServer();

    }




    let getUserMediaSuccess = async (stream) => {
        try {
            window.localStream.getTracks().forEach(track => track.stop())
        } catch (e) { console.log(e) }

        // Apply noise suppression to audio tracks if enabled
        let processedStream = stream;
        if (noiseSuppression && aiFeatures) {
            console.log('Applying noise suppression to stream...');
            try {
                processedStream = await aiFeatures.enableNoiseSuppression(stream);
                console.log('Noise suppression applied successfully');
            } catch (error) {
                console.error('Failed to apply noise suppression:', error);
                processedStream = stream; // Fall back to original stream
            }
        }

        window.localStream = processedStream
        localVideoref.current.srcObject = processedStream

        for (let id in connections) {
            if (id === socketIdRef.current) continue

            connections[id].addStream(window.localStream)

            connections[id].createOffer().then((description) => {
                console.log(description)
                connections[id].setLocalDescription(description)
                    .then(() => {
                        socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                    })
                    .catch(e => console.log(e))
            })
        }

        processedStream.getTracks().forEach(track => track.onended = () => {
            setVideo(false);
            setAudio(false);

            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { console.log(e) }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()])
            window.localStream = blackSilence()
            localVideoref.current.srcObject = window.localStream

            for (let id in connections) {
                connections[id].addStream(window.localStream)

                connections[id].createOffer().then((description) => {
                    connections[id].setLocalDescription(description)
                        .then(() => {
                            socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                        })
                        .catch(e => console.log(e))
                })
            }
        })
    }

    let getUserMedia = () => {
        if ((video && videoAvailable) || (audio && audioAvailable)) {
            navigator.mediaDevices.getUserMedia({ video: video, audio: audio })
                .then(getUserMediaSuccess)
                .then((stream) => { })
                .catch((e) => console.log(e))
        } else {
            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { }
        }
    }





    let getDislayMediaSuccess = (stream) => {
        console.log("HERE")
        try {
            window.localStream.getTracks().forEach(track => track.stop())
        } catch (e) { console.log(e) }

        window.localStream = stream
        localVideoref.current.srcObject = stream

        for (let id in connections) {
            if (id === socketIdRef.current) continue

            connections[id].addStream(window.localStream)

            connections[id].createOffer().then((description) => {
                connections[id].setLocalDescription(description)
                    .then(() => {
                        socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
                    })
                    .catch(e => console.log(e))
            })
        }

        stream.getTracks().forEach(track => track.onended = () => {
            setScreen(false)

            try {
                let tracks = localVideoref.current.srcObject.getTracks()
                tracks.forEach(track => track.stop())
            } catch (e) { console.log(e) }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()])
            window.localStream = blackSilence()
            localVideoref.current.srcObject = window.localStream

            getUserMedia()

        })
    }

    let gotMessageFromServer = (fromId, message) => {
        var signal = JSON.parse(message)

        if (fromId !== socketIdRef.current) {
            if (signal.sdp) {
                connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
                    if (signal.sdp.type === 'offer') {
                        connections[fromId].createAnswer().then((description) => {
                            connections[fromId].setLocalDescription(description).then(() => {
                                socketRef.current.emit('signal', fromId, JSON.stringify({ 'sdp': connections[fromId].localDescription }))
                            }).catch(e => console.log(e))
                        }).catch(e => console.log(e))
                    }
                }).catch(e => console.log(e))
            }

            if (signal.ice) {
                connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch(e => console.log(e))
            }
        }
    }




    let connectToSocketServer = () => {
        socketRef.current = io.connect(server_url, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionAttempts: 10,
            timeout: 10000
        })

        socketRef.current.on('signal', gotMessageFromServer)

        socketRef.current.on('connect', () => {
            socketRef.current.emit('join-call', window.location.href)
            socketIdRef.current = socketRef.current.id

            socketRef.current.on('chat-message', addMessage)

            socketRef.current.on('user-left', (id) => {
                setVideos((videos) => videos.filter((video) => video.socketId !== id))
            })

            socketRef.current.on('user-joined', (id, clients) => {
                clients.forEach((socketListId) => {

                    connections[socketListId] = new RTCPeerConnection(peerConfigConnections)
                    // Wait for their ice candidate       
                    connections[socketListId].onicecandidate = function (event) {
                        if (event.candidate != null) {
                            socketRef.current.emit('signal', socketListId, JSON.stringify({ 'ice': event.candidate }))
                        }
                    }

                    // Wait for their video stream
                    connections[socketListId].onaddstream = (event) => {
                        console.log("BEFORE:", videoRef.current);
                        console.log("FINDING ID: ", socketListId);

                        let videoExists = videoRef.current.find(video => video.socketId === socketListId);

                        if (videoExists) {
                            console.log("FOUND EXISTING");

                            // Update the stream of the existing video
                            setVideos(videos => {
                                const updatedVideos = videos.map(video =>
                                    video.socketId === socketListId ? { ...video, stream: event.stream } : video
                                );
                                videoRef.current = updatedVideos;
                                return updatedVideos;
                            });
                        } else {
                            // Create a new video
                            console.log("CREATING NEW");
                            let newVideo = {
                                socketId: socketListId,
                                stream: event.stream,
                                autoplay: true,
                                playsinline: true
                            };

                            setVideos(videos => {
                                const updatedVideos = [...videos, newVideo];
                                videoRef.current = updatedVideos;
                                return updatedVideos;
                            });
                        }
                    };


                    // Add the local video stream
                    if (window.localStream !== undefined && window.localStream !== null) {
                        connections[socketListId].addStream(window.localStream)
                    } else {
                        let blackSilence = (...args) => new MediaStream([black(...args), silence()])
                        window.localStream = blackSilence()
                        connections[socketListId].addStream(window.localStream)
                    }
                })

                if (id === socketIdRef.current) {
                    for (let id2 in connections) {
                        if (id2 === socketIdRef.current) continue

                        try {
                            connections[id2].addStream(window.localStream)
                        } catch (e) { }

                        connections[id2].createOffer().then((description) => {
                            connections[id2].setLocalDescription(description)
                                .then(() => {
                                    socketRef.current.emit('signal', id2, JSON.stringify({ 'sdp': connections[id2].localDescription }))
                                })
                                .catch(e => console.log(e))
                        })
                    }
                }
            })
        })
    }

    let silence = () => {
        let ctx = new AudioContext()
        let oscillator = ctx.createOscillator()
        let dst = oscillator.connect(ctx.createMediaStreamDestination())
        oscillator.start()
        ctx.resume()
        return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false })
    }
    let black = ({ width = 640, height = 480 } = {}) => {
        let canvas = Object.assign(document.createElement("canvas"), { width, height })
        canvas.getContext('2d').fillRect(0, 0, width, height)
        let stream = canvas.captureStream()
        return Object.assign(stream.getVideoTracks()[0], { enabled: false })
    }

    let handleVideo = () => {
        setVideo(!video);
        // getUserMedia();
    }
    let handleAudio = () => {
        setAudio(!audio)
        // getUserMedia();
    }

    useEffect(() => {
        if (screen !== undefined) {
            getDislayMedia();
        }
    }, [screen])
    let handleScreen = () => {
        setScreen(!screen);
    }

    let handleEndCall = () => {
        try {
            let tracks = localVideoref.current.srcObject.getTracks()
            tracks.forEach(track => track.stop())
        } catch (e) { }
        window.location.href = "/"
    }

    let openChat = () => {
        setModal(true);
        setNewMessages(0);
    }
    let closeChat = () => {
        setModal(false);
    }
    let handleMessage = (e) => {
        setMessage(e.target.value);
    }

    const addMessage = (data, sender, socketIdSender) => {
        setMessages((prevMessages) => [
            ...prevMessages,
            { sender: sender, data: data }
        ]);
        if (socketIdSender !== socketIdRef.current) {
            setNewMessages((prevNewMessages) => prevNewMessages + 1);
        }
    };



    let sendMessage = () => {
        console.log(socketRef.current);
        socketRef.current.emit('chat-message', message, username)
        setMessage("");

        // this.setState({ message: "", sender: username })
    }

    // Recording functions
    const formatTime = (seconds) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        if (hrs > 0) {
            return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const startRecording = async () => {
        try {
            // Get both screen and audio for recording
            const displayStream = await navigator.mediaDevices.getDisplayMedia({
                video: { mediaSource: 'screen' },
                audio: true
            });

            // Also capture microphone audio if available
            let micStream = null;
            try {
                micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            } catch (err) {
                console.log('Microphone not available for recording:', err);
            }

            // Create combined stream
            const recordingStream = new MediaStream();
            
            // Add video track from screen
            displayStream.getVideoTracks().forEach(track => {
                recordingStream.addTrack(track);
            });

            // Add audio tracks
            displayStream.getAudioTracks().forEach(track => {
                recordingStream.addTrack(track);
            });
            
            if (micStream) {
                micStream.getAudioTracks().forEach(track => {
                    recordingStream.addTrack(track);
                });
            }

            // Setup MediaRecorder
            const recorder = new MediaRecorder(recordingStream, {
                mimeType: 'video/webm;codecs=vp8,opus'
            });

            const chunks = [];
            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunks.push(event.data);
                }
            };

            recorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                
                // Create download link
                const a = document.createElement('a');
                a.href = url;
                a.download = `MyTime-Recording-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.webm`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                
                // Cleanup
                URL.revokeObjectURL(url);
                displayStream.getTracks().forEach(track => track.stop());
                if (micStream) {
                    micStream.getTracks().forEach(track => track.stop());
                }
            };

            // Start recording
            recorder.start();
            setMediaRecorder(recorder);
            setIsRecording(true);
            setRecordingStartTime(Date.now());
            setRecordingDuration(0);
            setRecordedChunks(chunks);

            setAiNotification('📹 Recording started');
            setTimeout(() => setAiNotification(''), 3000);

        } catch (error) {
            console.error('Error starting recording:', error);
            setAiNotification('❌ Failed to start recording');
            setTimeout(() => setAiNotification(''), 3000);
        }
    };

    const stopRecording = () => {
        if (mediaRecorder && mediaRecorder.state === 'recording') {
            mediaRecorder.stop();
            setIsRecording(false);
            setRecordingStartTime(null);
            setRecordingDuration(0);
            setMediaRecorder(null);
            
            setAiNotification('✅ Recording saved');
            setTimeout(() => setAiNotification(''), 3000);
        }
    };

    const toggleRecording = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    // Toggle noise suppression
    const toggleNoiseSuppression = async () => {
        try {
            const newState = !noiseSuppression;
            setNoiseSuppression(newState);
            
            if (newState) {
                // Enable noise suppression
                console.log('Enabling noise suppression...');
                if (window.localStream && aiFeatures) {
                    const processedStream = await aiFeatures.enableNoiseSuppression(window.localStream);
                    window.localStream = processedStream;
                    localVideoref.current.srcObject = processedStream;
                    
                    // Update all peer connections with the new stream
                    for (let id in connections) {
                        if (id === socketIdRef.current) continue;
                        
                        // Remove old stream
                        connections[id].removeStream(window.localStream);
                        // Add new processed stream
                        connections[id].addStream(processedStream);
                    }
                }
                setAiNotification('🔇 Noise suppression enabled');
            } else {
                // Disable noise suppression
                console.log('Disabling noise suppression...');
                if (aiFeatures) {
                    aiFeatures.disableNoiseSuppression();
                }
                setAiNotification('🔊 Noise suppression disabled');
                
                // Restart the stream without noise suppression
                if (audio) {
                    getUserMedia();
                }
            }
            
            setTimeout(() => setAiNotification(''), 3000);
        } catch (error) {
            console.error('Error toggling noise suppression:', error);
            setAiNotification('❌ Noise suppression error');
            setTimeout(() => setAiNotification(''), 3000);
        }
    };

    // Toggle virtual background
    const toggleVirtualBackground = async () => {
        try {
            const newState = !virtualBackground;
            setVirtualBackground(newState);
            
            if (newState) {
                // Enable virtual background
                console.log('Enabling virtual background:', backgroundType);
                if (window.localStream && aiFeatures) {
                    const videoElement = localVideoref.current;
                    if (videoElement) {
                        const processedStream = await aiFeatures.applyVirtualBackground(videoElement, backgroundType);
                        if (processedStream) {
                            window.localStream = processedStream;
                            localVideoref.current.srcObject = processedStream;
                            
                            // Update all peer connections with the new stream
                            for (let id in connections) {
                                if (id === socketIdRef.current) continue;
                                
                                // Remove old stream and add new processed stream
                                connections[id].getSenders().forEach(sender => {
                                    if (sender.track && sender.track.kind === 'video') {
                                        sender.replaceTrack(processedStream.getVideoTracks()[0]);
                                    }
                                });
                            }
                        }
                    }
                }
                setAiNotification(`🎭 Virtual background enabled: ${backgroundType}`);
            } else {
                // Disable virtual background
                console.log('Disabling virtual background...');
                setAiNotification('📷 Virtual background disabled');
                
                // Restart the stream without virtual background
                if (video) {
                    getUserMedia();
                }
            }
            
            setTimeout(() => setAiNotification(''), 3000);
        } catch (error) {
            console.error('Error toggling virtual background:', error);
            setAiNotification('❌ Virtual background error');
            setTimeout(() => setAiNotification(''), 3000);
        }
    };

    // Change background type
    const changeBackgroundType = (newType) => {
        setBackgroundType(newType);
        if (virtualBackground) {
            // Re-apply virtual background with new type
            toggleVirtualBackground().then(() => {
                setTimeout(() => toggleVirtualBackground(), 100);
            });
        }
    };

    
    let connect = () => {
        setAskForUsername(false);
        getMedia();
    }


    return (
        <div>

            {askForUsername === true ?

                <Box sx={{
                    minHeight: '100vh',
                    background: 'linear-gradient(135deg, #0f6f68 0%, #0b5a56 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 2,
                }}>
                    <Container maxWidth="md">
                        <Fade in={true} timeout={1000}>
                            <Card sx={{
                                background: 'rgba(255, 255, 255, 0.98)',
                                backdropFilter: 'blur(20px)',
                                borderRadius: 4,
                                boxShadow: '0 16px 40px rgba(0,0,0,0.15)',
                                overflow: 'hidden'
                            }}>
                                <CardContent sx={{ p: 4 }}>
                                    {/* Header Section */}
                                    <Box sx={{ textAlign: 'center', mb: 4 }}>
                                        <Avatar sx={{
                                            width: 80,
                                            height: 80,
                                            bgcolor: '#0d9488',
                                            margin: '0 auto 2rem',
                                            boxShadow: '0 8px 16px rgba(0,0,0,0.1)'
                                        }}>
                                            <VideoCallIcon sx={{ fontSize: 40 }} />
                                        </Avatar>
                                        
                                        <Typography variant="h3" gutterBottom sx={{
                                            fontWeight: 'bold',
                                            color: '#1e293b',
                                            mb: 1
                                        }}>
                                            Join MyTime
                                        </Typography>
                                        
                                        <Typography variant="h6" sx={{
                                            color: '#64748b',
                                            mb: 4
                                        }}>
                                            Enter your name to start connecting with others
                                        </Typography>
                                    </Box>

                                    {/* Video Preview Section */}
                                    <Box sx={{
                                        display: 'flex',
                                        gap: 4,
                                        alignItems: 'center',
                                        flexDirection: { xs: 'column', md: 'row' }
                                    }}>
                                        {/* Video Preview */}
                                        <Box sx={{
                                            flex: 1,
                                            position: 'relative',
                                            borderRadius: 3,
                                            overflow: 'hidden',
                                            boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                                            backgroundColor: '#1e293b',
                                            minHeight: 200
                                        }}>
                                            <video 
                                                ref={localVideoref} 
                                                autoPlay 
                                                muted
                                                style={{
                                                    width: '100%',
                                                    height: '100%',
                                                    objectFit: 'cover',
                                                    borderRadius: '12px'
                                                }}
                                            />
                                            <Box sx={{
                                                position: 'absolute',
                                                bottom: 16,
                                                left: 16,
                                                background: 'rgba(0,0,0,0.6)',
                                                color: 'white',
                                                px: 2,
                                                py: 1,
                                                borderRadius: 2,
                                                fontSize: '0.875rem'
                                            }}>
                                                You
                                            </Box>
                                        </Box>

                                        {/* Form Section */}
                                        <Box sx={{
                                            flex: 1,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: 3
                                        }}>
                                            <TextField
                                                fullWidth
                                                id="username-input"
                                                label="Enter your name"
                                                value={username}
                                                onChange={e => setUsername(e.target.value)}
                                                variant="outlined"
                                                size="large"
                                                InputProps={{
                                                    startAdornment: (
                                                        <PersonIcon sx={{ color: '#64748b', mr: 1 }} />
                                                    ),
                                                }}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        borderRadius: 2,
                                                        backgroundColor: '#f8fafc',
                                                        '& fieldset': {
                                                            borderColor: '#e2e8f0',
                                                        },
                                                        '&:hover fieldset': {
                                                            borderColor: '#0d9488',
                                                        },
                                                        '&.Mui-focused fieldset': {
                                                            borderColor: '#0d9488',
                                                        },
                                                    },
                                                    '& .MuiInputLabel-root': {
                                                        color: '#64748b',
                                                        '&.Mui-focused': {
                                                            color: '#0d9488',
                                                        },
                                                    },
                                                }}
                                            />
                                            
                                            <Button
                                                variant="contained"
                                                size="large"
                                                onClick={connect}
                                                disabled={!username.trim()}
                                                sx={{
                                                    py: 1.5,
                                                    borderRadius: 2,
                                                    textTransform: 'none',
                                                    fontSize: '1.1rem',
                                                    fontWeight: 600,
                                                    background: 'linear-gradient(45deg, #0d9488 30%, #0f766e 90%)',
                                                    boxShadow: '0 4px 12px rgba(13, 148, 136, 0.3)',
                                                    '&:hover': {
                                                        background: 'linear-gradient(45deg, #0f766e 30%, #134e4a 90%)',
                                                        boxShadow: '0 6px 16px rgba(13, 148, 136, 0.4)',
                                                    },
                                                    '&:disabled': {
                                                        background: '#e2e8f0',
                                                        color: '#94a3b8',
                                                        boxShadow: 'none'
                                                    }
                                                }}
                                            >
                                                Join Meeting
                                            </Button>

                                            <Typography variant="body2" sx={{
                                                textAlign: 'center',
                                                color: '#64748b',
                                                fontSize: '0.875rem'
                                            }}>
                                                Make sure your camera and microphone are ready
                                            </Typography>
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Fade>
                    </Container>
                </Box> :


                <div className={styles.meetVideoContainer}>

                    {/* AI Assistant Panel */}
                    <AIAssistantPanel 
                        aiFeatures={aiFeatures}
                        isOpen={showAIPanel}
                        onClose={() => setShowAIPanel(false)}
                        noiseSuppression={noiseSuppression}
                        onNoiseSuppressionChange={setNoiseSuppression}
                        virtualBackground={virtualBackground}
                        onVirtualBackgroundChange={setVirtualBackground}
                        backgroundType={backgroundType}
                        onBackgroundTypeChange={changeBackgroundType}
                    />

                    {/* AI Notification */}
                    {aiNotification && (
                        <Box sx={{
                            position: 'absolute',
                            top: 20,
                            right: showAIPanel ? 440 : 20,
                            background: 'rgba(13, 148, 136, 0.9)',
                            color: 'white',
                            px: 3,
                            py: 1,
                            borderRadius: 2,
                            zIndex: 999,
                            boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                        }}>
                            <Typography variant="body2">
                                🤖 {aiNotification}
                            </Typography>
                        </Box>
                    )}

                    {/* Recording Status Indicator */}
                    {isRecording && (
                        <Box sx={{
                            position: 'absolute',
                            top: aiNotification ? 70 : 20,
                            right: showAIPanel ? 440 : 20,
                            background: 'rgba(239, 68, 68, 0.9)',
                            color: 'white',
                            px: 3,
                            py: 1,
                            borderRadius: 2,
                            zIndex: 999,
                            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            animation: 'pulse 2s infinite',
                            '@keyframes pulse': {
                                '0%': { opacity: 1 },
                                '50%': { opacity: 0.7 },
                                '100%': { opacity: 1 }
                            }
                        }}>
                            <FiberManualRecordIcon sx={{ fontSize: 16 }} />
                            <Typography variant="body2">
                                REC {formatTime(recordingDuration)}
                            </Typography>
                        </Box>
                    )}

                    {showModal ? <div className={styles.chatRoom}>

                        <div className={styles.chatContainer}>
                            <h1>💬 Chat</h1>

                            <div className={styles.chattingDisplay}>

                                {messages.length !== 0 ? messages.map((item, index) => {

                                    console.log(messages)
                                    return (
                                        <div className={styles.messageItem} key={index}>
                                            <p className={styles.messageSender}>{item.sender}</p>
                                            <p className={styles.messageData}>{item.data}</p>
                                        </div>
                                    )
                                }) : (
                                    <Box sx={{
                                        textAlign: 'center',
                                        color: '#64748b',
                                        fontStyle: 'italic',
                                        padding: '40px 20px'
                                    }}>
                                        <Typography variant="body2">
                                            💬 No messages yet<br/>
                                            Start the conversation!
                                        </Typography>
                                    </Box>
                                )}


                            </div>

                            <div className={styles.chattingArea}>
                                <TextField 
                                    value={message} 
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Type your message..."
                                    variant="outlined"
                                    size="small"
                                    multiline
                                    maxRows={3}
                                    onKeyPress={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            sendMessage();
                                        }
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                            backgroundColor: '#f8fafc',
                                            '& fieldset': {
                                                borderColor: '#e2e8f0',
                                            },
                                            '&:hover fieldset': {
                                                borderColor: '#0d9488',
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderColor: '#0d9488',
                                            },
                                        },
                                    }}
                                />
                                <Button 
                                    variant='contained' 
                                    onClick={sendMessage}
                                    disabled={!message.trim()}
                                    sx={{ 
                                        minWidth: '80px',
                                        height: 'fit-content'
                                    }}
                                >
                                    Send
                                </Button>
                            </div>


                        </div>
                    </div> : <></>}


                    <div className={styles.buttonContainers}>
                        <IconButton 
                            onClick={handleVideo} 
                            sx={{ 
                                color: video ? "#10b981" : "#ef4444",
                                backgroundColor: video ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)"
                            }}
                        >
                            {(video === true) ? <VideocamIcon /> : <VideocamOffIcon />}
                        </IconButton>
                        
                        <IconButton 
                            onClick={handleEndCall} 
                            sx={{ 
                                color: "#ef4444",
                                backgroundColor: "rgba(239, 68, 68, 0.15)",
                                "&:hover": {
                                    backgroundColor: "rgba(239, 68, 68, 0.25)"
                                }
                            }}
                        >
                            <CallEndIcon />
                        </IconButton>
                        
                        <IconButton 
                            onClick={handleAudio} 
                            sx={{ 
                                color: audio ? "#10b981" : "#ef4444",
                                backgroundColor: audio ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)"
                            }}
                        >
                            {audio === true ? <MicIcon /> : <MicOffIcon />}
                        </IconButton>

                        <Tooltip title={noiseSuppression ? "Disable Noise Suppression" : "Enable Noise Suppression"}>
                            <IconButton 
                                onClick={toggleNoiseSuppression} 
                                sx={{ 
                                    color: noiseSuppression ? "#0d9488" : "#64748b",
                                    backgroundColor: noiseSuppression ? "rgba(13, 148, 136, 0.15)" : "rgba(100, 116, 139, 0.1)",
                                    "&:hover": {
                                        backgroundColor: noiseSuppression ? "rgba(13, 148, 136, 0.25)" : "rgba(100, 116, 139, 0.2)"
                                    }
                                }}
                            >
                                {noiseSuppression ? <GraphicEqIcon /> : <VolumeOffIcon />}
                            </IconButton>
                        </Tooltip>

                        <Tooltip title={virtualBackground ? "Disable Virtual Background" : "Enable Virtual Background"}>
                            <IconButton 
                                onClick={toggleVirtualBackground} 
                                sx={{ 
                                    color: virtualBackground ? "#8b5cf6" : "#64748b",
                                    backgroundColor: virtualBackground ? "rgba(139, 92, 246, 0.15)" : "rgba(100, 116, 139, 0.1)",
                                    "&:hover": {
                                        backgroundColor: virtualBackground ? "rgba(139, 92, 246, 0.25)" : "rgba(100, 116, 139, 0.2)"
                                    }
                                }}
                            >
                                <PhotoCameraBackIcon />
                            </IconButton>
                        </Tooltip>

                        {screenAvailable === true ?
                            <IconButton 
                                onClick={handleScreen} 
                                sx={{ 
                                    color: screen ? "#8b5cf6" : "#f1f5f9",
                                    backgroundColor: screen ? "rgba(139, 92, 246, 0.1)" : "rgba(255, 255, 255, 0.1)"
                                }}
                            >
                                {screen === true ? <ScreenShareIcon /> : <StopScreenShareIcon />}
                            </IconButton> : <></>}

                        <Badge badgeContent={newMessages} max={999} color='error'>
                            <IconButton 
                                onClick={() => setModal(!showModal)} 
                                sx={{ 
                                    color: "#f1f5f9",
                                    backgroundColor: showModal ? "rgba(13, 148, 136, 0.2)" : "rgba(255, 255, 255, 0.1)"
                                }}
                            >
                                <ChatIcon />
                            </IconButton>
                        </Badge>

                        {/* Recording Button */}
                        <Tooltip title={isRecording ? `Stop Recording (${formatTime(recordingDuration)})` : "Start Recording"}>
                            <IconButton 
                                onClick={toggleRecording} 
                                sx={{ 
                                    color: isRecording ? "#ef4444" : "#64748b",
                                    backgroundColor: isRecording ? "rgba(239, 68, 68, 0.15)" : "rgba(100, 116, 139, 0.1)",
                                    "&:hover": {
                                        backgroundColor: isRecording ? "rgba(239, 68, 68, 0.25)" : "rgba(100, 116, 139, 0.2)"
                                    },
                                    ...(isRecording && {
                                        animation: 'pulse 2s infinite',
                                        '@keyframes pulse': {
                                            '0%': { opacity: 1 },
                                            '50%': { opacity: 0.6 },
                                            '100%': { opacity: 1 }
                                        }
                                    })
                                }}
                            >
                                {isRecording ? <StopIcon /> : <FiberManualRecordIcon />}
                            </IconButton>
                        </Tooltip>

                        {/* AI Assistant Button */}
                        <Tooltip title="AI Assistant - Voice commands, transcription, insights">
                            <IconButton 
                                onClick={() => setShowAIPanel(!showAIPanel)} 
                                sx={{ 
                                    color: "#8b5cf6",
                                    backgroundColor: showAIPanel ? "rgba(139, 92, 246, 0.2)" : "rgba(255, 255, 255, 0.1)",
                                    border: showAIPanel ? "2px solid #8b5cf6" : "none"
                                }}
                            >
                                <SmartToyIcon />
                            </IconButton>
                        </Tooltip>

                    </div>


                    <video className={styles.meetUserVideo} ref={localVideoref} autoPlay muted></video>

                    <div className={styles.conferenceView}>
                        {videos.map((video) => (
                            <div key={video.socketId}>
                                <video

                                    data-socket={video.socketId}
                                    ref={ref => {
                                        if (ref && video.stream) {
                                            ref.srcObject = video.stream;
                                        }
                                    }}
                                    autoPlay
                                >
                                </video>
                            </div>

                        ))}

                    </div>

                </div>

            }

        </div>
    )
}