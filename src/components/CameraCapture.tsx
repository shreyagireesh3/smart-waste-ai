import React, { useRef, useState, useEffect } from 'react';
import { CameraOff, X, RefreshCw } from 'lucide-react';

interface CameraCaptureProps {
    onCapture: (base64: string) => void;
    onClose: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
    const [error, setError] = useState<string | null>(null);
    const [isReady, setIsReady] = useState(false);

    const startCamera = async () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }

        try {
            const newStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: facingMode },
                audio: false
            });
            setStream(newStream);
            if (videoRef.current) {
                videoRef.current.srcObject = newStream;
            }
            setError(null);
            setIsReady(true);
        } catch (err) {
            console.error("Error accessing camera:", err);
            setError("Could not access camera. Please check permissions.");
            setIsReady(false);
        }
    };

    useEffect(() => {
        startCamera();
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [facingMode]);

    const captureImage = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            if (context) {
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const base64 = canvas.toDataURL('image/jpeg');
                onCapture(base64);
                onClose();
            }
        }
    };

    const toggleCamera = () => {
        setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    };

    return (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4">
            <div className="relative w-full max-w-lg aspect-[3/4] bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
                {error ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6 text-center">
                        <CameraOff size={48} className="text-red-500 mb-4" />
                        <p className="font-medium">{error}</p>
                        <button
                            onClick={onClose}
                            className="mt-6 px-6 py-2 bg-white text-black rounded-full font-bold"
                        >
                            Close
                        </button>
                    </div>
                ) : (
                    <>
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            className="w-full h-full object-cover"
                        />
                        <canvas ref={canvasRef} className="hidden" />

                        <div className="absolute inset-x-0 bottom-0 p-8 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent">
                            <button
                                onClick={onClose}
                                className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-all"
                            >
                                <X size={24} />
                            </button>

                            <button
                                onClick={captureImage}
                                disabled={!isReady}
                                className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform disabled:opacity-50"
                            >
                                <div className="w-16 h-16 border-4 border-slate-900 rounded-full" />
                            </button>

                            <button
                                onClick={toggleCamera}
                                className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-all"
                            >
                                <RefreshCw size={24} />
                            </button>
                        </div>

                        <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-black/40 backdrop-blur-md rounded-full border border-white/10">
                            <p className="text-[10px] text-white font-bold uppercase tracking-widest">
                                {facingMode === 'user' ? 'Front Camera' : 'Rear Camera'}
                            </p>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};