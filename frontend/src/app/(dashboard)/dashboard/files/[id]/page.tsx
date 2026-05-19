'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Folder, File, FolderPlus, Trash2, ChevronRight,
  ArrowLeft, RefreshCw, Home, Loader2, FileArchive, Download, Pencil, X, Check, Database
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

interface FileItem {
  name: string;
  type: 'file' | 'directory';
  size: number;
  modified: string;
}

function formatSize(bytes: number): string {
  if (bytes === 0) return '—';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function FileManagerPage() {
  const { id } = useParams();
  const router = useRouter();
  const [items, setItems] = useState<FileItem[]>([]);
  const currentPathRef = useRef('');
  const [currentPath, setCurrentPath] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [siteDomain, setSiteDomain] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'extracting' | 'done'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [importing, setImporting] = useState<string | null>(null);

  useEffect(() => {
    api.get('/sites').then(res => {
      const site = res.data.find((s: any) => s.id === Number(id));
      if (site) setSiteDomain(site.subdomain ? `${site.subdomain}.erri.online` : site.custom_domain);
    });
    currentPathRef.current = '';
    fetchFiles('');
  }, [id]);
  

  const fetchFiles = async (path: string) => {
    setLoading(true);
    setItems([]);
    currentPathRef.current = path;
    setCurrentPath(path);
    try {
      const res = await api.get(`/files/${id}?path=${encodeURIComponent(path)}`);
      if (res.data.success) {
        setItems(res.data.items.sort((a: FileItem, b: FileItem) => {
          if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
          return a.name.localeCompare(b.name);
        }));
      } else {
        toast.error(res.data.error || 'Gagal memuat isi folder');
      }
    } catch {
      toast.error('Gagal memuat file');
    } finally {
      setLoading(false);
    }
  };

  const navigate = (folder: string) => {
    const newPath = currentPathRef.current 
      ? `${currentPathRef.current}/${folder}` 
      : folder;
    fetchFiles(newPath);
  };

  const navigateUp = () => {
    const parts = currentPathRef.current.split('/').filter(Boolean);
    parts.pop();
    fetchFiles(parts.join('/'));
  };

  const handleDelete = async (item: FileItem) => {
    if (!confirm(`Hapus ${item.type === 'directory' ? 'folder' : 'file'} "${item.name}"?`)) return;
    const filePath = currentPath ? `${currentPath}/${item.name}` : item.name;
    setDeleting(item.name);
    try {
      await api.delete(`/files/${id}`, { data: { path: filePath } });
      toast.success(`${item.name} berhasil dihapus`);
      fetchFiles(currentPath);
    } catch {
      toast.error('Gagal menghapus');
    } finally {
      setDeleting(null);
    }
  };

  const handleMkdir = async () => {
    if (!newFolderName.trim()) return;
    const folderPath = currentPath ? `${currentPath}/${newFolderName}` : newFolderName;
    try {
      await api.post(`/files/${id}/mkdir`, { path: folderPath });
      toast.success('Folder berhasil dibuat!');
      setNewFolderName('');
      setShowNewFolder(false);
      fetchFiles(currentPath);
    } catch {
      toast.error('Gagal membuat folder');
    }
  };

  const handleRename = async (item: FileItem) => {
    if (!newName.trim() || newName === item.name) { setRenaming(null); return; }
    const itemPath = currentPath ? `${currentPath}/${item.name}` : item.name;
    try {
      const res = await api.post(`/files/${id}/rename`, { old_path: itemPath, new_name: newName });
      if (!res.data?.success) throw new Error(res.data?.error || 'Rename gagal');
      toast.success(`Berhasil diubah menjadi "${newName}"`);
      setRenaming(null);
      fetchFiles(currentPath);
    } catch (err: any) {
      toast.error(err?.message || 'Gagal rename');
    }
  };

  const handleDownload = async (item: FileItem) => {
    const filePath = currentPath ? `${currentPath}/${item.name}` : item.name;
    try {
      const res = await api.get(`/files/${id}/download`, { params: { path: filePath }, responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = item.name;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Gagal download file');
    }
  };

    const handleImportSql = async (item: FileItem) => {
    const filePath = currentPath ? `${currentPath}/${item.name}` : item.name;
    if (!confirm(`Import "${item.name}" ke database? Data yang sudah ada akan ditimpa.`)) return;
    setImporting(item.name);
    try {
      await api.post(`/files/${id}/import-sql`, { path: filePath });
      toast.success('Database berhasil diimport!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Import gagal');
    } finally {
      setImporting(null);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['.zip', '.rar'];
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowed.includes(ext)) {
      toast.error('Hanya file .zip dan .rar yang diizinkan!');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const isZip = ext === '.zip';
    const extract = isZip && confirm(`Auto-extract file ZIP ke folder saat ini?\n\nFile ZIP akan dihapus setelah di-extract.`);

    setUploading(true);
    setUploadProgress(0);
    setUploadStatus('uploading');

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onprogress = (e) => {
          if (e.lengthComputable) {
            setUploadProgress(Math.round((e.loaded / e.total) * 60));
          }
        };
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      setUploadProgress(70);
      if (extract) setUploadStatus('extracting');

      console.log('Uploading to:', `/files/${id}/upload`);
      console.log('Path:', currentPath, 'Filename:', file.name, 'Extract:', extract);

      const uploadRes = await api.post(`/files/${id}/upload`, {
        path: currentPath,
        filename: file.name,
        content: base64,
        extract,
      });

      if (!uploadRes.data?.success) {
        throw new Error(uploadRes.data?.error || 'Upload gagal di server');
      }

      setUploadProgress(100);
      setUploadStatus('done');
      toast.success(extract ? '✅ File berhasil di-extract!' : `✅ ${file.name} berhasil di-upload!`);
      setTimeout(() => {
        setUploadStatus('idle');
        setUploadProgress(0);
        fetchFiles(currentPath);
      }, 1500);

    } catch (err: any) {
      toast.error(err?.message || 'Gagal upload file');
      setUploadStatus('idle');
      setUploadProgress(0);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const breadcrumbs = currentPath.split('/').filter(Boolean);

  return (
    <div className="fm-page">
      <style>{`
        :root {
          --bg: #f4f3ee; --dark: #1e3a2f; --mid: #2e5c45; --accent: #3d7a5c;
          --muted: #8aad9a; --card-bg: #faf9f5; --border: rgba(30,58,47,0.15);
          --highlight: #d4ede1;
        }
        .fm-page { display: flex; flex-direction: column; gap: 24px; }
        .fm-header { border-bottom: 1.5px solid var(--border); padding-bottom: 24px; display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
        .fm-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; display: flex; align-items: center; gap: 8px; }
        .fm-title { font-family: 'Fraunces', serif; font-size: clamp(1.4rem, 3vw, 1.8rem); font-weight: 700; letter-spacing: -0.03em; color: var(--dark); margin-bottom: 4px; }
        .fm-title em { font-style: italic; color: var(--accent); }
        .fm-domain { font-size: 0.82rem; font-weight: 300; color: var(--muted); }
        .fm-back-btn { display: inline-flex; align-items: center; gap: 7px; padding: 9px 18px; background: transparent; color: var(--dark); border: 1.5px solid var(--border); border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.82rem; font-weight: 500; cursor: pointer; text-decoration: none; transition: background 0.15s; }
        .fm-back-btn:hover { background: var(--highlight); }
        .fm-toolbar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .fm-btn { display: inline-flex; align-items: center; gap: 7px; padding: 9px 16px; border-radius: 100px; font-family: 'DM Sans', sans-serif; font-size: 0.82rem; font-weight: 500; cursor: pointer; border: 1.5px solid var(--border); background: var(--card-bg); color: var(--dark); transition: background 0.15s, border-color 0.15s; }
        .fm-btn:hover { background: var(--highlight); border-color: var(--accent); }
        .fm-btn.primary { background: var(--dark); color: var(--bg); border-color: var(--dark); }
        .fm-btn.primary:hover { background: var(--mid); }
        .fm-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .fm-new-folder { display: flex; align-items: center; gap: 8px; }
        .fm-new-folder input { padding: 8px 12px; background: var(--bg); border: 1.5px solid var(--accent); border-radius: 9px; font-family: 'DM Sans', sans-serif; font-size: 0.82rem; color: var(--dark); outline: none; width: 180px; }
        .fm-breadcrumb { display: flex; align-items: center; gap: 4px; background: var(--card-bg); border: 1.5px solid var(--border); border-radius: 10px; padding: 10px 16px; flex-wrap: wrap; }
        .fm-crumb { display: flex; align-items: center; gap: 4px; font-size: 0.82rem; color: var(--accent); cursor: pointer; font-weight: 500; transition: color 0.15s; }
        .fm-crumb:hover { color: var(--dark); }
        .fm-crumb.active { color: var(--dark); font-weight: 600; cursor: default; }
        .fm-crumb-sep { color: var(--muted); }
        .fm-table { background: var(--card-bg); border: 1.5px solid var(--border); border-radius: 14px; overflow: hidden; }
        .fm-thead { display: grid; grid-template-columns: 2fr 80px 160px 80px; padding: 10px 20px; background: var(--dark); gap: 12px; }
        .fm-th { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(244,243,238,0.6); }
        .fm-row { display: grid; grid-template-columns: 2fr 80px 160px 80px; padding: 12px 20px; border-bottom: 1px solid var(--border); gap: 12px; align-items: center; transition: background 0.15s; }
        .fm-row:last-child { border-bottom: none; }
        .fm-row:hover { background: var(--highlight); }
        .fm-row.is-dir { cursor: pointer; }
        .fm-name { display: flex; align-items: center; gap: 10px; font-size: 0.875rem; font-weight: 500; color: var(--dark); }
        .fm-name-icon { color: var(--accent); flex-shrink: 0; }
        .fm-name-icon.dir { color: #f59e0b; }
        .fm-size { font-size: 0.78rem; color: var(--muted); font-weight: 300; }
        .fm-date { font-size: 0.78rem; color: var(--muted); font-weight: 300; }
        .fm-action-btn { width: 26px; height: 26px; border-radius: 6px; border: none; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: var(--muted); transition: background 0.15s, color 0.15s; }
        .fm-action-btn:hover { background: var(--highlight); color: var(--accent); }
        .fm-action-btn.danger:hover { background: #fee2e2; color: #dc2626; }
        .fm-actions { display: flex; justify-content: flex-end; gap: 4px; }
        .fm-empty { padding: 48px 24px; text-align: center; color: var(--muted); }
        .fm-upload-hint { background: var(--highlight); border: 1px solid var(--muted); border-radius: 10px; padding: 12px 16px; font-size: 0.8rem; color: var(--mid); }
        .skeleton { background: linear-gradient(90deg, #e0e0e0 25%, #f0f0f0 50%, #e0e0e0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 8px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        @media (max-width: 768px) {
          .fm-thead { grid-template-columns: 1fr 60px 40px; }
          .fm-row { grid-template-columns: 1fr 60px 40px; }
          .fm-date { display: none; }
        }
      `}</style>

      <div className="fm-header">
        <div>
          <p className="fm-label">
            <ArrowLeft size={13} style={{ cursor: 'pointer' }} onClick={() => router.push('/dashboard/sites')} />
            File Manager
          </p>
          <h1 className="fm-title">public_html <em>/</em></h1>
          {siteDomain && <p className="fm-domain">{siteDomain}</p>}
        </div>
        <Link href="/dashboard/sites" className="fm-back-btn">
          <ArrowLeft size={14} /> Kembali ke Sites
        </Link>
      </div>

      <div className="fm-toolbar">
        <input ref={fileInputRef} type="file" style={{ display: 'none' }} accept=".zip,.rar" onChange={handleUpload} />
        <button className="fm-btn primary" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
          {uploading ? <Loader2 size={14} className="animate-spin" /> : <FileArchive size={14} />}
          {uploading ? 'Uploading...' : 'Upload .zip / .rar'}
        </button>
        <button className="fm-btn" onClick={() => setShowNewFolder(!showNewFolder)}>
          <FolderPlus size={14} /> Folder Baru
        </button>
        {currentPath && (
          <button className="fm-btn" onClick={navigateUp}>
            <ArrowLeft size={14} /> Naik
          </button>
        )}
        <button className="fm-btn" onClick={() => fetchFiles(currentPath)}>
          <RefreshCw size={14} /> Refresh
        </button>
        {showNewFolder && (
          <div className="fm-new-folder">
            <input
              placeholder="nama-folder"
              value={newFolderName}
              onChange={e => setNewFolderName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleMkdir()}
              autoFocus
            />
            <button className="fm-btn primary" onClick={handleMkdir}>Buat</button>
            <button className="fm-btn" onClick={() => { setShowNewFolder(false); setNewFolderName(''); }}>Batal</button>
          </div>
        )}
      </div>

      {uploadStatus !== 'idle' && (
        <div style={{ background: 'var(--card-bg)', border: '1.5px solid var(--border)', borderRadius: 12, padding: '16px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--dark)' }}>
              {uploadStatus === 'uploading' && '⬆️ Mengupload file...'}
              {uploadStatus === 'extracting' && '📦 Mengekstrak ZIP...'}
              {uploadStatus === 'done' && '✅ Selesai!'}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{uploadProgress}%</span>
          </div>
          <div style={{ background: 'var(--border)', borderRadius: 100, height: 6, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 100,
              background: uploadStatus === 'done' ? '#16a34a' : 'var(--accent)',
              width: `${uploadProgress}%`,
              transition: 'width 0.3s ease',
            }} />
          </div>
        </div>
      )}

      <div className="fm-upload-hint">
        💡 Upload file <strong>.zip</strong> untuk auto-extract. File <strong>.rar</strong> bisa di-upload tapi extract manual. Langsung live di <strong>{siteDomain || '...'}</strong> setelah upload!
      </div>

      <div className="fm-breadcrumb">
        <span className="fm-crumb" onClick={() => fetchFiles('')}>
          <Home size={13} /> public_html
        </span>
        {breadcrumbs.map((crumb, i) => (
          <>
            <ChevronRight size={13} key={`sep-${i}`} className="fm-crumb-sep" />
            <span
              key={crumb}
              className={`fm-crumb ${i === breadcrumbs.length - 1 ? 'active' : ''}`}
              onClick={() => i < breadcrumbs.length - 1 ? fetchFiles(breadcrumbs.slice(0, i + 1).join('/')) : undefined}
            >
              {crumb}
            </span>
          </>
        ))}
      </div>

      <div className="fm-table">
        <div className="fm-thead">
          <span className="fm-th">Nama</span>
          <span className="fm-th">Ukuran</span>
          <span className="fm-th">Diubah</span>
          <span className="fm-th"></span>
        </div>
        {loading ? (
          [1,2,3].map(i => (
            <div key={i} className="fm-row">
              <div className="skeleton" style={{ height: 20 }} />
              <div className="skeleton" style={{ height: 14, width: 50 }} />
              <div className="skeleton" style={{ height: 14, width: 100 }} />
              <div />
            </div>
          ))
        ) : items.length === 0 ? (
          <div className="fm-empty">
            <Folder size={36} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }} />
            <p>Folder ini kosong. Upload file untuk memulai!</p>
          </div>
        ) : items.map(item => (
          <div
            key={item.name}
            className={`fm-row ${item.type === 'directory' ? 'is-dir' : ''}`}
            onClick={() => item.type === 'directory' && navigate(item.name)}
          >
            <div className="fm-name" onClick={e => item.type === 'directory' && e.stopPropagation()}>
              {item.type === 'directory'
                ? <Folder size={16} className="fm-name-icon dir" />
                : item.name.endsWith('.zip') || item.name.endsWith('.rar')
                  ? <FileArchive size={16} className="fm-name-icon" />
                  : <File size={16} className="fm-name-icon" />
              }
              {renaming === item.name ? (
                <input
                  autoFocus
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleRename(item); if (e.key === 'Escape') setRenaming(null); }}
                  onClick={e => e.stopPropagation()}
                  style={{ border: '1.5px solid var(--accent)', borderRadius: 6, padding: '2px 8px', fontSize: '0.82rem', outline: 'none', width: 160 }}
                />
              ) : item.name}
            </div>
            <div className="fm-size">{item.type === 'directory' ? '—' : formatSize(item.size)}</div>
            <div className="fm-date">
              {new Date(item.modified).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
            <div className="fm-actions">
              {renaming === item.name ? (
                <>
                  <button className="fm-action-btn" title="Simpan" onClick={e => { e.stopPropagation(); handleRename(item); }}><Check size={13} /></button>
                  <button className="fm-action-btn" title="Batal" onClick={e => { e.stopPropagation(); setRenaming(null); }}><X size={13} /></button>
                </>
              ) : (
                <>
                  {item.type === 'file' && (
                    <button className="fm-action-btn" title="Download" onClick={e => { e.stopPropagation(); handleDownload(item); }}><Download size={13} /></button>
                  )}
                  {item.type === 'file' && item.name.toLowerCase().endsWith('.sql') && (
                    <button
                      className="fm-action-btn"
                      title="Import ke Database"
                      onClick={e => { e.stopPropagation(); handleImportSql(item); }}
                      disabled={importing === item.name}
                    >
                      {importing === item.name ? <Loader2 size={13} className="animate-spin" /> : <Database size={13} />}
                    </button>
                  )}
                  <button className="fm-action-btn" title="Rename" onClick={e => { e.stopPropagation(); setRenaming(item.name); setNewName(item.name); }}><Pencil size={13} /></button>
                  <button
                    className="fm-action-btn danger"
                    title="Hapus"
                    onClick={e => { e.stopPropagation(); handleDelete(item); }}
                    disabled={deleting === item.name}
                  >
                    {deleting === item.name ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
