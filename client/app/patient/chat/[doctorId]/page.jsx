'use client';
import { useEffect, useState, useRef, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { Send, Video, Phone, ArrowLeft, Paperclip } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../../../../lib/api';
import { initSocket, getSocket } from '../../../../lib/socket';
import { getUser, getToken } from '../../../../lib/auth';
import VideoCall from '../../../../components/video/VideoCall';

function ChatContent() {
  const { doctorId } = useParams();
  const searchParams = useSearchParams();
  const roomId = searchParams.get('room');
  const user = getUser();
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [inCall, setInCall] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    initializeChat();
    const socket = initSocket(token);

    socket.on('receive_message', (msg) => {
      setMessages((prev) => {
        if (prev.find((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    });

    socket.on('typing', ({ userId }) => { if (userId !== user?._id) setTyping(true); });
    socket.on('stop_typing', ({ userId }) => { if (userId !== user?._id) setTyping(false); });

    if (roomId) setInCall(true);

    return () => { socket.off('receive_message'); socket.off('typing'); socket.off('stop_typing'); };
  }, [doctorId]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const initializeChat = async () => {
    try {
      const chatRes = await api.post(`/chats/init/${doctorId}`);
      const chatData = chatRes.data.data;
      setChat(chatData);
      const token = getToken();
      const socket = initSocket(token);
      socket.emit('join_chat', chatData._id);
      const msgRes = await api.get(`/chats/${chatData._id}/messages`);
      setMessages(msgRes.data.data?.messages || []);
      await api.put(`/chats/${chatData._id}/read`);
    } catch (err) { toast.error('Failed to load chat'); }
    finally { setLoading(false); }
  };

  const sendMessage = async () => {
    if (!input.trim() || !chat) return;
    const content = input.trim();
    setInput('');
    try {
      await api.post(`/chats/${chat._id}/messages`, { content, type: 'text' });
      const socket = getSocket();
      socket?.emit('stop_typing', { chatId: chat._id });
    } catch { toast.error('Failed to send message'); }
  };

  const handleTyping = () => {
    const socket = getSocket();
    socket?.emit('typing', { chatId: chat?._id });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => socket?.emit('stop_typing', { chatId: chat?._id }), 2000);
  };

  const otherUser = chat?.participants?.find((p) => p._id !== user?._id);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;

  if (inCall && roomId) {
    return (
      <VideoCall
        roomId={roomId}
        targetUserId={doctorId}
        onEnd={() => setInCall(false)}
      />
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
        <Link href="/patient/dashboard" className="text-gray-500"><ArrowLeft className="w-5 h-5" /></Link>
        <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(otherUser?.fullName || 'D')}&background=dbeafe&color=2563eb`}
          className="w-10 h-10 rounded-full" alt="" />
        <div className="flex-1">
          <p className="font-medium text-gray-900">Dr. {otherUser?.fullName}</p>
          {typing && <p className="text-xs text-primary-600">Typing...</p>}
        </div>
        {roomId && (
          <button onClick={() => setInCall(true)} className="flex items-center gap-1.5 bg-primary-600 text-white px-3 py-1.5 rounded-lg text-sm">
            <Video className="w-4 h-4" /> Join Call
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => {
          const isOwn = msg.senderId?._id === user?._id || msg.senderId === user?._id;
          return (
            <div key={msg._id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${isOwn ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-white text-gray-900 shadow-sm rounded-bl-sm'}`}>
                <p>{msg.content}</p>
                <p className={`text-xs mt-1 ${isOwn ? 'text-blue-200' : 'text-gray-400'}`}>
                  {format(new Date(msg.createdAt), 'HH:mm')}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white border-t border-gray-100 p-4">
        <div className="flex gap-2 items-center">
          <input className="flex-1 input" placeholder="Type a message..."
            value={input}
            onChange={(e) => { setInput(e.target.value); handleTyping(); }}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()} />
          <button onClick={sendMessage} disabled={!input.trim()}
            className="w-10 h-10 bg-primary-600 hover:bg-primary-700 text-white rounded-full flex items-center justify-center transition disabled:opacity-50">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>}><ChatContent /></Suspense>;
}
