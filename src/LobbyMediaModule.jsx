import React,{useEffect,useState} from 'react';
import {callRestaurantOperation} from './staffAuth.js';

const DEFAULTS=[
 {id:'hero-1',label:'Presentación 1',photo:'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1200&q=72'},
 {id:'hero-2',label:'Presentación 2',photo:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=72'},
 {id:'hero-3',label:'Presentación 3',photo:'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=1200&q=72'}
];
export default function LobbyMediaModule({authUser,onNotice=()=>{}}){
 const [media,setMedia]=useState({slides:DEFAULTS,offerPhoto:null});
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function load(){setError('');try{const r=await callRestaurantOperation(authUser.token,{action:'get_lobby_media'});if(r.media&&typeof r.media==='object'){const savedSlides=Array.isArray(r.media.slides)?r.media.slides:[];setMedia({...r.media,slides:savedSlides.length?savedSlides:DEFAULTS});}}catch(e){setError(e.message||'No se pudo cargar la galería.');}}
 useEffect(()=>{load();},[]);
 async function upload(file){
  if(!file)return null;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Usa una imagen JPG, PNG o WEBP.');
  if(file.size>4*1024*1024)throw new Error('La imagen no puede superar 4 MB.');
  const base64=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file);});
  const r=await callRestaurantOperation(authUser.token,{action:'upload_lobby_image',mime_type:file.type,file_base64:base64});
  return r.url;
 }
 async function editSlide(index,file){if(!file)return;setBusy(true);setError('');try{const url=await upload(file);setMedia(m=>({...m,slides:m.slides.map((s,i)=>i===index?{...s,photo:url}:s)}));onNotice('Imagen actualizada. Pulsa Guardar y publicar para aplicar el cambio.');}catch(e){setError(e.message);}finally{setBusy(false);}}
 async function editOffer(file){if(!file)return;setBusy(true);setError('');try{const url=await upload(file);setMedia(m=>({...m,offerPhoto:url}));onNotice('Imagen promocional actualizada. Guarda para publicarla.');}catch(e){setError(e.message);}finally{setBusy(false);}}
 function addSlide(){if(media.slides.length>=5)return;setMedia(m=>({...m,slides:[...m.slides,{id:'hero-'+Date.now(),label:'Nueva presentación',photo:null}]}));}
 function removeSlide(index){if(media.slides.length<=1){setError('Debe quedar al menos una presentación en el carrusel.');return;}if(!window.confirm('¿Eliminar esta imagen del carrusel? El cambio se aplicará al guardar.'))return;setMedia(m=>({...m,slides:m.slides.filter((_,i)=>i!==index)}));}
 function removeOffer(){if(!window.confirm('¿Eliminar la imagen promocional?'))return;setMedia(m=>({...m,offerPhoto:null}));}
 function renameSlide(index){const current=media.slides[index];const label=window.prompt('Nombre de la presentación:',current.label||'');if(label===null)return;setMedia(m=>({...m,slides:m.slides.map((s,i)=>i===index?{...s,label:label.trim().slice(0,80)||'Presentación '+(i+1)}:s)}));}
 async function save(){setBusy(true);setError('');try{await callRestaurantOperation(authUser.token,{action:'save_lobby_media',media});onNotice('Imágenes del lobby guardadas y publicadas.');}catch(e){setError(e.message||'No se pudieron guardar las imágenes.');}finally{setBusy(false);}}
 const card={background:'linear-gradient(145deg,#103b2b,#08251d)',border:'1px solid #c7a45a',borderRadius:14,padding:16,marginBottom:14,color:'#fff8e9'};
 const button={background:'#17633d',color:'#fff',border:'1px solid #d8b45f',borderRadius:8,padding:'9px 13px',fontWeight:700,cursor:'pointer'};
 const editLabel={...button,display:'inline-block',position:'relative',overflow:'hidden'};
 return <section className="panel"><div className="panel-head"><div><span className="tag">ASIA GOURMET · CONTENIDO PÚBLICO</span><h2>Imágenes del lobby y presentación</h2><p>Edita o elimina cada imagen individualmente. Los cambios se publican al guardar.</p></div><button className="primary" disabled={busy} onClick={save}>{busy?'Procesando…':'Guardar y publicar'}</button></div>
 {error&&<p role="alert" style={{...card,background:'#593d19'}}>{error}</p>}
 <div style={{...card,display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',gap:14}}>
 {media.slides.map((s,i)=><article key={s.id||i} style={{background:'#f8f5ec',color:'#17382b',borderRadius:10,padding:12}}>
 <b>{s.label||'Presentación '+(i+1)}</b>
 {s.photo?<img src={s.photo} alt={s.label||'Imagen del carrusel'} style={{width:'100%',height:145,objectFit:'cover',borderRadius:8,margin:'9px 0'}}/>:<div style={{height:145,display:'grid',placeItems:'center',background:'#e8e2d4',borderRadius:8,margin:'9px 0'}}>Sin fotografía</div>}
 <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}>
  <label style={editLabel}>Editar<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{editSlide(i,e.target.files?.[0]);e.target.value='';}} style={{position:'absolute',inset:0,opacity:0,width:'100%',cursor:'pointer'}}/></label>
  <button type="button" style={{...button,background:'#7c2b25'}} disabled={busy||media.slides.length<=1} onClick={()=>removeSlide(i)}>Eliminar</button>
  <button type="button" style={{...button,background:'#46534a'}} disabled={busy} onClick={()=>renameSlide(i)}>Editar título</button>
 </div>
 </article>)}
 </div>
 <button type="button" style={button} disabled={busy||media.slides.length>=5} onClick={addSlide}>＋ Agregar presentación (máximo 5)</button>
 <article style={card}><h3>Imagen de la sección promocional</h3>{media.offerPhoto?<img src={media.offerPhoto} alt="Promoción del lobby" style={{width:'100%',maxWidth:520,height:180,objectFit:'cover',borderRadius:10}}/>:<p>No hay una imagen personalizada. Se conserva el diseño promocional actual.</p>}<div style={{display:'flex',gap:8,marginTop:10,flexWrap:'wrap'}}><label style={editLabel}>Editar<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{editOffer(e.target.files?.[0]);e.target.value='';}} style={{position:'absolute',inset:0,opacity:0,width:'100%',cursor:'pointer'}}/></label><button type="button" style={{...button,background:'#7c2b25'}} disabled={busy||!media.offerPhoto} onClick={removeOffer}>Eliminar</button></div></article>
 <p className="module-warning">Formatos admitidos: JPG, PNG y WEBP. Máximo 4 MB por imagen. Las imágenes se guardan en el almacenamiento del restaurante y se comparten en todos los dispositivos.</p>
 <button type="button" className="primary" disabled={busy} onClick={save}>Guardar y publicar imágenes</button></section>;
}
