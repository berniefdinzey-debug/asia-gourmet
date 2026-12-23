import React, { useMemo, useState } from 'react';

export default function DigitalMenu({ menuItems = [], categories = [], language = 'es', setLanguage }) {
  const [activeCarta, setActiveCarta] = useState('Carta Principal');
  const [categoryIndex, setCategoryIndex] = useState(0);
  const isSpecial = activeCarta === 'Selección Especial';
  const categoryZh = {
    'Carnes':'肉类','Fideos y Dim Sum':'面食与点心','Mariscos especiales':'特色海鲜',
    'Cazuelas especiales':'特色砂锅','Arroces y comidas rápidas':'米饭与快餐',
    'Sopas y cremas':'汤与羹','Vegetales y acompañamientos':'蔬菜与配菜',
    'Entradas':'前菜','Olla caliente y banquetes':'火锅与宴席'
  };
  const itemZh = {
    112:'叉烧肉',113:'烤鸭',114:'鸭血炒豆芽',115:'干炒牛河',116:'海鲜炒面',
    117:'陈皮排骨',118:'三鲜炒米粉',119:'牛肉炒小黄瓜',120:'鲜鱿鱼炒蘑菇',
    121:'什锦蘑菇煲',122:'新加坡炒米粉',123:'酸辣土豆丝',124:'葱爆嫩牛肉',125:'馄饨面',126:'中式白切鸡',127:'手撕鸡',
    128:'黑豆酱炒猪大肠',129:'白灼虾',130:'砂锅肥肠',131:'蒜蓉蒸虾',
    132:'黑豆鸡肉砂锅（半份）',133:'香菇蒸鸡（半只）',134:'麻辣鸭血',
    135:'炸春卷',136:'鱼香茄子煲',137:'红烧猪肘',138:'酸菜炖猪肉',139:'椒盐虾',
    140:'炸云吞',141:'黑豆酱五花肉煲',142:'盐焗鸡',143:'酸菜炒猪肚',
    144:'椒盐鳗鱼片',145:'海鲜豆腐煲',146:'回锅肉',147:'青椒炒猪肚',
    148:'糖醋鱼片',149:'鸡肉砂锅饭',150:'煎饺',151:'清蒸鱼',
    152:'中式香肠砂锅饭',153:'扬州炒饭',154:'五花肉炖豆腐',
    155:'麻婆豆腐',156:'水煮鱼片',157:'砂锅粉丝',158:'云吞汤',
    159:'腰果玉米鸡丁',160:'虾仁酿豆腐',161:'铁板小鱿鱼',
    162:'纸包排骨',163:'椒盐猪手',164:'姜葱炒龙虾',165:'苦瓜排骨煲',
    166:'姜葱帝王蟹',167:'椒盐排骨',168:'苦瓜炒蛋',169:'咸鱼砂锅饭',
    170:'金沙大虾',171:'三鲜羹',172:'糖醋肉',173:'清蒸排骨',
    174:'芹菜炒螺片',175:'酸辣汤',176:'牛肉炒饭',177:'蒜蓉时令蔬菜',
    178:'白灼螺片',179:'豆腐炒饭',180:'豆腐香菜鱼头汤',
    181:'可乐陈皮排骨',182:'紫菜肉片汤',183:'鸡肉炒饭',
    184:'番茄炒蛋',185:'水煮牛肉',186:'蚝油生菜',
    187:'椒盐鲜鱿鱼',188:'排骨炒饭',189:'鲜鱿鱼炒丝瓜',
    190:'鲜蘑菇猪肉炒饭',191:'苦瓜炒牛肉',192:'咖喱小龙虾',
    193:'鸡肉叉烧炒饭',194:'牛肉炒蔬菜梗',195:'腐乳辣椒炒蔬菜',
    196:'铁板黑椒牛柳',197:'香辣小龙虾',198:'黑椒铁板猪颈肉',
    199:'香脆炸鲜蘑菇',200:'糖醋鸡蛋'
  };
  const categoryList = useMemo(() => categories.filter(c => c.menu === activeCarta), [categories, activeCarta]);
  const safeIndex = Math.min(categoryIndex, Math.max(0, categoryList.length - 1));
  const category = categoryList[safeIndex];
  const items = category ? menuItems.filter(item => item.menu === activeCarta && item.category === category.name && item.available !== false) : [];
  const money = value => value == null ? (isSpecial ? '价格待确认' : 'Precio por confirmar') : 'RD$ ' + Number(value).toLocaleString('es-DO');
  const effectiveLanguage = isSpecial ? 'zh' : language;
  const title = effectiveLanguage === 'en' ? 'Our menu' : effectiveLanguage === 'zh' ? '我们的菜单' : 'Nuestra carta';
  const switchCarta = value => { setActiveCarta(value); setCategoryIndex(0); };
  return <main className="ag-book-page">
    <div className="ag-book-top">
      <a href="/">{isSpecial ? "← 亚洲美食" : "← Asia Gourmet"}</a><span>{isSpecial ? '亚洲美食 · 中文菜单' : 'ASIA GOURMET · CARTA DIGITAL'}</span>
      {!isSpecial && <div className="ag-languages">
        <button className={language==='es'?'selected':''} onClick={()=>setLanguage('es')}>ES</button>
        <button className={language==='en'?'selected':''} onClick={()=>setLanguage('en')}>EN</button>
        <button className={language==='zh'?'selected':''} onClick={()=>setLanguage('zh')}>中文</button>
      </div>}
      {isSpecial && <div className="ag-languages"><span>中文</span></div>}
    </div>
    <header className="ag-book-cover">
      <span className="ag-book-seal">鳥居</span><p>ASIA GOURMET · SANTO DOMINGO</p>
      <h1>{title}</h1><span>{isSpecial ? '精选中华料理 · 传统风味' : '中餐 · SUSHI · SABORES DE ASIA'}</span>
      <small>{isSpecial ? '价格以多米尼加比索（RD$）计。下单前请确认供应情况。' : 'Precios en RD$. Confirmar disponibilidad y precios vigentes al ordenar.'}</small>
      <small className="ag-menu-tax-notice">{isSpecial ? '菜单价格不含ITBIS税，结账时另行计算。' : 'Precios no incluyen ITBIS. Se calcula y agrega al completar la orden en caja.'}</small>
    </header>
    <div className="ag-menu-book-switch">
      <button className={activeCarta==='Carta Principal'?'active':''} onClick={()=>switchCarta('Carta Principal')}>Carta Principal</button>
      <button className={activeCarta==='Selección Especial'?'active':''} onClick={()=>switchCarta('Selección Especial')}>Selección Especial</button>
    </div>
    <nav className="ag-book-index" aria-label="Categorías de la carta">
      {categoryList.map((cat,index)=><button type="button" key={cat.menu+cat.name} className={safeIndex===index?'active':''} onClick={()=>setCategoryIndex(index)}>{isSpecial ? (categoryZh[cat.name] || cat.name) : cat.name}</button>)}
    </nav>
    <section className="ag-single-page">
      {category ? <>
        <div className="ag-single-page-head"><span>篇章 {String(safeIndex+1).padStart(2,'0')} · ASIA GOURMET</span><h2>{isSpecial ? (categoryZh[category.name] || category.name) : category.name}</h2><p>{isSpecial ? '亚洲美食精选传统佳肴' : category.desc}</p></div>
        <div className="ag-single-page-items">
          {items.map(item=><article className="ag-page-dish" key={item.id}>
            {item.image && <img src={item.image} alt={item.name} loading="lazy" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.style.display="none";}}/>}
            <div className="ag-page-dish-copy"><h3>{isSpecial ? (itemZh[item.id] || item.name) : item.name}</h3><p>{isSpecial ? '' : (item.description || 'Preparado al estilo de Asia Gourmet.')}</p></div>
            <strong>{money(item.price)}{item.unit && item.unit!=='plato' ? (isSpecial ? ' / ' + ({libra:'磅', 'media unidad':'半只', porción:'份', verificar:'待确认'}[item.unit] || item.unit) : ' / '+item.unit) : ''}</strong>
          </article>)}
        </div>
        {!items.length && <p className="ag-book-empty">{isSpecial ? '敬请期待。' : 'Próximamente en nuestra carta.'}</p>}
        <div className="ag-page-turn"><button disabled={safeIndex===0} onClick={()=>setCategoryIndex(i=>Math.max(0,i-1))}>{isSpecial ? '← 上一页' : '← Página anterior'}</button><span>{isSpecial ? '第' + (safeIndex+1) + '页，共' + categoryList.length + '页' : 'Página ' + (safeIndex+1) + ' de ' + categoryList.length}</span><button disabled={safeIndex===categoryList.length-1} onClick={()=>setCategoryIndex(i=>Math.min(categoryList.length-1,i+1))}>{isSpecial ? '下一页 →' : 'Página siguiente →'}</button></div>
      </> : <p className="ag-book-empty">No hay categorías disponibles.</p>}
    </section>
    <footer className="ag-book-footer"><b>{isSpecial ? '谢谢光临' : '谢谢 · Gracias por visitarnos'}</b><a href="/">{isSpecial ? '返回首页 ↑' : 'Volver al inicio ↑'}</a><small>Asia Gourmet · Santo Domingo</small></footer>
  </main>;
}
