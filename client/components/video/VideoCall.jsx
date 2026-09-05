'use client';
import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Video, VideoOff, Phone, PhoneOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { getSocket } from '../../lib/socket';
import { getUser } from '../../lib/auth';

export default function VideoCall({ roomId, targetUserId, onEnd }) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef = useRef(null);
  const streamRef = useRef(null);
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(true);
  const user = getUser();

  useEffect(() => {
    startCall();
    return () => { endCall(); };
  }, []);

  const startCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      const socket = getSocket();
      if (!socket) return;

      const SimplePeer = (await import('simple-peer')).default;

      const isInitiator = user?._id < targetUserId;
      const peer = new SimplePeer({ initiator: isInitiator, stream, trickle: false });
      peerRef.current = peer;

      peer.on('signal', (data) => {
        if (data.type === 'offer') {
          socket.emit('webrtc_offer', { roomId, offer: data, targetUserId });
        } else if (data.type === 'answer') {
          socket.emit('webrtc_answer', { roomId, answer: data, targetUserId });
        } else {
          socket.emit('webrtc_ice_candidate', { roomId, candidate: data, targetUserId });
        }
      });

      peer.on('stream', (remoteStream) => {
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;
        setConnected(true);
        setConnecting(false);
      });

      peer.on('error', (err) => {
        console.error('Peer error:', err);
        toast.error('Connection error. Please retry.');
      });

      peer.on('close', () => { setConnected(false); });

      socket.on('webrtc_offer', ({ offer, fromUserId }) => {
        if (!isInitiator) peer.signal(offer);
      });

      socket.on('webrtc_answer', ({ answer }) => {
        if (isInitiator) peer.signal(answer);
      });

      socket.on('webrtc_ice_candidate', ({ candidate }) => {
        peer.signal(candidate);
      });

      socket.on('call_ended', () => {
        toast('The other party ended the call');
        endCall();
        onEnd?.();
      });

      setTimeout(() => { if (!connected) setConnecting(false); }, 30000);
    } catch (err) {
      console.error('Media error:', err);
      toast.error('Could not access camera/microphone');
      setConnecting(false);
    }
  };

  const endCall = () => {
    const socket = getSocket();
    socket?.emit('call_ended', { roomId, targetUserId });
    socket?.off('webrtc_offer');
    socket?.off('webrtc_answer');
    socket?.off('webrtc_ice_candidate');
    socket?.off('call_ended');

    if (peerRef.current) { peerRef.current.destroy(); peerRef.current = null; }
    if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
    onEnd?.();
  };

  const toggleMic = () => {
    const audioTrack = streamRef.current?.getAudioTracks()[0];
    if (audioTrack) { audioTrack.enabled = !audioTrack.enabled; setMicOn(audioTrack.enabled); }
  };

  const toggleVideo = () => {
    const videoTrack = streamRef.current?.getVideoTracks()[0];
    if (videoTrack) { videoTrack.enabled = !videoTrack.enabled; setVideoOn(videoTrack.enabled); }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 flex flex-col z-50">
      <div className="relative flex-1">
        <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />

        {connecting && !connected && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80">
            <div className="text-center text-white">
              <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-lg font-medium">Connecting...</p>
              <p className="text-gray-400 text-sm mt-1">Waiting for the other party</p>
            </div>
          </div>
        )}

        <video ref={localVideoRef} autoPlay playsInline muted
          className="absolute top-4 right-4 w-32 h-24 object-cover rounded-xl border-2 border-white shadow-lg bg-gray-800" />
      </div>

      <div className="bg-gray-900/90 backdrop-blur py-6 flex items-center justify-center gap-6">
        <button onClick={toggleMic}
          className={`w-14 h-14 rounded-full flex items-center justify-center transition ${micOn ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}`}>
          {micOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
        </button>
        <button onClick={() => { endCall(); }}
          className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition">
          <PhoneOff className="w-7 h-7" />
        </button>
        <button onClick={toggleVideo}
          className={`w-14 h-14 rounded-full flex items-center justify-center transition ${videoOn ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}`}>
          {videoOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
        </button>
      </div>
    </div>
  );
}
