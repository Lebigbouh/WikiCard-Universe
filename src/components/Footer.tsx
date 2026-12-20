import React, { useRef, useState } from 'react';
import { Download, Upload, Scale, Check, AlertTriangle } from 'lucide-react';
import { CollectionState } from '../types/card';

interface FooterProps {
  state: CollectionState;
  onImport: (data: unknown) => boolean;
}

export const Footer: React.FC<FooterProps> = ({ state, onImport }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const showStatus = (type: 'success' | 'error', text: string) => {
    setStatus({ type, text });
    setTimeout(() => setStatus(null), 3500);
  };

  const handleExport = () => {
    const json = JSON.stringify(state, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `archive-omega-save-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showStatus('success', 'Sauvegarde exportée (.json)');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const ok = onImport(parsed);
        if (ok) {
          showStatus('success', 'Sauvegarde restaurée avec succès');
        } else {
          showStatus('error', 'Format de fichier invalide');
        }
      } catch {
        showStatus('error', 'Impossible de lire ce fichier JSON');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <footer className="mt-16 border-t border-zinc-800 bg-[#0B0C0E] font-mono text-zinc-500">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:flex-row md:items-center md:justify-between">
        {/* Bloc Sauvegarde */}
        <div className="flex flex-col gap-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
            // Gestion de sauvegarde locale
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-[11px] text-[#EAE6DF] transition hover:border-[#4AF626] hover:text-[#4AF626]"
            >
              <Download className="h-3.5 w-3.5" />
              Exporter (.json)
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-[11px] text-[#EAE6DF] transition hover:border-[#D97706] hover:text-[#D97706]"
            >
              <Upload className="h-3.5 w-3.5" />
              Importer
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />

            {status && (
              <span
                className={`ml-1 flex items-center gap-1 text-[10px] ${
                  status.type === 'success' ? 'text-[#4AF626]' : 'text-[#A62626]'
                }`}
              >
                {status.type === 'success' ? (
                  <Check className="h-3 w-3" />
                ) : (
                  <AlertTriangle className="h-3 w-3" />
                )}
                {status.text}
              </span>
            )}
          </div>
        </div>

        {/* Bloc Licence CC BY-SA 3.0 */}
        <div className="max-w-lg text-[10px] leading-relaxed text-zinc-500 md:text-right">
          <p className="mb-1 flex items-center gap-1.5 font-bold uppercase tracking-widest text-zinc-400 md:justify-end">
            <Scale className="h-3.5 w-3.5" />
            Licence Creative Commons CC BY-SA 3.0
          </p>
          <p>
            Les concepts et textes issus de la{' '}
            <a
              href="https://scp-wiki.wikidot.com/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-zinc-700 transition hover:text-[#EAE6DF]"
            >
              Fondation SCP
            </a>{' '}
            sont partagés sous licence{' '}
            <a
              href="https://creativecommons.org/licenses/by-sa/3.0/deed.fr"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-zinc-700 transition hover:text-[#EAE6DF]"
            >
              CC BY-SA 3.0
            </a>
            . Les fiches originales <em>New Weird</em> appartiennent au projet{' '}
            <strong>Archive // Omega</strong> sous la même licence.
          </p>
        </div>
      </div>
    </footer>
  );
};
