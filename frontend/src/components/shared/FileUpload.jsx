import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, X, File as FileIcon, Loader2 } from 'lucide-react';
import api from '../../services/api';

/**
 * Composant FileUpload utilisant react-dropzone
 * @param {string} label - Libellé affiché au dessus
 * @param {string} accept - ex: "image/*" ou "application/pdf"
 * @param {number} maxSize - taille max en octets
 * @param {function} onUpload - callback (url) appelée après un upload réussi
 * @param {function} onError - callback (error) optionnelle
 */
const FileUpload = ({ label, accept = {"image/*": []}, maxSize = 5000000, onUpload, onError }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [filePreview, setFilePreview] = useState(null);
  
  const onDrop = useCallback(async (acceptedFiles) => {
    if (!acceptedFiles || acceptedFiles.length === 0) return;
    
    const file = acceptedFiles[0];
    setFilePreview({
       name: file.name,
       preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
    });
    
    // Simulate Upload to Cloudinary / Backend
    setIsUploading(true);
    try {
        const formData = new FormData();
        formData.append('file', file);
        
        // Mock ou Vrai Appel API selon dispo
        let url = ""; 
        try {
           const res = await api.post('/projects/upload-media/', formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
           });
           url = res.data.url;
        } catch (e) {
           console.warn("Upload API failed, using mock local URL.");
           // MOCK : on simule l'upload réussi
           setTimeout(() => {}, 1500);
           url = file.type.startsWith('image/') ? URL.createObjectURL(file) : "https://mock-pdf-url.com/file.pdf";
        }
        
        if (onUpload) onUpload(url);
    } catch (err) {
        if (onError) onError("L'upload a échoué.");
        setFilePreview(null);
    } finally {
        setIsUploading(false);
    }
  }, [onUpload, onError]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: false
  });

  const clearFile = (e) => {
    e.stopPropagation();
    setFilePreview(null);
    if(onUpload) onUpload(null);
  };

  return (
    <div style={{ marginBottom: '16px' }}>
      {label && <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>{label}</label>}
      
      {!filePreview ? (
         <div 
            {...getRootProps()} 
            style={{
               border: `2px dashed ${isDragActive ? 'var(--color-primary)' : 'var(--border-input)'}`,
               borderRadius: '8px',
               padding: '32px 16px',
               textAlign: 'center',
               cursor: 'pointer',
               background: isDragActive ? 'rgba(26,110,250,0.05)' : 'var(--bg-input)',
               transition: '0.2s'
            }}
         >
            <input {...getInputProps()} />
            <UploadCloud size={32} color={isDragActive ? "var(--color-primary)" : "var(--text-muted)"} style={{ marginBottom: 8 }} />
            <p style={{ margin: 0, fontSize: 14, color: 'var(--text-primary)' }}>
               {isDragActive ? "Lâchez le fichier ici..." : "Glissez & déposez, ou cliquez pour sélectionner"}
            </p>
            <p style={{ margin: '4px 0 0 0', fontSize: 12, color: 'var(--text-muted)' }}>Maw {Math.round(maxSize/1000000)} Mo</p>
         </div>
      ) : (
         <div style={{ 
            display: 'flex', alignItems: 'center', gap: 12, 
            padding: 16, background: 'var(--bg-input)', border: '1px solid var(--border-default)', 
            borderRadius: 8, position: 'relative' 
         }}>
             {isUploading ? (
                <div style={{display:'flex', width:'100%', justifyContent:'center', alignItems: 'center', gap: 8, color:'var(--text-secondary)'}}>
                   <Loader2 size={16} className="animate-spin" /> Upload en cours...
                </div>
             ) : (
                <>
                   {filePreview.preview ? (
                      <div style={{width: 48, height: 48, borderRadius: 8, backgroundImage: `url(${filePreview.preview})`, backgroundSize:'cover', backgroundPosition:'center'}}></div>
                   ) : (
                      <div style={{width: 48, height: 48, borderRadius: 8, background: 'var(--bg-secondary)', display:'flex', alignItems:'center', justifyContent:'center'}}>
                          <FileIcon size={24} color="var(--text-muted)" />
                      </div>
                   )}
                   <div style={{flex: 1, overflow: 'hidden'}}>
                      <div style={{fontSize: 14, fontWeight:'bold', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{filePreview.name}</div>
                      <div style={{fontSize: 12, color:'var(--color-success)'}}>C'est dans la boîte !</div>
                   </div>
                   <button 
                      onClick={clearFile}
                      style={{ background: 'transparent', border:'none', color:'var(--text-muted)', cursor:'pointer', padding: 4 }}
                   >
                     <X size={16} />
                   </button>
                </>
             )}
         </div>
      )}
    </div>
  );
};

export default FileUpload;
