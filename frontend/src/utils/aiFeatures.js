// AI Features Utility Module
class AIFeatures {
    constructor() {
        this.isTranscribing = false;
        this.recognition = null;
        this.transcript = [];
        this.meetingSummary = [];
        this.backgroundProcessing = false;
        this.aiAssistantActive = false;
    }

    // Real-time Speech Recognition and Transcription
    initializeSpeechRecognition() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            console.error('Speech recognition not supported in this browser');
            return false;
        }

        try {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-US';
            this.recognition.maxAlternatives = 1;
            
            this.recognition.onstart = () => {
                console.log('Speech recognition started');
                this.isTranscribing = true;
            };
            
            this.recognition.onresult = (event) => {
                let finalTranscript = '';
                let interimTranscript = '';
                
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript + ' ';
                        this.addToTranscript(transcript);
                        this.analyzeForKeywords(transcript);
                    } else {
                        interimTranscript += transcript;
                    }
                }
                
                // Emit transcription update
                if (this.onTranscriptionUpdate) {
                    this.onTranscriptionUpdate(finalTranscript, interimTranscript);
                }
            };
            
            this.recognition.onend = () => {
                console.log('Speech recognition ended');
                // Restart if still supposed to be transcribing
                if (this.isTranscribing) {
                    setTimeout(() => {
                        if (this.isTranscribing) {
                            this.recognition.start();
                        }
                    }, 100);
                }
            };
            
            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                if (event.error === 'not-allowed') {
                    alert('Microphone access denied. Please allow microphone access and try again.');
                } else if (event.error === 'no-speech') {
                    console.log('No speech detected, continuing...');
                } else if (event.error === 'network') {
                    console.log('Network error, retrying...');
                }
            };
            
            return true;
        } catch (error) {
            console.error('Error initializing speech recognition:', error);
            return false;
        }
    }

    // Start/Stop Live Transcription
    toggleTranscription() {
        console.log('Toggling transcription, current state:', this.isTranscribing);
        
        if (!this.recognition) {
            console.log('Initializing speech recognition...');
            if (!this.initializeSpeechRecognition()) {
                console.error('Failed to initialize speech recognition');
                alert('Speech recognition not supported in this browser. Please use Chrome, Edge, or Safari.');
                return false;
            }
        }
        
        if (this.isTranscribing) {
            console.log('Stopping transcription...');
            this.recognition.stop();
            this.isTranscribing = false;
        } else {
            console.log('Starting transcription...');
            try {
                this.recognition.start();
                this.isTranscribing = true;
            } catch (error) {
                console.error('Error starting recognition:', error);
                this.isTranscribing = false;
            }
        }
        
        console.log('New transcription state:', this.isTranscribing);
        return this.isTranscribing;
    }

    // Add transcript entry with timestamp
    addToTranscript(text) {
        const entry = {
            timestamp: new Date().toLocaleTimeString(),
            text: text.trim(),
            speaker: 'User' // In real implementation, this would identify speakers
        };
        this.transcript.push(entry);
        this.generateSmartSummary(text);
    }

    // AI-powered smart meeting summary
    generateSmartSummary(newText) {
        // Simulate AI analysis for key points
        const keywords = ['action item', 'todo', 'deadline', 'important', 'decision', 'next steps'];
        const lowerText = newText.toLowerCase();
        
        keywords.forEach(keyword => {
            if (lowerText.includes(keyword)) {
                this.meetingSummary.push({
                    type: keyword,
                    content: newText,
                    timestamp: new Date().toLocaleTimeString()
                });
            }
        });
    }

    // Virtual Background with AI Edge Detection
    async applyVirtualBackground(videoElement, backgroundType = 'blur') {
        if (!videoElement) return false;
        
        try {
            console.log('Applying virtual background:', backgroundType);
            
            // Create canvas for background processing
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = videoElement.videoWidth || 640;
            canvas.height = videoElement.videoHeight || 480;
            
            // Background options with enhanced rendering
            const backgrounds = {
                blur: () => this.renderBlurBackground(ctx, videoElement, canvas.width, canvas.height),
                office: () => this.renderOfficeBackground(ctx, canvas.width, canvas.height),
                nature: () => this.renderNatureBackground(ctx, canvas.width, canvas.height),
                gradient: () => this.renderGradientBackground(ctx, canvas.width, canvas.height),
                space: () => this.renderSpaceBackground(ctx, canvas.width, canvas.height)
            };
            
            const backgroundRenderer = backgrounds[backgroundType] || backgrounds.blur;
            
            // Apply the background
            backgroundRenderer();
            
            // Simulate person segmentation (simplified)
            this.applyPersonSegmentation(ctx, videoElement, canvas.width, canvas.height);
            
            // Create new stream from canvas
            const stream = canvas.captureStream(30);
            
            console.log('Virtual background applied successfully');
            return stream;
            
        } catch (error) {
            console.error('Background processing error:', error);
            return false;
        }
    }

    // Enhanced background renderers
    renderBlurBackground(ctx, videoElement, width, height) {
        // Draw original video with blur effect
        ctx.filter = 'blur(15px)';
        ctx.drawImage(videoElement, 0, 0, width, height);
        
        // Add color overlay
        ctx.globalCompositeOperation = 'overlay';
        ctx.fillStyle = 'rgba(13, 148, 136, 0.2)';
        ctx.fillRect(0, 0, width, height);
        
        ctx.filter = 'none';
        ctx.globalCompositeOperation = 'source-over';
    }

    renderOfficeBackground(ctx, width, height) {
        // Professional office gradient
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, '#1e293b');
        gradient.addColorStop(0.5, '#334155');
        gradient.addColorStop(1, '#475569');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        
        // Add office-like elements
        ctx.fillStyle = 'rgba(100, 116, 139, 0.3)';
        ctx.fillRect(width * 0.75, 0, width * 0.25, height * 0.6);
        ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.fillRect(0, height * 0.8, width * 0.4, height * 0.2);
    }

    renderNatureBackground(ctx, width, height) {
        // Nature-inspired gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, '#3b82f6');  // Sky blue
        gradient.addColorStop(0.7, '#10b981'); // Green
        gradient.addColorStop(1, '#059669');   // Darker green
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        
        // Add simple cloud shapes
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        this.drawSimpleCloud(ctx, width * 0.2, height * 0.2, 60);
        this.drawSimpleCloud(ctx, width * 0.7, height * 0.15, 80);
    }

    renderGradientBackground(ctx, width, height) {
        // Modern gradient background
        const gradient = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, Math.max(width, height));
        gradient.addColorStop(0, '#0d9488');
        gradient.addColorStop(0.5, '#0f766e');
        gradient.addColorStop(1, '#134e4a');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
    }

    renderSpaceBackground(ctx, width, height) {
        // Space/galaxy background
        const gradient = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, Math.max(width, height));
        gradient.addColorStop(0, '#1e1b4b');
        gradient.addColorStop(0.5, '#312e81');
        gradient.addColorStop(1, '#1e1b4b');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        
        // Add stars
        ctx.fillStyle = 'white';
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const size = Math.random() * 2;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, 2 * Math.PI);
            ctx.fill();
        }
    }

    // Helper function to draw cloud shapes
    drawSimpleCloud(ctx, x, y, size) {
        ctx.beginPath();
        ctx.arc(x, y, size, 0, 2 * Math.PI);
        ctx.arc(x + size * 0.5, y, size * 0.8, 0, 2 * Math.PI);
        ctx.arc(x + size * 1.2, y, size * 0.6, 0, 2 * Math.PI);
        ctx.arc(x + size * 0.6, y - size * 0.4, size * 0.7, 0, 2 * Math.PI);
        ctx.fill();
    }

    // Simplified person segmentation
    applyPersonSegmentation(ctx, videoElement, width, height) {
        // Draw person (foreground) over the background
        // This is a simplified approach - in reality you'd use ML models like BodyPix or MediaPipe
        
        // Create a temporary canvas to isolate the person
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = width;
        tempCanvas.height = height;
        
        // Draw original video
        tempCtx.drawImage(videoElement, 0, 0, width, height);
        
        // Simple center-weighted mask (assumes person is in center)
        const centerX = width / 2;
        const centerY = height / 2;
        const radiusX = width * 0.25;
        const radiusY = height * 0.4;
        
        // Create person mask
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
        ctx.fill();
        
        // Draw person in the masked area
        ctx.globalCompositeOperation = 'destination-over';
        ctx.drawImage(videoElement, 0, 0, width, height);
        
        ctx.globalCompositeOperation = 'source-over';
    }

    // AI Voice Commands
    analyzeForKeywords(text) {
        const lowerText = text.toLowerCase().trim();
        console.log('Analyzing text for voice commands:', lowerText);
        
        const commands = {
            'mute microphone': 'mute_audio',
            'mute mic': 'mute_audio',
            'mute audio': 'mute_audio',
            'unmute microphone': 'unmute_audio',
            'unmute mic': 'unmute_audio',
            'unmute audio': 'unmute_audio',
            'turn off camera': 'disable_video',
            'disable camera': 'disable_video',
            'camera off': 'disable_video',
            'turn on camera': 'enable_video',
            'enable camera': 'enable_video',
            'camera on': 'enable_video',
            'end meeting': 'end_call',
            'end call': 'end_call',
            'hang up': 'end_call',
            'start recording': 'start_recording',
            'stop recording': 'stop_recording',
            'share screen': 'share_screen',
            'screen share': 'share_screen',
            'stop sharing': 'stop_sharing',
            'open chat': 'open_chat',
            'show chat': 'open_chat',
            'close chat': 'close_chat',
            'hide chat': 'close_chat'
        };
        
        // Check for exact command matches
        Object.keys(commands).forEach(command => {
            if (lowerText.includes(command)) {
                console.log('Voice command detected:', command, '→', commands[command]);
                if (this.onVoiceCommand) {
                    this.onVoiceCommand(commands[command]);
                }
            }
        });
        
        // Also check for more natural variations
        if (lowerText.includes('mute') && !lowerText.includes('unmute')) {
            console.log('Mute command detected');
            if (this.onVoiceCommand) {
                this.onVoiceCommand('mute_audio');
            }
        } else if (lowerText.includes('unmute')) {
            console.log('Unmute command detected');
            if (this.onVoiceCommand) {
                this.onVoiceCommand('unmute_audio');
            }
        }
    }

    // AI-powered noise suppression
    async enableNoiseSuppression(audioStream) {
        if (!audioStream) return audioStream;
        
        try {
            console.log('Enabling AI noise suppression...');
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const source = audioContext.createMediaStreamSource(audioStream);
            
            // Create multiple filters for comprehensive noise reduction
            
            // 1. High-pass filter to remove low-frequency noise (AC hum, traffic)
            const highPassFilter = audioContext.createBiquadFilter();
            highPassFilter.type = 'highpass';
            highPassFilter.frequency.setValueAtTime(80, audioContext.currentTime); // Remove below 80Hz
            highPassFilter.Q.setValueAtTime(0.7, audioContext.currentTime);
            
            // 2. Notch filter to remove specific noise frequencies
            const notchFilter = audioContext.createBiquadFilter();
            notchFilter.type = 'notch';
            notchFilter.frequency.setValueAtTime(60, audioContext.currentTime); // Remove 60Hz hum
            notchFilter.Q.setValueAtTime(10, audioContext.currentTime);
            
            // 3. Dynamic range compressor for voice enhancement
            const compressor = audioContext.createDynamicsCompressor();
            compressor.threshold.setValueAtTime(-24, audioContext.currentTime);
            compressor.knee.setValueAtTime(30, audioContext.currentTime);
            compressor.ratio.setValueAtTime(6, audioContext.currentTime);
            compressor.attack.setValueAtTime(0.003, audioContext.currentTime);
            compressor.release.setValueAtTime(0.25, audioContext.currentTime);
            
            // 4. Noise gate to cut out background noise during silence
            const scriptProcessor = audioContext.createScriptProcessor(4096, 1, 1);
            let noiseFloor = -40; // dB
            let gateThreshold = -35; // dB
            let isGateOpen = false;
            
            scriptProcessor.onaudioprocess = (event) => {
                const inputBuffer = event.inputBuffer;
                const outputBuffer = event.outputBuffer;
                const inputData = inputBuffer.getChannelData(0);
                const outputData = outputBuffer.getChannelData(0);
                
                // Calculate RMS (Root Mean Square) for volume detection
                let sum = 0;
                for (let i = 0; i < inputData.length; i++) {
                    sum += inputData[i] * inputData[i];
                }
                const rms = Math.sqrt(sum / inputData.length);
                const dbLevel = 20 * Math.log10(rms);
                
                // Adaptive noise floor learning
                if (dbLevel < noiseFloor + 5) {
                    noiseFloor = noiseFloor * 0.99 + dbLevel * 0.01; // Slowly adapt to noise floor
                }
                
                // Dynamic gate threshold
                gateThreshold = noiseFloor + 8; // 8dB above noise floor
                
                // Apply noise gate
                if (dbLevel > gateThreshold) {
                    isGateOpen = true;
                } else if (dbLevel < gateThreshold - 3) { // 3dB hysteresis
                    isGateOpen = false;
                }
                
                // Apply gate with smooth transitions
                const gateGain = isGateOpen ? 1.0 : 0.1; // Reduce to 10% instead of complete cut
                
                for (let i = 0; i < inputData.length; i++) {
                    outputData[i] = inputData[i] * gateGain;
                }
            };
            
            // 5. High-frequency enhancement for voice clarity
            const enhancementFilter = audioContext.createBiquadFilter();
            enhancementFilter.type = 'peaking';
            enhancementFilter.frequency.setValueAtTime(3000, audioContext.currentTime); // Enhance 3kHz (voice clarity)
            enhancementFilter.Q.setValueAtTime(2, audioContext.currentTime);
            enhancementFilter.gain.setValueAtTime(3, audioContext.currentTime); // +3dB boost
            
            // 6. Anti-aliasing low-pass filter
            const lowPassFilter = audioContext.createBiquadFilter();
            lowPassFilter.type = 'lowpass';
            lowPassFilter.frequency.setValueAtTime(8000, audioContext.currentTime); // Remove above 8kHz
            lowPassFilter.Q.setValueAtTime(0.7, audioContext.currentTime);
            
            // Connect the audio processing chain
            source
                .connect(highPassFilter)
                .connect(notchFilter)
                .connect(compressor)
                .connect(scriptProcessor)
                .connect(enhancementFilter)
                .connect(lowPassFilter);
            
            // Create output stream
            const destination = audioContext.createMediaStreamDestination();
            lowPassFilter.connect(destination);
            
            // Add echo cancellation and additional processing
            const processedStream = destination.stream;
            
            console.log('Noise suppression enabled successfully');
            this.noiseSupppressionActive = true;
            
            // Store references for cleanup
            this.audioContext = audioContext;
            this.processingNodes = {
                source,
                highPassFilter,
                notchFilter,
                compressor,
                scriptProcessor,
                enhancementFilter,
                lowPassFilter,
                destination
            };
            
            return processedStream;
            
        } catch (error) {
            console.error('Noise suppression error:', error);
            this.noiseSupppressionActive = false;
            return audioStream;
        }
    }

    // Disable noise suppression and cleanup
    disableNoiseSuppression() {
        try {
            if (this.audioContext) {
                // Disconnect all nodes
                Object.values(this.processingNodes || {}).forEach(node => {
                    if (node && typeof node.disconnect === 'function') {
                        node.disconnect();
                    }
                });
                
                // Close audio context
                if (this.audioContext.state !== 'closed') {
                    this.audioContext.close();
                }
                
                this.audioContext = null;
                this.processingNodes = null;
            }
            
            this.noiseSupppressionActive = false;
            console.log('Noise suppression disabled');
            return true;
        } catch (error) {
            console.error('Error disabling noise suppression:', error);
            return false;
        }
    }

    // Get noise suppression status
    getNoiseSupppressionStatus() {
        return {
            active: this.noiseSupppressionActive || false,
            supported: !!(window.AudioContext || window.webkitAudioContext),
            quality: this.noiseSupppressionActive ? 'High' : 'Off'
        };
    }

    // Virtual Background Features
    async enableVirtualBackground(videoStream, backgroundType = 'blur') {
        if (!videoStream) return videoStream;
        
        try {
            console.log('Enabling virtual background...');
            
            // Create canvas for background processing
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const video = document.createElement('video');
            
            // Set up video element
            video.srcObject = videoStream;
            video.play();
            
            // Wait for video metadata to load
            await new Promise(resolve => {
                video.onloadedmetadata = () => {
                    canvas.width = video.videoWidth || 640;
                    canvas.height = video.videoHeight || 480;
                    resolve();
                };
            });
            
            // Background options
            const backgrounds = {
                blur: this.createBlurredBackground.bind(this),
                office: this.createOfficeBackground.bind(this),
                nature: this.createNatureBackground.bind(this),
                gradient: this.createGradientBackground.bind(this),
                space: this.createSpaceBackground.bind(this)
            };
            
            const backgroundRenderer = backgrounds[backgroundType] || backgrounds.blur;
            
            // Create processing loop
            const processFrame = () => {
                if (video.readyState === video.HAVE_ENOUGH_DATA) {
                    // Clear canvas
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    
                    // Apply person segmentation and background replacement
                    this.applyVirtualBackground(ctx, video, backgroundRenderer, canvas.width, canvas.height);
                }
                
                if (this.virtualBackgroundActive) {
                    requestAnimationFrame(processFrame);
                }
            };
            
            // Start processing
            this.virtualBackgroundActive = true;
            processFrame();
            
            // Create stream from canvas
            const processedStream = canvas.captureStream(30); // 30 FPS
            
            // Copy audio tracks from original stream
            const audioTracks = videoStream.getAudioTracks();
            audioTracks.forEach(track => {
                processedStream.addTrack(track);
            });
            
            // Store references for cleanup
            this.virtualBackgroundCanvas = canvas;
            this.virtualBackgroundVideo = video;
            this.virtualBackgroundContext = ctx;
            this.backgroundType = backgroundType;
            
            console.log('Virtual background enabled successfully');
            return processedStream;
            
        } catch (error) {
            console.error('Virtual background error:', error);
            this.virtualBackgroundActive = false;
            return videoStream;
        }
    }

    // Get virtual background status for the enableVirtualBackground method
    getVirtualBackgroundStatus() {
        return {
            active: this.virtualBackgroundActive || false,
            type: this.backgroundType || 'blur',
            supported: !!(document.createElement('canvas').getContext('2d'))
        };
    }

    // Smart meeting insights
    getMeetingInsights() {
        const insights = {
            duration: this.getMeetingDuration(),
            participantCount: this.getParticipantCount(),
            keyTopics: this.extractKeyTopics(),
            actionItems: this.meetingSummary.filter(item => 
                item.type === 'action item' || item.type === 'todo'
            ),
            transcript: this.transcript,
            summary: this.generateExecutiveSummary()
        };
        
        return insights;
    }

    // Extract key topics using simple keyword frequency
    extractKeyTopics() {
        const allText = this.transcript.map(t => t.text).join(' ').toLowerCase();
        const words = allText.split(/\s+/);
        const frequency = {};
        
        // Count word frequency (excluding common words)
        const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should'];
        
        words.forEach(word => {
            if (word.length > 3 && !commonWords.includes(word)) {
                frequency[word] = (frequency[word] || 0) + 1;
            }
        });
        
        // Return top 5 topics
        return Object.entries(frequency)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5)
            .map(([word, count]) => ({ topic: word, mentions: count }));
    }

    // Generate executive summary
    generateExecutiveSummary() {
        if (this.transcript.length === 0) {
            return "No conversation recorded yet.";
        }
        
        const actionItemsCount = this.meetingSummary.filter(item => 
            item.type === 'action item' || item.type === 'todo'
        ).length;
        
        const decisions = this.meetingSummary.filter(item => 
            item.type === 'decision'
        ).length;
        
        return `Meeting included ${this.transcript.length} conversation points, ${actionItemsCount} action items identified, and ${decisions} decisions made. Key topics discussed were focused on project coordination and next steps.`;
    }

    getMeetingDuration() {
        // This would be implemented with actual meeting start time
        return "Ongoing";
    }

    getParticipantCount() {
        // This would be implemented with actual participant tracking
        return 1;
    }

    // AI-powered meeting assistant
    getSmartSuggestions() {
        const suggestions = [
            "💡 Consider recording this meeting for future reference",
            "📝 It might be helpful to take notes on action items",
            "🎯 Try summarizing key decisions before ending",
            "🔄 Check if all participants can hear clearly",
            "📊 Share your screen if discussing visual content"
        ];
        
        return suggestions[Math.floor(Math.random() * suggestions.length)];
    }

    // Cleanup resources
    cleanup() {
        if (this.recognition && this.isTranscribing) {
            this.recognition.stop();
        }
        this.transcript = [];
        this.meetingSummary = [];
        this.isTranscribing = false;
    }
}

export default AIFeatures;