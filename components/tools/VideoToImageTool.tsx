'use client';

import { useEffect, useRef, useState } from 'react';
import FileDropzone from '../FileDropzone';
import { useLanguage } from '../../lib/LanguageContext';

type CapturedScene = { id: number; name: string; time: number; url: string };
type ImageFormat = 'png' | 'jpeg';

const supportedVideoExtensions = ['.mp4', '.webm', '.mov', '.m4v', '.ogv', '.ogg'];

function formatTime(seconds: number) {
  const wholeSeconds = Math.floor(seconds);
  const hours = Math.floor(wholeSeconds / 3600);
  const minutes = Math.floor((wholeSeconds % 3600) / 60);
  const remainingSeconds = wholeSeconds % 60;
  return [hours, minutes, remainingSeconds].map((part) => String(part).padStart(2, '0')).join(':');
}

export default function VideoToImageTool() {
  const { language } = useLanguage();
  const isIndonesian = language === 'id';
  const videoRef = useRef<HTMLVideoElement>(null);
  const capturedUrlsRef = useRef<string[]>([]);
  const captureIdRef = useRef(0);
  const [videoUrl, setVideoUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [duration, setDuration] = useState(0);
  const [format, setFormat] = useState<ImageFormat>('png');
  const [scenes, setScenes] = useState<CapturedScene[]>([]);
  const [error, setError] = useState('');
  const [capturing, setCapturing] = useState(false);

  const labels = isIndonesian
    ? {
        description: 'Pilih video, putar atau geser ke adegan yang diinginkan, lalu simpan frame tersebut sebagai gambar. Video diproses sepenuhnya di browser.',
        upload: 'Unggah video',
        uploadHint: 'Pilih video MP4, WebM, MOV, M4V, atau OGG dari perangkat Anda.',
        player: 'Pratinjau video',
        duration: 'Durasi',
        format: 'Format gambar',
        capture: 'Simpan adegan saat ini',
        capturing: 'Menyimpan adegan...',
        sceneList: 'Adegan tersimpan',
        noScenes: 'Putar atau geser video ke adegan, lalu simpan adegan tersebut.',
        download: 'Unduh gambar',
        remove: 'Hapus adegan',
        clear: 'Hapus semua adegan',
        videoError: 'Video tidak dapat diputar. Coba format atau file lain yang didukung browser.',
        unsupported: 'Pilih file video MP4, WebM, MOV, M4V, atau OGG.',
        frameError: 'Adegan tidak dapat disimpan sebagai gambar. Coba pindah ke frame lain.',
      }
    : {
        description: 'Choose a video, play or seek to a scene, then save that frame as an image. The video is processed entirely in your browser.',
        upload: 'Upload a video',
        uploadHint: 'Choose an MP4, WebM, MOV, M4V, or OGG video from your device.',
        player: 'Video preview',
        duration: 'Duration',
        format: 'Image format',
        capture: 'Save current scene',
        capturing: 'Saving scene...',
        sceneList: 'Saved scenes',
        noScenes: 'Play or seek the video to a scene, then save that scene.',
        download: 'Download image',
        remove: 'Remove scene',
        clear: 'Clear all scenes',
        videoError: 'The video could not be played. Try another browser-supported format or file.',
        unsupported: 'Choose an MP4, WebM, MOV, M4V, or OGG video file.',
        frameError: 'The scene could not be saved as an image. Try another frame.',
      };

  useEffect(() => {
    if (!videoUrl) return undefined;
    return () => URL.revokeObjectURL(videoUrl);
  }, [videoUrl]);

  useEffect(() => () => {
    capturedUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const clearScenes = () => {
    capturedUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    capturedUrlsRef.current = [];
    setScenes([]);
  };

  const handleUpload = (files: File[]) => {
    const selectedFile = files[0];
    if (!selectedFile) return;

    const extension = `.${selectedFile.name.split('.').pop()?.toLowerCase() ?? ''}`;
    if (!selectedFile.type.startsWith('video/') && !supportedVideoExtensions.includes(extension)) {
      setError(labels.unsupported);
      return;
    }

    captureIdRef.current += 1;
    clearScenes();
    setVideoUrl(URL.createObjectURL(selectedFile));
    setFileName(selectedFile.name);
    setDuration(0);
    setError('');
  };

  const captureScene = async () => {
    const video = videoRef.current;
    if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth || !video.videoHeight || capturing) return;

    setCapturing(true);
    setError('');
    const captureId = captureIdRef.current;
    const currentTime = video.currentTime;

    try {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas context unavailable');

      if (format === 'jpeg') {
        context.fillStyle = '#ffffff';
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result);
          else reject(new Error('Unable to encode captured frame'));
        }, format === 'jpeg' ? 'image/jpeg' : 'image/png', 0.92);
      });

      if (captureId !== captureIdRef.current) return;
      const url = URL.createObjectURL(blob);
      capturedUrlsRef.current.push(url);
      const sceneIndex = capturedUrlsRef.current.length;
      const extension = format === 'jpeg' ? 'jpg' : 'png';
      const baseName = fileName.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-') || 'video';
      setScenes((current) => [...current, {
        id: Date.now() + sceneIndex,
        name: `${baseName}-scene-${sceneIndex}-${formatTime(currentTime).replace(/:/g, '-')}.${extension}`,
        time: currentTime,
        url,
      }]);
    } catch (caughtError) {
      console.error('Unable to capture video scene:', caughtError);
      setError(labels.frameError);
    } finally {
      setCapturing(false);
    }
  };

  const removeScene = (scene: CapturedScene) => {
    URL.revokeObjectURL(scene.url);
    capturedUrlsRef.current = capturedUrlsRef.current.filter((url) => url !== scene.url);
    setScenes((current) => current.filter((item) => item.id !== scene.id));
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200/70 bg-slate-50 p-5 dark:border-slate-800/70 dark:bg-slate-900/95">
        <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">{labels.description}</p>
      </div>

      <div className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-soft dark:border-slate-800/70 dark:bg-slate-950">
        <FileDropzone label={labels.upload} hint={labels.uploadHint} accept="video/*,.mp4,.webm,.mov,.m4v,.ogv,.ogg" onFiles={handleUpload} />
        {fileName ? <p className="mt-4 break-all text-sm font-semibold text-slate-900 dark:text-white">{fileName}</p> : null}

        {videoUrl ? (
          <div className="mt-6">
            <p className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">{labels.player}</p>
            <video
              ref={videoRef}
              key={videoUrl}
              src={videoUrl}
              controls
              preload="metadata"
              onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
              onError={() => setError(labels.videoError)}
              className="max-h-[70vh] w-full rounded-3xl bg-black"
            />
            {duration > 0 && Number.isFinite(duration) ? (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{labels.duration}: {formatTime(duration)}</p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800/80 dark:bg-slate-900">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{labels.format}</p>
            <div className="mt-3 grid grid-cols-2 gap-3" role="group" aria-label={labels.format}>
              {(['png', 'jpeg'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={format === value}
                  onClick={() => setFormat(value)}
                  className={`rounded-3xl border px-4 py-3 text-sm font-semibold transition ${format === value ? 'border-sky-500 bg-sky-50 text-slate-900 dark:border-sky-400 dark:bg-slate-900 dark:text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300'}`}
                >
                  {value === 'jpeg' ? 'JPG' : 'PNG'}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={captureScene}
            disabled={!videoUrl || !duration || capturing}
            className="self-end rounded-3xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {capturing ? labels.capturing : labels.capture}
          </button>
        </div>

        {error ? <p role="alert" className="mt-4 rounded-3xl border border-rose-300/70 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-600/60 dark:bg-rose-900/30 dark:text-rose-200">{error}</p> : null}
      </div>

      <section className="rounded-3xl border border-slate-200/70 bg-slate-50 p-6 dark:border-slate-800/70 dark:bg-slate-900/95">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{labels.sceneList} ({scenes.length})</h2>
          {scenes.length > 0 ? (
            <button type="button" onClick={clearScenes} className="rounded-3xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
              {labels.clear}
            </button>
          ) : null}
        </div>
        {scenes.length ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {scenes.map((scene) => (
              <article key={scene.id} className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950">
                <img src={scene.url} alt={`${labels.sceneList} ${formatTime(scene.time)}`} className="aspect-video w-full bg-slate-200 object-contain dark:bg-slate-800" />
                <div className="space-y-3 p-4">
                  <p className="break-all text-sm font-medium text-slate-900 dark:text-white">{formatTime(scene.time)}</p>
                  <a href={scene.url} download={scene.name} className="block rounded-3xl bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-sky-600 dark:hover:bg-sky-500">
                    {labels.download}
                  </a>
                  <button type="button" onClick={() => removeScene(scene)} className="w-full rounded-3xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:text-slate-200">
                    {labels.remove}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-4 rounded-3xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">{labels.noScenes}</p>
        )}
      </section>
    </div>
  );
}
