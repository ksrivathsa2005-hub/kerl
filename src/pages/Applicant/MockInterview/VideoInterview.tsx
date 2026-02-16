import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { mockService } from '../../../services/api';
import { notify } from '../../../utils/notify';
import {
    Video,
    VideoOff,
    Mic,
    MicOff,
    Circle,
    Square,
    Upload,
    Clock,
    CheckCircle,
    AlertTriangle,
    Camera
} from 'lucide-react';

const INTERVIEW_DURATION = 90; // seconds

const VideoInterview: React.FC = () => {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const quizResult = location.state?.quizResult;
    const topic = location.state?.topic || 'Mock Interview';

    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const streamRef = useRef<MediaStream | null>(null);

    const [cameraReady, setCameraReady] = useState(false);
    const [recording, setRecording] = useState(false);
    const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
    const [timeLeft, setTimeLeft] = useState(INTERVIEW_DURATION);
    const [uploading, setUploading] = useState(false);
    const [uploaded, setUploaded] = useState(false);
    const [cameraError, setCameraError] = useState('');

    // Start camera on mount
    useEffect(() => {
        startCamera();
        return () => {
            stopCamera();
        };
    }, []);

    // Timer
    useEffect(() => {
        if (!recording) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    stopRecording();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [recording]);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480, facingMode: 'user' },
                audio: true
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setCameraReady(true);
        } catch (err) {
            setCameraError('Camera/microphone access denied. Please allow access and refresh.');
            notify.error('Camera access denied');
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    };

    const startRecording = useCallback(() => {
        if (!streamRef.current) return;

        chunksRef.current = [];
        const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
            ? 'video/webm;codecs=vp9,opus'
            : 'video/webm';

        const recorder = new MediaRecorder(streamRef.current, { mimeType });

        recorder.ondataavailable = (e) => {
            if (e.data.size > 0) {
                chunksRef.current.push(e.data);
            }
        };

        recorder.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            setRecordedBlob(blob);
        };

        recorder.start(1000);
        mediaRecorderRef.current = recorder;
        setRecording(true);
        setTimeLeft(INTERVIEW_DURATION);
    }, []);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
        setRecording(false);
    }, []);

    const uploadVideo = async () => {
        if (!recordedBlob || !sessionId) return;
        setUploading(true);

        try {
            await mockService.uploadVideo(Number(sessionId), recordedBlob);
            setUploaded(true);
            stopCamera();
            notify.success('Video uploaded successfully!');
        } catch {
            notify.error('Failed to upload video');
        } finally {
            setUploading(false);
        }
    };

    const goToResults = () => {
        navigate(`/applicant/mock/session/${sessionId}`);
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const timeProgress = ((INTERVIEW_DURATION - timeLeft) / INTERVIEW_DURATION) * 100;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white py-8 px-4">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold mb-2">Video Interview</h1>
                    <p className="text-gray-500 dark:text-slate-400">Record a 90-second self-introduction for: <span className="text-indigo-400">{topic}</span></p>
                </div>

                {/* Quiz result summary */}
                {quizResult && (
                    <div className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-xl p-4 mb-6 flex items-center justify-between">
                        <div className="text-sm text-gray-500 dark:text-slate-400">Quiz Score</div>
                        <div className="flex items-center gap-3">
                            <span className="text-2xl font-bold text-indigo-400">{quizResult.scorePercent}%</span>
                            <span className="text-sm text-gray-500 dark:text-slate-500">({quizResult.correctCount}/{quizResult.totalQuestions} correct)</span>
                        </div>
                    </div>
                )}

                {/* Camera Error */}
                {cameraError && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center mb-6">
                        <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-3" />
                        <p className="text-red-300">{cameraError}</p>
                    </div>
                )}

                {/* Video Preview */}
                <div className="relative bg-gray-100 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden aspect-video mb-6">
                    {uploaded ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-slate-900">
                            <div className="text-center">
                                <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-emerald-400">Video Uploaded!</h3>
                                <p className="text-gray-500 dark:text-slate-400 mt-2">Your mock interview session is complete.</p>
                            </div>
                        </div>
                    ) : recordedBlob && !recording ? (
                        <video
                            className="w-full h-full object-cover"
                            src={URL.createObjectURL(recordedBlob)}
                            controls
                        />
                    ) : (
                        <video
                            ref={videoRef}
                            autoPlay
                            muted
                            playsInline
                            className="w-full h-full object-cover mirror"
                            style={{ transform: 'scaleX(-1)' }}
                        />
                    )}

                    {/* Recording indicator */}
                    {recording && (
                        <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600/90 backdrop-blur-sm px-3 py-1.5 rounded-full">
                            <Circle className="w-3 h-3 fill-white text-white animate-pulse" />
                            <span className="text-sm font-medium">REC</span>
                        </div>
                    )}

                    {/* Timer overlay */}
                    {recording && (
                        <div className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-2">
                            <Clock className="w-4 h-4 text-indigo-400" />
                            <span className={`font-mono font-bold ${timeLeft < 15 ? 'text-red-400' : 'text-white'}`}>
                                {formatTime(timeLeft)}
                            </span>
                        </div>
                    )}
                </div>

                {/* Timer Bar */}
                {recording && (
                    <div className="h-1.5 bg-gray-200 dark:bg-slate-800 rounded-full mb-6 overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-1000 ${timeLeft < 15 ? 'bg-red-500' : 'bg-indigo-500'}`}
                            style={{ width: `${timeProgress}%` }}
                        />
                    </div>
                )}

                {/* Controls */}
                <div className="flex items-center justify-center gap-4">
                    {!uploaded && !recordedBlob && !recording && cameraReady && (
                        <button
                            onClick={startRecording}
                            className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-semibold px-6 py-3 rounded-xl transition-all"
                        >
                            <Circle className="w-5 h-5 fill-white" />
                            Start Recording
                        </button>
                    )}

                    {recording && (
                        <button
                            onClick={stopRecording}
                            className="flex items-center gap-2 bg-gray-200 dark:bg-slate-700 hover:bg-slate-600 text-gray-900 dark:text-white font-semibold px-6 py-3 rounded-xl transition-all"
                        >
                            <Square className="w-5 h-5 fill-white" />
                            Stop Recording
                        </button>
                    )}

                    {recordedBlob && !recording && !uploaded && (
                        <>
                            <button
                                onClick={() => {
                                    setRecordedBlob(null);
                                    setTimeLeft(INTERVIEW_DURATION);
                                }}
                                className="flex items-center gap-2 bg-gray-200 dark:bg-slate-700 hover:bg-slate-600 text-gray-900 dark:text-white font-semibold px-6 py-3 rounded-xl transition-all"
                            >
                                <Camera className="w-5 h-5" />
                                Re-record
                            </button>
                            <button
                                onClick={uploadVideo}
                                disabled={uploading}
                                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3 rounded-xl transition-all disabled:opacity-50"
                            >
                                <Upload className="w-5 h-5" />
                                {uploading ? 'Uploading...' : 'Upload & Submit'}
                            </button>
                        </>
                    )}

                    {uploaded && (
                        <button
                            onClick={goToResults}
                            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl transition-all"
                        >
                            <CheckCircle className="w-5 h-5" />
                            View Session Results
                        </button>
                    )}
                </div>

                {/* Instructions */}
                {!recording && !recordedBlob && !uploaded && (
                    <div className="mt-8 bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-xl p-4">
                        <h4 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">Interview Tips</h4>
                        <ul className="text-sm text-gray-500 dark:text-slate-500 space-y-1.5 list-disc list-inside">
                            <li>Introduce yourself clearly — name, background, and experience.</li>
                            <li>Explain why you're interested in this topic area.</li>
                            <li>Speak about a relevant project or experience.</li>
                            <li>Keep eye contact with the camera and speak confidently.</li>
                            <li>You have 90 seconds. Recording stops automatically.</li>
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VideoInterview;