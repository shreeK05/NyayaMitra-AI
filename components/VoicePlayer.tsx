
import React, { useState } from 'react';
import { generateLegalAudio } from '../services/geminiService';

interface VoicePlayerProps {
  text: string;
  lang: string;
}

const VoicePlayer: React.FC<VoicePlayerProps> = ({ text, lang }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext) => {
    const dataInt16 = new Int16Array(data.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) {
      channelData[i] = dataInt16[i] / 32768.0;
    }
    return buffer;
  };

  const handlePlay = async () => {
    if (isPlaying || isLoading) return;
    
    setIsLoading(true);
    try {
      const base64Audio = await generateLegalAudio(text, lang);
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const audioBuffer = await decodeAudioData(decode(base64Audio), audioCtx);
      
      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioCtx.destination);
      
      source.onended = () => setIsPlaying(false);
      
      setIsPlaying(true);
      source.start();
    } catch (err) {
      console.error("Audio Playback Error:", err);
      alert("Failed to play audio. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handlePlay}
      disabled={isLoading || isPlaying}
      className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
        isPlaying 
          ? 'bg-blue-600 text-white animate-pulse' 
          : 'bg-white text-blue-600 border border-blue-600 hover:bg-blue-50'
      }`}
    >
      {isLoading ? (
        <i className="fa-solid fa-spinner fa-spin"></i>
      ) : isPlaying ? (
        <i className="fa-solid fa-volume-high"></i>
      ) : (
        <i className="fa-solid fa-play"></i>
      )}
      <span className="text-sm font-semibold">
        {isLoading ? 'Generating Audio...' : isPlaying ? 'Playing Analysis' : 'Listen to Analysis'}
      </span>
    </button>
  );
};

export default VoicePlayer;
