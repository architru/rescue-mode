import { useCallback, useEffect, useRef, useState } from 'react';
import { AssistantState } from '../types';

const BAR_COUNT = 24;

export function useAudioVisualizer(assistantState: AssistantState) {
  const [levels, setLevels] = useState<number[]>(() => Array(BAR_COUNT).fill(0.12));
  const [micPermissionGranted, setMicPermissionGranted] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRequestRef = useRef(0);

  const cleanupAudioGraph = useCallback(() => {
    streamRequestRef.current += 1;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setMicPermissionGranted(false);
    setLevels(Array(BAR_COUNT).fill(0.12));
  }, []);

  const attachMicrophoneStream = useCallback(async () => {
    if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) return;
    const requestId = ++streamRequestRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (requestId !== streamRequestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      setMicPermissionGranted(true);

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === 'suspended') await ctx.resume();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);
      analyserRef.current = analyser;
    } catch {
      if (requestId === streamRequestRef.current) setMicPermissionGranted(false);
    }
  }, []);

  useEffect(() => {
    if (assistantState === 'LISTENING') {
      attachMicrophoneStream();
    } else {
      cleanupAudioGraph();
    }
  }, [assistantState, attachMicrophoneStream, cleanupAudioGraph]);

  useEffect(() => {
    if (assistantState === 'IDLE' || assistantState === 'ERROR') {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setLevels(Array(BAR_COUNT).fill(0.12));
      return;
    }

    let lastTime = 0;

    const tick = (now: number) => {
      if (now - lastTime > 55) {
        lastTime = now;

        if (assistantState === 'LISTENING' && analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
          analyserRef.current.getByteFrequencyData(dataArray);
          const next = Array.from({ length: BAR_COUNT }, (_, idx) => {
            const sample = dataArray[idx % dataArray.length] ?? 0;
            const norm = sample / 255;
            return Math.max(0.14, Math.min(1, norm * 1.15));
          });
          setLevels(next);
        } else if (assistantState === 'SPEAKING') {
          const t = now * 0.006;
          const next = Array.from({ length: BAR_COUNT }, (_, idx) => {
            const wave = Math.sin(t + idx * 0.45) * 0.35 + Math.cos(t * 0.7 - idx * 0.25) * 0.2;
            return Math.max(0.2, Math.min(0.95, 0.52 + wave));
          });
          setLevels(next);
        } else if (assistantState === 'THINKING') {
          const t = now * 0.004;
          const next = Array.from({ length: BAR_COUNT }, (_, idx) => {
            const pulse = 0.28 + 0.16 * Math.sin(t - idx * 0.35);
            return Math.max(0.15, Math.min(0.55, pulse));
          });
          setLevels(next);
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [assistantState]);

  useEffect(() => {
    return () => cleanupAudioGraph();
  }, [cleanupAudioGraph]);

  return {
    levels,
    micPermissionGranted,
  };
}
