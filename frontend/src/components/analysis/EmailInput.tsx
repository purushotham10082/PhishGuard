import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { RiUploadCloud2Line, RiFileLine, RiCloseLine, RiMailLine } from 'react-icons/ri';
import { cn } from '@/utils/helpers';

interface EmailInputProps {
  onSubmit: (content: string, source: 'paste' | 'txt' | 'eml', filename?: string) => void;
  isLoading: boolean;
}

export default function EmailInput({ onSubmit, isLoading }: EmailInputProps) {
  const [tab, setTab] = useState<'paste' | 'upload'>('paste');
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/plain': ['.txt'], 'message/rfc822': ['.eml'] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
  });

  const handleSubmit = async () => {
    if (tab === 'paste') {
      if (text.trim().length < 10) return;
      onSubmit(text.trim(), 'paste');
    } else {
      if (!file) return;
      const content = await file.text();
      const ext = file.name.split('.').pop()?.toLowerCase();
      onSubmit(content, ext === 'eml' ? 'eml' : 'txt', file.name);
    }
  };

  return (
    <div className="glass-card p-6 space-y-4">
      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-bg-primary rounded-xl w-fit">
        {(['paste', 'upload'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={cn('px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
              tab === t ? 'bg-brand-primary text-bg-primary' : 'text-text-muted hover:text-text-primary')}>
            {t === 'paste' ? '✏️ Paste Email' : '📎 Upload File'}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'paste' ? (
          <motion.div key="paste" initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:10 }}>
            <div className="relative">
              <RiMailLine className="absolute top-3 left-3 text-text-muted text-lg" />
              <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Paste the full email content here — including headers, body, and links…"
                rows={12}
                className="w-full pl-10 pr-4 py-3 bg-bg-primary border border-border rounded-xl text-sm text-text-primary placeholder:text-text-muted resize-none focus:outline-none focus:border-brand-primary/60 focus:ring-1 focus:ring-brand-primary/30 transition-all font-mono"
              />
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-text-muted font-mono">{text.length.toLocaleString()} chars</span>
              {text.length > 0 && (
                <button onClick={() => setText('')} className="text-xs text-text-muted hover:text-status-danger transition-colors">
                  Clear
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div key="upload" initial={{ opacity:0, x:10 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-10 }}>
            <div {...getRootProps()} className={cn(
              'border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200',
              isDragActive
                ? 'border-brand-primary bg-brand-glow scale-[1.01]'
                : 'border-border hover:border-brand-primary/50 hover:bg-bg-primary/50'
            )}>
              <input {...getInputProps()} />
              <RiUploadCloud2Line className="text-4xl text-text-muted mx-auto mb-3" />
              <p className="text-sm font-medium text-text-primary mb-1">
                {isDragActive ? 'Drop it here!' : 'Drag & drop your email file'}
              </p>
              <p className="text-xs text-text-muted">Supports .txt and .eml • Max 5 MB</p>
            </div>

            <AnimatePresence>
              {file && (
                <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }}
                  className="mt-3 flex items-center gap-3 p-3 rounded-xl bg-bg-primary border border-brand-primary/30">
                  <RiFileLine className="text-brand-primary text-xl flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{file.name}</p>
                    <p className="text-xs text-text-muted">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button onClick={() => setFile(null)} className="text-text-muted hover:text-status-danger transition-colors">
                    <RiCloseLine />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={handleSubmit}
        disabled={isLoading || (tab === 'paste' ? text.trim().length < 10 : !file)}
        className="btn-primary w-full py-3 text-base"
      >
        {isLoading ? (
          <><div className="spinner" /> Analyzing…</>
        ) : (
          <><RiMailLine /> Analyze Email</>
        )}
      </button>
    </div>
  );
}
