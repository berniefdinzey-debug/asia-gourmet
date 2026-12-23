import React, { useMemo, useState } from 'react';

export default function DigitalMenu({ menuItems = [], categories = [], language = 'es', setLanguage }) {
  const [activeCarta, setActiveCarta] = useState('Carta Principal');
  const [categoryIndex, setCategoryIndex] = useState(0);
  const categoryList = useMemo(() => categories.filter(c => c.menu === activeCarta), [categories, activeCarta]);
  const safeIndex = Math.min(categoryIndex, Math.max(0, categoryList.length - 1));
  const category = categoryList[safeIndex];
  const items = category ? menuItems.filter(item => item.menu === activeCarta && item.category === category.name && item.available !== false) : [];
  const money = value => value == null ? 'Precio por confirmar' : 'RD$ ' + Number(value).toLocaleString('es-DO');
  const title = language === 'en' ? 'Our menu' : language === 'zh' ? '我们的菜单' : 'Nuestra carta';
  const switchCarta = value => { setActiveCarta(value); setCategoryIndex(0); };
  return <main className="ag-book-page">
    <div className="ag-book-top">
      <a href="/">← Asia Gourmet</a><span>ASIA GOURMET · CARTA DIGITAL</span>
      <div className="ag-languages">
        <button className={language==='es'?'selected':''} onClick={()=>setLanguage('es')}>ES</button>
        <button className={language==='en'?'selected':''} onClick={()=>setLanguage('en')}>EN</button>
        <button className={language==='zh'?'selected':''} onClick={()=>setLanguage('zh')}>中文</button>
      </div>
    </div>
    <header className="ag-book-cover">
      <span className="ag-book-seal">鳥居</span><p>ASIA GOURMET · SANTO DOMINGO</p>
      <h1>{title}</h1><span>中餐 · SUSHI · SABORES DE ASIA</span>
      <small>Precios en RD$. Confirmar disponibilidad y precios vigentes al ordenar.</small>
    </header>
    <div className="ag-menu-book-switch">
      <button className={activeCarta==='Carta Principal'?'active':''} onClick={()=>switchCarta('Carta Principal')}>Carta Principal</button>
      <button className={activeCarta==='Selección Especial'?'active':''} onClick={()=>switchCarta('Selección Especial')}>Selección Especial</button>
    </div>
    <nav className="ag-book-index" aria-label="Categorías de la carta">
      {categoryList.map((cat,index)=><button type="button" key={cat.menu+cat.name} className={safeIndex===index?'active':''} onClick={()=>setCategoryIndex(index)}>{cat.name}</button>)}
    </nav>
    <section className="ag-single-page">
      {category ? <>
        <div className="ag-single-page-head"><span>篇章 {String(safeIndex+1).padStart(2,'0')} · ASIA GOURMET</span><h2>{category.name}</h2><p>{category.desc}</p></div>
        <div className="ag-single-page-items">
          {items.map(item=><article className="ag-page-dish" key={item.id}>
            <img src={item.image || category.image} alt={item.name} loading="lazy" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=category.image || 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=500&q=70';}}/>
            <div className="ag-page-dish-copy"><h3>{item.name}</h3><p>{item.description || 'Preparado al estilo de Asia Gourmet.'}</p></div>
            <strong>{money(item.price)}{item.unit && item.unit!=='plato' ? ' / '+item.unit : ''}</strong>
          </article>)}
        </div>
        {!items.length && <p className="ag-book-empty">Próximamente en nuestra carta.</p>}
        <div className="ag-page-turn"><button disabled={safeIndex===0} onClick={()=>setCategoryIndex(i=>Math.max(0,i-1))}>← Página anterior</button><span>Página {safeIndex+1} de {categoryList.length}</span><button disabled={safeIndex===categoryList.length-1} onClick={()=>setCategoryIndex(i=>Math.min(categoryList.length-1,i+1))}>Página siguiente →</button></div>
      </> : <p className="ag-book-empty">No hay categorías disponibles.</p>}
    </section>
    <footer className="ag-book-footer"><b>谢谢 · Gracias por visitarnos</b><a href="/">Volver al inicio ↑</a><small>Asia Gourmet · Santo Domingo</small></footer>
  </main>;
}
