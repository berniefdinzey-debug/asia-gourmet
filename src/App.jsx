import React, { useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_MENU_ITEMS, MENU_CATEGORIES } from './menuData.js';
import StaffAccess from './StaffAccess.jsx';
import StaffPinAdmin from './StaffPinAdmin.jsx';
import { callRestaurantOperation, callPublicRestaurantOperation } from './staffAuth.js';
import DigitalMenu from './DigitalMenu.jsx';
import InventoryModule from './InventoryModule.jsx';
import HumanResourcesModule from './HumanResourcesModule.jsx';
import BusinessPlusModule from './BusinessPlusModule.jsx';
import PublicReservation from './PublicReservation.jsx';
import LobbyMediaModule from './LobbyMediaModule.jsx';


const uiTranslations={
 'Resumen':['Overview','总览'],'Punto de venta':['Point of Sale','销售点'],'Usuarios y permisos':['Users & Permissions','用户与权限'],'Mesas':['Tables','餐桌'],'Cuentas bancarias':['Bank Accounts','银行账户'],'Pedidos':['Orders','订单'],'Menú QR':['QR Menu','二维码菜单'],'Carta y precios':['Menu & Prices','菜单与价格'],'Caja':['Cashier','收银台'],'Inventario':['Inventory','库存'],'Recursos Humanos':['Human Resources','人力资源'],'Reportes':['Reports','报告'],'Personal':['Staff','员工'],'Turnos':['Shifts','班次'],'Asistencia':['Attendance','考勤'],'Reservaciones':['Reservations','预订'],'Lista de espera':['Waitlist','候位名单'],'Mis mesas':['My Tables','我的餐桌'],'Nueva orden':['New Order','新订单'],'Mis cuentas':['My Checks','我的账单'],'Comandas':['Kitchen Orders','厨房订单'],'Preparación':['Preparation','制作中'],'Pantalla de cocina':['Kitchen display','厨房显示屏'],
'Cuentas pendientes':['Pending Checks','待付款账单'],'Cobros':['Payments','收款'],'Cierre de caja':['Cash Closing','收银结账'],'Existencias':['Stock','库存数量'],'Entradas y salidas':['Stock Movements','库存出入'],'Alertas de stock':['Stock Alerts','库存提醒'],'Ingresos':['Income','收入'],'Gastos':['Expenses','支出'],'Reportes fiscales':['Tax Reports','税务报告'],'Órdenes de entrega':['Delivery Orders','配送订单'],'Repartidores':['Delivery Staff','配送员'],'Operaciones':['Operations','运营'],'GESTIÓN RESTAURANTE':['RESTAURANT MANAGEMENT','餐厅管理'],'PERFIL DE ACCESO':['ACCESS PROFILE','账户资料'],'MENÚ DE TRABAJO':['WORK MENU','工作菜单'],'Centro de operaciones':['Operations Center','运营中心'],'Vista rápida de las operaciones del restaurante.':['Quick restaurant operations overview.','餐厅运营概览。'],'Mesas disponibles':['Available tables','空闲餐桌'],'Mesas ocupadas':['Occupied tables','已占用餐桌'],'Pendientes de limpieza':['Awaiting cleaning','待清洁'],'En limpieza':['Being cleaned','清洁中'],'Pantalla de cocina':['Kitchen Display','厨房显示屏'],'Estación de preparación':['Preparation Station','备餐工作站'],'Órdenes recibidas':['Orders received','已接订单'],'En preparación':['In preparation','制作中'],'Listas para entregar':['Ready to serve','待上菜'],'Iniciar preparación':['Start preparation','开始制作'],'Marcar listo':['Mark ready','标记完成'],'LISTA PARA ENTREGAR':['READY TO SERVE','可以上菜'],'Centro de cobros':['Payment Center','收款中心'],'Cuentas por cobrar':['Accounts receivable','待收款'],'Pagos registrados':['Payments recorded','已收款'],'Total pendiente calculable':['Calculated balance due','待收金额'],'Cuentas pendientes':['Pending accounts','待付款账户'],'Registrar cobro':['Record payment','登记收款'],'Registrar pago':['Record payment','登记付款'],'Método de pago':['Payment method','付款方式'],'Efectivo':['Cash','现金'],'Tarjeta':['Card','银行卡'],'Transferencia':['Bank transfer','银行转账'],'Depósito':['Deposit','存款'],'Productos del menú':['Menu items','菜单商品'],'Tomar pedido':['Take an order','点餐'],'Orden actual':['Current order','当前订单'],'Nota para cocina':['Kitchen note','厨房备注'],'Total de la cuenta':['Check total','账单总额'],'Enviar a cocina y Caja':['Send to kitchen & cashier','发送至厨房和收银台'],'Mesa':['Table','餐桌'],'Nombre del cliente':['Customer name','顾客姓名'],'Agregar':['Add','添加'],'Ver nuestro menú':['View menu','查看菜单'],'MENÚ DIGITAL':['DIGITAL MENU','电子菜单'],'Precios en RD$ · Verifica la carta vigente antes de cobrar.':['Prices in DOP · Verify the current menu before charging.','价格以当前菜单为准。'],'Sabores para disfrutar':['Flavors to enjoy','美味佳肴'],'Explora nuestras categorías y consulta el menú digital desde tu teléfono.':['Explore our categories and view the digital menu on your phone.','浏览分类，并通过手机查看电子菜单。'],'Comida típica china':['Chinese Cuisine','中式料理'],'Platos fuertes':['Main Courses','主菜'],'Sopas':['Soups','汤类'],'Entradas':['Starters','前菜'],'Bebidas':['Drinks','饮品'],'Cervezas':['Beers','啤酒'],'Postres':['Desserts','甜点'],'Ofertas':['Special Offers','优惠套餐'],
 'Caldo miso, fideos, vegetales frescos, huevo y cebollín.':['Miso broth, noodles, fresh vegetables, egg and scallions.','味噌汤底、面条、新鲜蔬菜、鸡蛋和葱。'],
 'Roll de sushi crujiente, relleno especial y salsa de la casa.':['Crispy sushi roll with a special filling and house sauce.','香脆寿司卷，搭配特制馅料和招牌酱汁。'],
 'Pollo glaseado en salsa teriyaki, servido con ajonjolí.':['Chicken glazed with teriyaki sauce and sesame.','照烧酱汁鸡肉，撒上芝麻。'],
 'Arroz jazmín aromático, ideal para acompañar tus platos.':['Fragrant jasmine rice, perfect as a side.','香气浓郁的茉莉香米，适合作为配菜。'],
 'Arroz salteado al wok con pollo, huevo y vegetales.':['Wok-fried rice with chicken, egg and vegetables.','鸡肉、鸡蛋和蔬菜炒饭。'],
 'Rollitos dorados y crujientes, acompañados de salsa agridulce.':['Golden crispy rolls served with sweet and sour sauce.','金黄酥脆春卷，配酸甜酱。'],
 'Empanadillas japonesas doradas, con relleno jugoso.':['Golden Japanese dumplings with a juicy filling.','金黄日式饺子，馅料鲜嫩多汁。'],
 'Vainas de soya al vapor con un toque de sal.':['Steamed soybeans with a touch of salt.','清蒸毛豆，略加盐调味。'],
 'Selección variada de piezas de sushi para disfrutar y compartir.':['A varied selection of sushi to enjoy and share.','精选多种寿司，适合分享。'],
 'Limón fresco, hielo y un balance refrescante.':['Fresh lemon, ice and a refreshing balance.','新鲜柠檬与冰块，清爽可口。'],
 'Infusión de jazmín servida fría, suave y aromática.':['Smooth, aromatic jasmine tea served cold.','清香柔和的冰茉莉花茶。'],
 'Jugo de chinola preparado para acompañar tu comida.':['Fresh passion fruit juice to accompany your meal.','鲜榨百香果汁，搭配美食享用。'],
 'Postre japonés suave con relleno dulce.':['Soft Japanese dessert with a sweet filling.','柔软的日式甜点，内含香甜馅料。'],
 'Porción cremosa con delicado sabor a té verde.':['Creamy slice with a delicate green tea flavor.','口感绵密，带有淡淡绿茶香。'],
 'Combinación de sushi, entradas y acompañamiento para compartir.':['A combination of sushi, starters and sides to share.','寿司、前菜和配菜组合，适合分享。'],
 'Un plato de arroz salteado y una bebida refrescante.':['A fried rice dish and a refreshing drink.','一份炒饭搭配清爽饮品。'],
 'Cerveza lager dominicana, servida bien fría.':['Dominican lager beer, served ice cold.','冰镇多米尼加拉格啤酒。'],
 'Cerveza ligera dominicana, ideal para acompañar.':['Light Dominican beer, perfect with a meal.','清爽型多米尼加啤酒，适合佐餐。'],
 'Cerveza estilo lager, servida fría.':['Lager-style beer, served cold.','冰镇拉格啤酒。'],
 'Cerveza lager premium, servida fría.':['Premium lager beer, served cold.','冰镇优质拉格啤酒。'],
 'Caldo ligero con wantanes rellenos, vegetales y cebollín.':['Light broth with filled wontons, vegetables and scallions.','清汤配馄饨、蔬菜和葱花。'],
 'Sopa tradicional china con vegetales, tofu y toque agripicante.':['Traditional Chinese soup with vegetables, tofu and a hot and sour touch.','传统中式汤品，加入蔬菜、豆腐，酸辣风味。'],
 'Fideos en caldo caliente con pollo y vegetales.':['Noodles in hot broth with chicken and vegetables.','热汤面，配鸡肉和蔬菜。'],
 'Crema suave de maíz con pollo y un toque de cebollín.':['Creamy corn soup with chicken and scallions.','香浓玉米鸡茸汤，点缀葱花。'],
 'Fideos salteados al wok con pollo y vegetales frescos.':['Wok-fried noodles with chicken and fresh vegetables.','鸡肉与新鲜蔬菜炒面。'],
 'Tiras de res salteadas con brócoli en salsa de la casa.':['Beef strips stir-fried with broccoli in house sauce.','牛肉片与西兰花快炒，搭配招牌酱汁。'],
 'Pollo crujiente con salsa agridulce y vegetales.':['Crispy chicken with sweet and sour sauce and vegetables.','香脆鸡肉配糖醋酱和蔬菜。'],
 'Cerdo asado en marinada oriental, servido en porción individual.':['Roast pork in an oriental marinade, served individually.','中式风味腌制烤猪肉，单人份。'],
 'Arroz frito al wok con pollo, cerdo, camarones, huevo y vegetales.':['Wok-fried rice with chicken, pork, shrimp, egg and vegetables.','鸡肉、猪肉、虾、鸡蛋和蔬菜什锦炒饭。'],
 'Camarones al wok con vegetales y salsa oriental.':['Wok-fried shrimp with vegetables and oriental sauce.','虾仁与蔬菜快炒，搭配东方风味酱汁。'],
 'Agua embotellada, servida fría.':['Bottled water, served cold.','冰镇瓶装水。'],
 'Refresco individual bien frío.':['Individual soft drink, served cold.','冰镇单瓶汽水。'],
 'Té caliente de tradición china, servido en taza.':['Traditional Chinese hot tea, served in a cup.','杯装中国传统热茶。'],
 'Jugo de naranja recién preparado.':['Freshly prepared orange juice.','鲜榨橙汁。'],
 'Consulta las cuentas pendientes, selecciona el método de pago y registra el cobro.':['Review pending checks, choose a payment method and record the payment.','查看待付款账单，选择付款方式并登记收款。'],
 'Selecciona el método que se utilizará al cobrar una cuenta.':['Choose the payment method to use when settling a check.','选择结账时使用的付款方式。'],
 'Ramen miso':['Miso ramen','味噌拉面'],'Roll tempura':['Tempura roll','天妇罗寿司卷'],'Pollo teriyaki':['Teriyaki chicken','照烧鸡'],'Arroz jazmín':['Jasmine rice','茉莉香米'],'Chofán de pollo':['Chicken fried rice','鸡肉炒饭'],'Rollos primavera':['Spring rolls','春卷'],'Gyozas de pollo':['Chicken gyoza','鸡肉煎饺'],'Edamame al vapor':['Steamed edamame','蒸毛豆'],'Sushi mixto':['Mixed sushi','综合寿司'],'Limonada natural':['Fresh lemonade','鲜柠檬水'],'Té frío de jazmín':['Iced jasmine tea','冰茉莉花茶'],'Jugo natural de chinola':['Fresh passion fruit juice','鲜百香果汁'],'Mochi de temporada':['Seasonal mochi','当季麻薯'],'Cheesecake de té verde':['Green tea cheesecake','绿茶芝士蛋糕'],'Combo Asia para compartir':['Asia sharing combo','亚洲分享套餐'],'Combo wok + bebida':['Wok combo + drink','炒锅套餐配饮料'],'Presidente':['Presidente beer','Presidente啤酒'],'Presidente Light':['Presidente Light beer','Presidente Light啤酒'],'Corona':['Corona beer','科罗娜啤酒'],'Heineken':['Heineken beer','喜力啤酒'],'Sopa wantán':['Wonton soup','馄饨汤'],'Sopa agripicante':['Hot and sour soup','酸辣汤'],'Sopa de fideos con pollo':['Chicken noodle soup','鸡肉面汤'],'Sopa de maíz con pollo':['Chicken and corn soup','鸡茸玉米汤'],'Chow mein de pollo':['Chicken chow mein','鸡肉炒面'],'Res con brócoli':['Beef with broccoli','西兰花牛肉'],'Pollo agridulce':['Sweet and sour chicken','糖醋鸡'],'Cerdo asado estilo chino':['Chinese-style roast pork','中式叉烧'],'Chofán especial mixto':['Mixed fried rice','什锦炒饭'],'Camarones salteados estilo chino':['Chinese-style stir-fried shrimp','中式炒虾'],'Agua natural':['Bottled water','瓶装水'],'Refresco':['Soft drink','汽水'],'Té chino caliente':['Hot Chinese tea','中国热茶'],'Jugo de naranja natural':['Fresh orange juice','鲜橙汁']
};
function tr(value,language){if(!value||language==='es')return value;const entry=uiTranslations[value];return entry?entry[language==='zh'?1:0]:value;}
const zhFallback={"Administrador":"管理员","Gerencia":"管理层","Recursos Humanos":"人力资源","Camarero":"服务员","Cocina":"厨房","Caja":"收银员","Almacén":"仓库","Contabilidad":"会计","Delivery":"配送员","Control total de operaciones":"完整运营管理权限","Operación general y reportes":"日常运营与报表","Personal, turnos y asistencia":"员工、班次与考勤","Recepción y asignación de mesas":"接待与餐桌分配","Mesas y órdenes asignadas":"餐桌与分配的订单","Cola y estado de preparación":"订单队列与制作状态","Cuentas, cobros y cierres de caja":"账单、收款与收银结账","Existencias y movimientos":"库存与出入库记录","Ingresos, gastos y reportes":"收入、支出与报表","Mesas pendientes y liberación":"待清洁餐桌与清理","Órdenes para entrega":"外送订单","Versión operativa":"运营版本","Accesos del personal":"员工访问权限","Operaciones":"运营","ASIA GOURMET":"亚洲美食","Paneles de operación del restaurante.":"餐厅运营面板。","Agrega al menos un producto antes de enviar la orden.":"请至少添加一件商品后再发送订单。","Sin modificaciones":"无特殊要求","Orden ":"订单 "," enviada a cocina y cuenta creada en Caja por ":" 已发送至厨房，收银台已创建账单，金额：","Esta cuenta no tiene un total calculado. Verifica el pedido antes de cobrar.":"此账单尚未计算总额。收款前请核实订单。","Pago registrado: ":"已登记付款：","Registro agregado a ":"已添加记录至",".":"。","Orden marcada lista. Se creó la cuenta pendiente; el monto queda por calcular hasta cargar los precios oficiales.":"订单已标记为完成。已创建待付款账单；正式价格录入前，金额仍待计算。","Estado de cocina actualizado: ":"厨房状态已更新：","Listo":"已完成","Pendiente":"待处理","En preparación":"制作中","Ocupada":"使用中","Disponible":"空闲","Pendiente de limpieza":"待清洁","En limpieza":"清洁中","Pagada":"已付款","Abierta":"未结账","Pendiente de pago":"待付款","Presente":"出席","Activo":"启用","Confirmado":"已确认","Programado":"已安排","En curso":"进行中","Recibido":"已接收","Enviada a cocina":"已发送至厨房","Listo para entregar":"可上菜","En ruta":"配送中","Recepción y mesas":"接待与餐桌","Comandas de cocina":"厨房订单","Caja y cobros":"收银与收款","Personal y turnos":"员工与班次","Inventario":"库存管理","Menú digital QR":"电子二维码菜单","Panel de operaciones":"运营面板","Mapa de mesas · salón principal":"餐桌地图 · 主餐厅","Distribución visual del salón con zonas, pasillos, mesas y capacidad. Selecciona una mesa para consultar su estado.":"餐厅区域、通道、餐桌及座位容量的布局图。选择餐桌以查看其状态。","Personas que llegaron":"到店人数","Mesa recomendada:":"推荐餐桌：","No hay mesa disponible con esa capacidad":"没有符合该人数的空闲餐桌","puestos":"个座位","ENTRADA PRINCIPAL":"主入口","COCINA · SOLO PERSONAL":"厨房 · 仅限员工","VENTANA / TERRAZA":"窗边 / 露台","BARRA ASIA":"亚洲吧台","Servicio de bebidas":"饮品服务","4 asientos de barra":"吧台座位：4个","PASILLO CENTRAL":"中央通道","SALÓN PRINCIPAL · 17 MESAS":"主餐厅 · 17张餐桌","BAÑOS":"洗手间","personas":"人","Libre de clientes":"暂无顾客","Confirmar limpia":"确认已清洁","Finalizar limpieza":"完成清洁","Ver asignación":"查看分配情况","PAGOS POR TRANSFERENCIA":"银行转账付款","Cuentas para realizar pagos":"付款账户","Información bancaria para transferencias. Solo el administrador puede agregar o eliminar cuentas.":"银行转账信息。只有管理员可以添加或删除账户。","cuentas activas":"个有效账户","Banco":"银行","Nombre del banco":"银行名称","Titular":"账户持有人","Nombre del titular":"持有人姓名","Número de cuenta":"账号","Tipo":"账户类型","Ahorro":"储蓄","Corriente":"支票","Moneda":"货币","Pesos dominicanos (DOP)":"多米尼加比索（DOP）","Dólares (USD)":"美元（USD）","＋ Agregar cuenta":"＋ 添加账户","Eliminar":"删除","TRANSFERENCIA":"银行转账","A nombre de":"账户名：","Cuentas bancarias registradas para recibir transferencias. Verifica los datos antes de compartirlos con clientes.":"用于接收转账的银行账户。分享给客户前请核实资料。","TERMINAL DE CAJA · ASIA GOURMET":"收银终端 · ASIA GOURMET","CAJA":"收银台","ABIERTA":"营业中","abiertas":"个未结账","No hay cuentas pendientes de cobro.":"目前没有待收款账单。","Cuenta":"账单","Cliente por identificar":"待确认客户","Sin referencia":"无参考编号","PENDIENTE":"待付款","EFECTIVO":"现金","TARJETA":"银行卡","El cobro se reflejará en el historial de Cobros de esta sesión.":"收款记录将显示在本次会话的收款历史中。","Consulta y registra los cobros desde el panel de Caja.":"请在收银面板中查看并登记收款。","ADMINISTRACIÓN DEL MENÚ":"菜单管理","Editar carta y precios":"编辑菜单与价格","Agrega productos y modifica nombres, descripciones, precios e imágenes. Acceso para administrador y gerente autorizado.":"添加商品并修改名称、说明和价格。仅管理员可以执行此操作。","Nombre del producto":"商品名称","Categoría":"类别","Descripción":"说明","Precio (RD$)":"价格（RD$）","URL de imagen (opcional)":"图片网址（选填）","＋ Agregar artículo al menú":"＋ 添加菜单商品","Nombre":"名称","Los cambios del menú se guardan en este navegador. Para compartirlos automáticamente entre dispositivos será necesaria una conexión a base de datos.":"更改仅在本次会话中暂时保存。数据库尚未连接，因此无法永久保存。","ACCESO DIRECTO AL MENÚ":"菜单快捷入口","Escanea para ver nuestro menú":"扫码查看菜单","Consulta el menú digital. El camarero toma tu orden en la mesa.":"查看电子菜单。服务员将在餐桌旁为您点餐。","Abrir código QR":"打开二维码","Usuarios del sistema":"系统用户","Cuentas y perfiles de acceso del personal.":"员工账户和访问资料。","VENTA · COMANDAS · CAJA":"销售 · 厨房订单 · 收银","Tomar pedido":"点餐","Selecciona la mesa, agrega productos y envía la orden directamente a cocina y a cuentas pendientes.":"选择餐桌、添加商品，并将订单直接发送至厨房和待付款账单。","artículos":"件商品","Nombre del cliente":"客户姓名","Opcional":"选填","Productos del menú":"菜单商品","Orden actual":"当前订单","Todavía no has agregado productos.":"您尚未添加商品。","Nota para cocina":"厨房备注","Ej. sin cebolla, salsa aparte…":"例如：不要洋葱，酱汁另放……","Total de la cuenta":"账单总额","Enviar a cocina y Caja":"发送至厨房和收银台","La orden se envía a cocina y la cuenta se registra en Caja. Verifica la sincronización y el registro antes de operar.":"订单发送至厨房，账单登记在收银台。运营前请确认同步和记录状态。","MONITOR DE PRODUCCIÓN · ASIA GOURMET":"厨房生产监控 · ASIA GOURMET","COCINA ACTIVA":"厨房运行中","ORDEN":"订单","Preparación interna":"内部制作","Observaciones:":"备注：","Hora de entrada:":"接单时间：","No registrada":"未登记","Responsable:":"负责人：","Al completar una comanda, verifica que la cuenta pendiente tenga el total correcto antes de cobrar.":"完成订单后，请在收款前核实待付款账单总额。","MÓDULO OPERATIVO":"运营模块","Herramientas iniciales para registrar, consultar y organizar información del módulo.":"用于录入、查询和整理本模块信息的基础工具。","registros":"条记录","Escribe ":"请输入","+ Agregar registro":"＋ 添加记录","Registros de ":"记录：","Buscar registros":"搜索记录","Buscar en este panel…":"在此面板中搜索……","No hay registros todavía":"目前还没有记录","Utiliza el formulario para agregar el primer registro de este panel.":"请使用表单添加本面板的第一条记录。","Los registros de este módulo deben verificarse y mantenerse actualizados por el personal autorizado.":"此模块的记录应由授权员工核实并保持更新。","Panel de operaciones":"运营面板","Plataforma de gestión":"管理平台","Sistema de gestión":"管理系统","SUSHI · COCINA ASIÁTICA · EXPERIENCIAS ÚNICAS":"寿司 · 亚洲料理 · 独特体验","SABOR · CALIDAD · HOSPITALIDAD":"风味 · 品质 · 热情好客","ASIA GOURMET BY WU · SANTO DOMINGO":"ASIA GOURMET · 圣多明各","Una experiencia de sabor":"美味体验","Imagen anterior":"上一张图片","Imagen siguiente":"下一张图片","Mostrar imagen ":"显示图片 ","Ofrecer una experiencia gastronómica asiática de calidad, con un servicio amable, atento y dedicado.":"提供优质的亚洲美食体验，以及友善、周到、专注的服务。","Ser un referente gastronómico en Santo Domingo, reconocido por el sabor, la calidad y la hospitalidad.":"成为圣多明各知名的美食目的地，以风味、品质和热情好客著称。","Calidad, higiene, responsabilidad, respeto, honestidad y trabajo en equipo.":"品质、卫生、责任、尊重、诚信与团队合作。","Cómo llegar en Google Maps ↗":"在 Google 地图中导航 ↗","Ver ficha pública del restaurante ↗":"查看餐厅公开资料 ↗","C/ Benito González #70, casi esq. Duarte, Barrio Chino, Santo Domingo, República Dominicana.":"多米尼加共和国圣多明各唐人街 Benito González 街 70 号，靠近 Duarte 街。","Teléfono: 809-682-2861":"电话：809-682-2861"};
function TranslateTree({language,children}){
 if(language!=='zh') return children;
 const translate=value=>{if(typeof value!=='string')return value;const trimmed=value.trim();if(!trimmed)return value;const translated=zhFallback[trimmed]||uiTranslations[trimmed]?.[1];return translated?value.replace(trimmed,translated):value;};
 const walk=node=>{if(typeof node==='string')return translate(node);if(Array.isArray(node))return node.map(walk);if(!React.isValidElement(node))return node;const props={...node.props};for(const key of ['placeholder','aria-label','title'])if(typeof props[key]==='string')props[key]=translate(props[key]);if(props.children!==undefined)props.children=walk(props.children);return React.cloneElement(node,props);};
 return <>{walk(children)}</>;
}


const fallbackFoodImage='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#102b1d"/><stop offset="1" stop-color="#311b16"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="400" cy="310" r="165" fill="#e7c36d" opacity=".18"/><path d="M245 320 Q400 465 555 320" fill="none" stroke="#e7c36d" stroke-width="18" stroke-linecap="round"/><path d="M280 305 Q400 390 520 305" fill="none" stroke="#fff0d2" stroke-width="12" stroke-linecap="round"/><path d="M320 155 L480 260 M355 135 L515 240" stroke="#e7c36d" stroke-width="9" stroke-linecap="round"/><text x="400" y="525" fill="#fff0d2" font-family="Georgia,serif" font-size="32" text-anchor="middle" letter-spacing="5">ASIA GOURMET</text></svg>');
function handleImageError(event){event.currentTarget.onerror=null;event.currentTarget.src=fallbackFoodImage;event.currentTarget.classList.add('image-fallback');}

const users = [
  ['admin01','Administrador','Control total de operaciones'],
  ['gerente01','Gerencia','Operación general y reportes'],
  ['rrhh01','Recursos Humanos','Personal, turnos y asistencia'],
  ['camarero01','Camarero','Mesas y órdenes asignadas'],
  ['cocina01','Cocina','Cola y estado de preparación'],
  ['caja01','Caja','Cuentas, cobros y cierres de caja'],
  ['almacen01','Almacén','Existencias y movimientos'],
  ['contabilidad01','Contabilidad','Ingresos, gastos y reportes'],
  
  ['delivery01','Delivery','Órdenes para entrega']
];
const TABLE_LAYOUT = [{"id":1,"seats":12,"shape":"ROUND"},{"id":2,"seats":12,"shape":"ROUND"},{"id":3,"seats":9,"shape":"ROUND"},{"id":4,"seats":9,"shape":"ROUND"},{"id":5,"seats":2,"shape":"SQUARE"},{"id":6,"seats":2,"shape":"SQUARE"},{"id":7,"seats":2,"shape":"SQUARE"},{"id":8,"seats":4,"shape":"SQUARE"},{"id":9,"seats":3,"shape":"SQUARE"},{"id":10,"seats":4,"shape":"SQUARE"},{"id":11,"seats":4,"shape":"SQUARE"},{"id":12,"seats":5,"shape":"SQUARE"},{"id":13,"seats":4,"shape":"SQUARE"},{"id":14,"seats":4,"shape":"SQUARE"},{"id":15,"seats":3,"shape":"SQUARE"},{"id":16,"seats":2,"shape":"SQUARE"},{"id":17,"seats":2,"shape":"SQUARE"}];
const initialTables = TABLE_LAYOUT.map(t=>({...t,status:'Disponible',guests:0,server:''}));
const DEFAULT_TABLE_POSITIONS = {1:{x:10,y:18},2:{x:25,y:18},3:{x:10,y:39},4:{x:25,y:39},5:{x:57,y:72},6:{x:65,y:72},7:{x:73,y:72},8:{x:39,y:39},9:{x:39,y:59},10:{x:25,y:59},11:{x:25,y:79},12:{x:10,y:79},13:{x:10,y:59},14:{x:25,y:92},15:{x:10,y:92},16:{x:39,y:79},17:{x:57,y:42}};

const navByRole = {
 'Administrador':['Resumen','Imágenes del lobby','Punto de venta','Usuarios y permisos','Mesas','Cuentas bancarias','Órdenes','Control de órdenes','Menú QR','Carta y precios','Caja','Ventas y contabilidad','Desempeño de camareros','Cierre de caja','Inventario','Recursos Humanos','Turnos','Asistencia','Nómina','Vacaciones y permisos','Prestaciones y TSS','Reportes','Reservaciones y eventos','Facturación electrónica','Seguridad y auditoría','Ingresos y gastos','Órdenes de entrega','Conciliación bancaria','Devoluciones'],
 'Gerencia':['Resumen','Imágenes del lobby','Punto de venta','Mesas','Cuentas bancarias','Órdenes','Control de órdenes','Menú QR','Carta y precios','Caja','Ventas y contabilidad','Desempeño de camareros','Cierre de caja','Inventario','Recursos Humanos','Personal','Turnos','Asistencia','Vacaciones y permisos','Prestaciones y TSS','Reportes','Reservaciones y eventos','Facturación electrónica','Seguridad y auditoría','Ingresos y gastos','Órdenes de entrega','Conciliación bancaria','Devoluciones'],
 'Recursos Humanos':['Recursos Humanos','Personal','Turnos','Asistencia','Vacaciones y permisos','Prestaciones y TSS'],
 'Camarero':['Mis mesas','Punto de venta','Órdenes'],
 'Cocina':['Pantalla de cocina'],

 'Caja':['Caja','Ventas y contabilidad','Cierre de caja','Cuentas bancarias','Conciliación bancaria','Devoluciones'],
 'Almacén':['Existencias','Entradas y salidas','Alertas de stock'],
 'Contabilidad':['Ventas y contabilidad','Cierre de caja','Reportes','Ingresos','Gastos','Reportes fiscales','Facturación electrónica','Ingresos y gastos','Conciliación bancaria','Devoluciones'],
 'Delivery':['Órdenes de entrega','Repartidores']
};
function getDominicanDate(){const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Santo_Domingo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;}
function getDominicanDateOffset(days=0){const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Santo_Domingo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return new Date(Date.UTC(Number(p.year),Number(p.month)-1,Number(p.day)+days)).toISOString().slice(0,10);}
function Dashboard({menuItems,updateMenuItem,addMenuItem,categories,language,setLanguage,activeCarta,setActiveCarta,setMenuItems,authUser,onLogout}){
 const role=authUser.role;
 const [user,setUser]=useState(authUser.username);
 const [page,setPage]=useState(navByRole[authUser.role]?.[0]||'Resumen');
 const [tables,setTables]=useState(initialTables.map(t=>({...t,status:'Disponible',guests:0,server:''})));
 const [mapEditMode,setMapEditMode]=useState(false);
 const [tablePositions,setTablePositions]=useState(()=>{try{return {...DEFAULT_TABLE_POSITIONS,...JSON.parse(localStorage.getItem('asia-gourmet-table-positions')||'{}')}}catch{return DEFAULT_TABLE_POSITIONS}});
 const [draggingTable,setDraggingTable]=useState(null);
 const [floorObjectPositions,setFloorObjectPositions]=useState(()=>{try{return JSON.parse(localStorage.getItem('asia-gourmet-floor-object-positions')||'{}')}catch{return {}}});
 const [mapItemScales,setMapItemScales]=useState(()=>{try{return JSON.parse(localStorage.getItem('asia-gourmet-map-item-scales')||'{}')}catch{return {}}});
 const [floorLayoutLoaded,setFloorLayoutLoaded]=useState(false);
 const [selectedMapItem,setSelectedMapItem]=useState(null);
 useEffect(()=>{try{localStorage.setItem('asia-gourmet-table-positions',JSON.stringify(tablePositions));localStorage.setItem('asia-gourmet-floor-object-positions',JSON.stringify(floorObjectPositions));localStorage.setItem('asia-gourmet-map-item-scales',JSON.stringify(mapItemScales))}catch{}},[tablePositions,floorObjectPositions,mapItemScales]);
 useEffect(()=>{
  let active=true;
  setFloorLayoutLoaded(false);
  callRestaurantOperation(authUser.token,{action:'get_floor_layout'}).then(({layout})=>{
   if(!active||!layout||typeof layout!=='object')return;
   if(layout.tablePositions&&typeof layout.tablePositions==='object')setTablePositions({...DEFAULT_TABLE_POSITIONS,...layout.tablePositions});
   if(layout.floorObjectPositions&&typeof layout.floorObjectPositions==='object')setFloorObjectPositions(layout.floorObjectPositions);
   if(layout.mapItemScales&&typeof layout.mapItemScales==='object')setMapItemScales(layout.mapItemScales);
  }).catch(error=>console.warn('No se pudo sincronizar la distribución del salón:',error)).finally(()=>{if(active)setFloorLayoutLoaded(true);});
  return()=>{active=false;};
 },[authUser.token]);
 useEffect(()=>{
  if(!floorLayoutLoaded||!authUser?.token||!['Administrador','Gerencia'].includes(role))return;
  const timer=window.setTimeout(()=>{
   callRestaurantOperation(authUser.token,{action:'save_floor_layout',layout:{tablePositions,floorObjectPositions,mapItemScales}})
    .catch(error=>setNotice(error.message||'No se pudo guardar la distribución compartida del salón.'));
  },600);
  return()=>window.clearTimeout(timer);
 },[floorLayoutLoaded,tablePositions,floorObjectPositions,mapItemScales,authUser?.token,role]);
 function resizeSelectedMapItem(delta){if(!selectedMapItem)return;setMapItemScales(current=>({...current,[selectedMapItem]:Math.max(.55,Math.min(1.8,Number((Number(current[selectedMapItem])||1)+delta).toFixed(2)))}));}
 function mapItemScaleStyle(id){return {scale:String(mapItemScales[id]||1)}}
 function dropTableOnMap(event){if(!mapEditMode||!draggingTable)return;event.preventDefault();const rect=event.currentTarget.getBoundingClientRect();const x=Math.max(2,Math.min(98,((event.clientX-rect.left)/rect.width)*100));const y=Math.max(2,Math.min(98,((event.clientY-rect.top)/rect.height)*100));if(String(draggingTable).startsWith('object:')){const id=String(draggingTable).slice(7);setFloorObjectPositions(current=>({...current,[id]:{x,y}}));}else{setTablePositions(current=>({...current,[draggingTable]:{x,y}}));}setDraggingTable(null);}
 function floorObjectProps(id){const pos=floorObjectPositions[id];return {draggable:mapEditMode,onClick:()=>{if(mapEditMode)setSelectedMapItem('object:'+id)},onDragStart:event=>{if(mapEditMode){event.dataTransfer.effectAllowed='move';setDraggingTable('object:'+id);setSelectedMapItem('object:'+id)}},onDragEnd:()=>setDraggingTable(null),style:{...(pos?{left:pos.x+'%',top:pos.y+'%'}:{}),...mapItemScaleStyle('object:'+id)},'data-map-selected':selectedMapItem==='object:'+id?'true':undefined};}

 const [guests,setGuests]=useState(2);
 const [clockTick,setClockTick]=useState(Date.now());
 useEffect(()=>{const timer=window.setInterval(()=>setClockTick(Date.now()),250);return()=>window.clearInterval(timer);},[]);
 const [notice,setNotice]=useState('Conectando con los servicios del restaurante…');
 const [records,setRecords]=useState({});
 const [filter,setFilter]=useState('');
 const [posMenu,setPosMenu]=useState('Carta Principal');
 const [posCategory,setPosCategory]=useState('Todas');
 const [posSearch,setPosSearch]=useState('');
 const posMenuCategories=categories.filter(cat=>cat.menu===posMenu);
 const posProducts=menuItems.filter(item=>item.menu===posMenu&&item.available!==false&&Number(item.price)>=0).map(item=>({id:item.id,name:item.name,price:Number(item.price)||0,category:item.category||'Otros',image:item.image||categories.find(cat=>cat.menu===item.menu&&cat.name===(item.category||'Otros'))?.image||fallbackFoodImage})).filter(item=>(posCategory==='Todas'||item.category===posCategory)&&(!posSearch.trim()||item.name.toLocaleLowerCase('es').includes(posSearch.trim().toLocaleLowerCase('es'))));
 const posVisibleCategories=posCategory==='Todas'?posMenuCategories:posMenuCategories.filter(cat=>cat.name===posCategory);
 const [posCart,setPosCart]=useState([]);
 const [posTable,setPosTable]=useState('1');
 const [posCustomer,setPosCustomer]=useState('');
 const [posNote,setPosNote]=useState('');
 const [posService,setPosService]=useState('Salón');
 const [posLinkedParentId,setPosLinkedParentId]=useState(null);
 const [posSeparateBill,setPosSeparateBill]=useState(false);
 const posTotal=posCart.reduce((sum,item)=>sum+item.price*item.qty,0);
 const itbisAmount=posTotal*0.18, legalTip=posTotal*0.10, grandTotal=posTotal+itbisAmount+legalTip;
 function printThermal(title,body){const w=window.open('','_blank','width=420,height=700');if(!w){setNotice('Permite ventanas emergentes para imprimir el ticket.');return;}w.document.write('<!doctype html><html><head><title>'+title+'</title><style>@page{size:80mm auto;margin:4mm}body{font:12px/1.4 monospace;width:72mm;margin:0 auto;color:#111}h2,p{text-align:center;margin:4px 0}.line{border-top:1px dashed #111;margin:8px 0}.row{display:flex;justify-content:space-between;gap:8px}.row small{display:block;font-size:10px}.total{font-weight:bold;font-size:15px}.center{text-align:center}</style></head><body>'+body+'<script>window.onload=()=>window.print()<\\/script></body></html>');w.document.close();}
 function receiptEscape(value){return String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\"','&quot;').replaceAll("'",'&#39;');}
 function printKitchenOrder(order){
  if(!order?._db?.kitchen_released_at||order._db?.error_reported_at||order._db?.status==='CANCELLED'){setNotice('Esta orden todavía no está autorizada para impresión.');return;}
  const esc=receiptEscape;
  const items=(order.Items||[]).map(item=>'<div class="row"><span>'+Number(item.quantity||0)+' × '+esc(item.product_name||'Producto')+'</span></div>').join('');
  const body='<h2>ASIA GOURMET BY WU</h2><p>COMANDA DE COCINA</p><div class="line"></div><p><b>'+esc(order['Número de orden']||'')+'</b></p><p>'+esc(order.Mesa||'')+'</p><p>Hora: '+esc(order.Hora||'')+'</p><p>Camarero: '+esc(order.Camarero||'')+'</p><div class="line"></div>'+(items||'<p>Sin productos</p>')+'<div class="line"></div><p><b>OBSERVACIONES</b></p><p>'+esc(order.Modificaciones||'Sin modificaciones')+'</p><div class="line"></div><p class="center">FIN DE COMANDA</p>';
  printThermal('Comanda '+(order['Número de orden']||''),body);
 }

 function accountReceiptHtml(account,paid=false){const items=account.Items||[];const sub=Number(account.Total)||0;const tax=Number(account.ITBIS)||0;const tip=Number(account['Propina legal'])||0;const total=Number(account['Total con cargos'])||sub+tax+tip;const rows=items.map(item=>'<div class="row"><span>'+Number(item.quantity||0)+' × '+receiptEscape(item.product_name)+'<small>RD$ '+Number(item.unit_price||0).toFixed(2)+' c/u</small></span><b>RD$ '+Number(item.line_total||0).toFixed(2)+'</b></div>').join('');const customerLine=account.isSeparateBill?'<p>Cliente: '+receiptEscape(account.Cliente||'')+'</p>':'';return '<!doctype html><html><head><title>Precuenta '+receiptEscape(account.Referencia||'')+'</title><style>@page{size:80mm auto;margin:4mm}body{font:12px/1.4 monospace;width:72mm;margin:0 auto;color:#111}h2,p{text-align:center;margin:4px 0}.line{border-top:1px dashed #111;margin:8px 0}.row{display:flex;justify-content:space-between;gap:8px}.row small{display:block;font-size:10px}.total{font-weight:bold;font-size:15px}</style></head><body><h2>ASIA GOURMET BY WU</h2><p>'+ (paid?'RECIBO DE PAGO':'CUENTA DEL CLIENTE · PRECUENTA') +'</p><div class="line"></div><p>'+receiptEscape(account['Mesa / orden']||'')+'</p>'+customerLine+'<p>Orden: '+receiptEscape(account.Referencia||'')+'</p><div class="line"></div>'+ (rows||'<p>Sin detalle de productos</p>') +'<div class="line"></div><div class="row"><span>Subtotal</span><b>RD$ '+sub.toFixed(2)+'</b></div><div class="row"><span>ITBIS</span><b>RD$ '+tax.toFixed(2)+'</b></div><div class="row"><span>Propina legal</span><b>RD$ '+tip.toFixed(2)+'</b></div><div class="line"></div><div class="row total"><span>TOTAL</span><b>RD$ '+total.toFixed(2)+'</b></div><p>Documento de cuenta / no sustituye e-CF</p></body></html>';}
 function printAccountReceipt(account,paid=false){const w=window.open('','_blank','width=420,height=700');if(!w){setNotice('Permite ventanas emergentes para imprimir el ticket.');return;}w.document.open();w.document.write(accountReceiptHtml(account,paid).replace('</body>','<script>window.onload=()=>window.print()<\\/script></body>'));w.document.close();}
 function printAccountReceiptAuto(account){const frame=document.createElement('iframe');frame.style.position='fixed';frame.style.width='1px';frame.style.height='1px';frame.style.opacity='0';frame.style.pointerEvents='none';frame.style.right='0';frame.style.bottom='0';frame.setAttribute('aria-hidden','true');frame.onload=()=>{try{frame.contentWindow.focus();frame.contentWindow.print();}catch(error){console.error('No se pudo abrir la impresión automática de la precuenta',error);}};frame.srcdoc=accountReceiptHtml(account,false);document.body.appendChild(frame);window.setTimeout(()=>frame.remove(),60000);}
 function addToCart(product){
  setPosCart(old=>{const found=old.find(x=>x.id===product.id);return found?old.map(x=>x.id===product.id?{...x,qty:x.qty+1}:x):[...old,{...product,qty:1}];});
 }
 function changeCartQty(id,delta){
  setPosCart(old=>old.map(x=>x.id===id?{...x,qty:x.qty+delta}:x).filter(x=>x.qty>0));
 }
 function openTableOrder(table){
  if(table.status==='Ocupada'&&String(table.server)!==String(authUser.id)&&!['Administrador','Gerencia'].includes(authUser.role)){
   setNotice('Esta mesa está asignada a otro camarero. Solicita apoyo a Gerencia.'); return;
  }
  if(['Pendiente de limpieza','En limpieza','Pagada'].includes(table.status)){
   setNotice('Esta mesa no está disponible para recibir una nueva orden.'); return;
  }
  setPosTable(String(table.id)); setPosService('Salón'); setPosLinkedParentId(null); setPosSeparateBill(false); setPosCart([]); setPosCustomer(''); setPosNote('');
  setPage('Punto de venta'); setNotice('Mesa '+table.id+' seleccionada. Agrega los platos y envía la orden.');
 }
 async function sendPosOrder(){
  if(posSeparateBill&&!posCustomer.trim()){setNotice('Escribe el nombre del cliente para identificar la cuenta separada.');return;}
  if(!posCart.length){setNotice('Agrega al menos un producto antes de enviar la orden.');return;}
  const orderNo='AG-'+String(Date.now()).slice(-6);
  if(posService==='Salón'){const selected=tables.find(t=>t.id===Number(posTable));if(!selected||(selected.status==='Ocupada'&&String(selected.server)!==String(authUser.id)&&!['Administrador','Gerencia'].includes(role))){setNotice('Esta mesa está asignada a otro camarero o no está disponible.');return;}}
  try{
   const result=await callRestaurantOperation(authUser.token,{action:'create_order',table_number:posTable,service_type:posService==='Para llevar'?'TAKEAWAY':'SALON',parent_order_id:posLinkedParentId||undefined,separate_bill:posService==='Salón'&&posSeparateBill,customer_name:posCustomer.trim(),kitchen_note:posNote,items:posCart.map(x=>({product_id:x.id,name:x.name,quantity:x.qty,unit_price:x.price}))});
   await refreshOrders();
   if(posService==='Salón')setTables(old=>old.map(t=>t.id===Number(posTable)?{...t,status:'Ocupada',guests:Math.max(t.guests,1),server:user}:t));
   setNotice('Orden '+result.order.order_number+' guardada en el servidor. El camarero tiene 60 segundos para reportar un error.');
   setPosCart([]);setPosNote('');setPosCustomer('');setPosService('Salón');setPosLinkedParentId(null);setPosSeparateBill(false);
  }catch(error){setNotice(error.message||'No se pudo guardar la orden.');}
 }
 const [bankAccounts,setBankAccounts]=useState([]);
 const [accountForm,setAccountForm]=useState({bank:'',holder:'',account:'',type:'Ahorro',currency:'DOP'});
 const [cashMethod,setCashMethod]=useState('Efectivo');
 const [selectedBankAccountId,setSelectedBankAccountId]=useState('');
 const [cashReceived,setCashReceived]=useState('');
 const [cashReceivedByOrder,setCashReceivedByOrder]=useState({});
 const [fiscalInvoiceByOrder,setFiscalInvoiceByOrder]=useState({});
 const [rncLookupByOrder,setRncLookupByOrder]=useState({});
 const [salesLedger,setSalesLedger]=useState([]);
 const serverPerformance=useMemo(()=>{
  const byOrder=new Map();
  for(const payment of salesLedger){
   const key=String(payment.sales_order_id||payment.id);
   const current=byOrder.get(key)||{server:payment.server_name||'Sin asignar',sales:0,orderId:key,orderNumber:payment.order_number||'—',service:payment.service_type||'—',createdAt:payment.order_created_at||payment.created_at};
   current.sales+=Number(payment.amount||0);
   byOrder.set(key,current);
  }
  const byServer=new Map();
  for(const order of byOrder.values()){
   const key=order.server||'Sin asignar';
   const current=byServer.get(key)||{server:key,orders:0,sales:0,services:0};
   current.orders+=1;current.sales+=order.sales;current.services+=1;
   byServer.set(key,current);
  }
  return [...byServer.values()].map(x=>({...x,average:x.orders?x.sales/x.orders:0})).sort((a,b)=>b.sales-a.sales);
 },[salesLedger]);

 const [salesTotals,setSalesTotals]=useState({total:0,count:0,by_method:{},by_cashier:{},by_server:{}});
 const [cashClosings,setCashClosings]=useState([]);
 const [ledgerFrom,setLedgerFrom]=useState(()=>getDominicanDateOffset(-30));
 const [ledgerTo,setLedgerTo]=useState(getDominicanDate());
 const [cashCounted,setCashCounted]=useState('');
 const [cashShift,setCashShift]=useState(null);
 const [cashShiftHistory,setCashShiftHistory]=useState([]);
 const [cashShiftExpenses,setCashShiftExpenses]=useState([]);
 const [cashOpeningAmount,setCashOpeningAmount]=useState('');
 const [cashReceivedFrom,setCashReceivedFrom]=useState('');
 const [cashShiftCounted,setCashShiftCounted]=useState('');
 const [cashDeliveredTo,setCashDeliveredTo]=useState('');
 const [pettyCashForm,setPettyCashForm]=useState({concept:'',category:'Compras menores',amount:'',receipt:''});
 const [cashShiftBusy,setCashShiftBusy]=useState(false);
 const autoPrintedBillsRef=useRef(new Set());
  const [takeawayOrders,setTakeawayOrders]=useState([]);

 useEffect(()=>{
  let active=true;
  if(!authUser?.token || !['Administrador','Gerencia','Caja'].includes(role)) return;
  callRestaurantOperation(authUser.token,{action:'list_bank_accounts'}).then(data=>{if(active)setBankAccounts(data.accounts||[]);}).catch(error=>{if(active)setNotice(error.message||'No se pudieron cargar las cuentas bancarias.');});
  return()=>{active=false;};
 },[authUser?.token,role]);
 async function saveBankAccount(event){
  event.preventDefault();
  try{
   const result=await callRestaurantOperation(authUser.token,{action:'save_bank_account',account:accountForm});
   setBankAccounts(old=>{const exists=old.some(a=>a.id===result.account.id);return exists?old.map(a=>a.id===result.account.id?result.account:a):[result.account,...old];});
   setAccountForm({bank:'',holder:'',account:'',type:'Ahorro',currency:'DOP'});
   setNotice('Cuenta bancaria guardada permanentemente y disponible para los clientes.');
  }catch(error){setNotice(error.message||'No se pudo guardar la cuenta bancaria.');}
 }
 async function deleteBankAccount(id){
  if(!window.confirm('¿Eliminar esta cuenta bancaria?')) return;
  try{await callRestaurantOperation(authUser.token,{action:'delete_bank_account',account_id:id});setBankAccounts(old=>old.filter(a=>a.id!==id));setNotice('Cuenta bancaria eliminada.');}
  catch(error){setNotice(error.message||'No se pudo eliminar la cuenta bancaria.');}
 }

 async function refreshSalesLedger(){
  const [ledger,closures]=await Promise.all([
   callRestaurantOperation(authUser.token,{action:'list_sales_ledger',from:ledgerFrom,to:ledgerTo}),
   callRestaurantOperation(authUser.token,{action:'list_cash_closings'})
  ]);
  setSalesLedger(ledger.sales||[]);setSalesTotals(ledger.totals||{total:0,count:0,by_method:{},by_cashier:{},by_server:{}});setCashClosings(closures.closings||[]);
 }
 useEffect(()=>{
  if(page!=='Desempeño de camareros'||!['Administrador','Gerencia'].includes(role)||!authUser?.token)return;
  refreshSalesLedger().catch(error=>setNotice(error.message||'No se pudieron cargar las estadísticas de camareros.'));
 },[page,ledgerFrom,ledgerTo,authUser?.token,role]);
 async function lookupCashRnc(accountId){
  const term=String(fiscalInvoiceByOrder[accountId]?.id_number||fiscalInvoiceByOrder[accountId]?.legal_name||'').trim();
  if(term.length<3){setNotice('Escribe un RNC o al menos 3 letras del nombre para buscar.');return;}
  setRncLookupByOrder(old=>({...old,[accountId]:{loading:true,results:[],error:''}}));
  try{const r=await callRestaurantOperation(authUser.token,{action:'lookup_dgii_rnc',term});setRncLookupByOrder(old=>({...old,[accountId]:{loading:false,results:r.results||[],source_updated_at:r.source_updated_at,error:''}}));}
  catch(e){setRncLookupByOrder(old=>({...old,[accountId]:{loading:false,results:[],error:e.message||'No se pudo consultar el registro DGII.'}}));}
 }
 function selectCashRnc(accountId,item){setFiscalInvoiceByOrder(old=>({...old,[accountId]:{...(old[accountId]||{}),legal_name:item.legal_name,id_type:'RNC',id_number:item.rnc}}));setRncLookupByOrder(old=>({...old,[accountId]:{...old[accountId],results:[]}}));}
 async function registerCashPayment(account){
  const amount=Number(account['Total con cargos'])||Number(account.Total)||0;
  if(!amount){setNotice('Esta cuenta no tiene un total calculado. Verifica el pedido antes de cobrar.');return;}
  const fiscal=fiscalInvoiceByOrder[account.id]||{};
  const wantsFiscal=!!fiscal.requested;
  const fiscalId=String(fiscal.id_number||'').replace(/\D/g,'');
  if(wantsFiscal&&(!String(fiscal.legal_name||'').trim()||!['RNC','CEDULA'].includes(fiscal.id_type)||!((fiscal.id_type==='RNC'&&fiscalId.length===9)||(fiscal.id_type==='CEDULA'&&fiscalId.length===11)))){
   setNotice('Para solicitar comprobante fiscal completa la razón social o nombre, selecciona RNC o cédula e indica el número válido.');return;
  }
  const received=cashMethod==='Efectivo'?Number(cashReceivedByOrder[account.id]):amount;
  if(cashMethod==='Efectivo'&&(cashReceivedByOrder[account.id]==null||cashReceivedByOrder[account.id]===''||!Number.isFinite(received)||received<amount)){setNotice('Escribe el efectivo recibido para esta cuenta. Debe ser igual o mayor que el total.');return;}
  const change=cashMethod==='Efectivo'?Math.max(0,received-amount):0;
  const bankAccountRequired=['Transferencia','Depósito'].includes(cashMethod);
  if(bankAccountRequired&&!bankAccounts.some(a=>String(a.id)===String(selectedBankAccountId)&&a.active!==false)){setNotice('Selecciona una cuenta bancaria activa donde se recibió el dinero.');return;}
  const reference='REC-'+String(Date.now()).slice(-6);
  try{
   const result=await callRestaurantOperation(authUser.token,{action:'record_payment',order_id:account.id,payment_method:cashMethod,reference,cash_received:received,bank_account_id:bankAccountRequired?selectedBankAccountId:null,fiscal_invoice:wantsFiscal?{legal_name:String(fiscal.legal_name).trim(),id_type:fiscal.id_type,id_number:fiscalId}:null});
   await refreshOrders();await refreshSalesLedger();setCashReceived('');setCashReceivedByOrder(old=>{const next={...old};delete next[account.id];return next;});
   setFiscalInvoiceByOrder(old=>{const next={...old};delete next[account.id];return next;});
   setNotice('Pago registrado: '+reference+'. Cambio: RD$ '+change.toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})+'. '+(wantsFiscal?(result.fiscal_invoice_queued?'Solicitud de factura electrónica enviada a la cola de facturación.':'Pago registrado, pero no se pudo confirmar la solicitud fiscal; avisa a gerencia.'):'La orden pasó al historial de ventas.'));
  }catch(error){setNotice(error.message||'No se pudo registrar el pago.');}
 }
 async function refreshCashShift(){
  const result=await callRestaurantOperation(authUser.token,{action:'get_cash_shift_state'});
  setCashShift(result.active||null);setCashShiftHistory(result.history||[]);setCashShiftExpenses(result.expenses||[]);
 }
 async function startCashShift(event){
  event.preventDefault();
  const amount=Number(cashOpeningAmount);
  if(cashOpeningAmount===''||!Number.isFinite(amount)||amount<0||cashReceivedFrom.trim().length<2){setNotice('Indica cuánto efectivo recibes y quién te entrega la caja.');return;}
  setCashShiftBusy(true);
  try{await callRestaurantOperation(authUser.token,{action:'start_cash_shift',opening_cash:amount,received_from:cashReceivedFrom.trim()});setCashOpeningAmount('');setCashReceivedFrom('');await refreshCashShift();setNotice('Jornada iniciada. El efectivo recibido quedó registrado como fondo inicial.');}
  catch(error){setNotice(error.message||'No se pudo iniciar la jornada.');}
  finally{setCashShiftBusy(false);}
 }
 async function recordPettyCashExpense(event){
  event.preventDefault();
  const amount=Number(pettyCashForm.amount);
  if(!cashShift){setNotice('Primero debes iniciar la jornada de caja.');return;}
  if(pettyCashForm.concept.trim().length<3||!Number.isFinite(amount)||amount<=0){setNotice('Indica el concepto y un monto válido para el gasto.');return;}
  setCashShiftBusy(true);
  try{await callRestaurantOperation(authUser.token,{action:'record_petty_cash_expense',cash_shift_id:cashShift.id,...pettyCashForm,amount});setPettyCashForm({concept:'',category:'Compras menores',amount:'',receipt:''});await refreshCashShift();setNotice('Gasto de caja chica registrado y descontado del efectivo esperado.');}
  catch(error){setNotice(error.message||'No se pudo registrar el gasto.');}
  finally{setCashShiftBusy(false);}
 }
 async function closeCashShift(event){
  event.preventDefault();
  const counted=Number(cashShiftCounted);
  if(!cashShift||cashShiftCounted===''||!Number.isFinite(counted)||counted<0||cashDeliveredTo.trim().length<2){setNotice('Indica el efectivo contado y el nombre de quien recibe la caja.');return;}
  setCashShiftBusy(true);
  try{const result=await callRestaurantOperation(authUser.token,{action:'close_cash_shift',cash_shift_id:cashShift.id,cash_counted:counted,delivered_to:cashDeliveredTo.trim()});const p=result.shift.payload||{};setCashShiftCounted('');setCashDeliveredTo('');await refreshCashShift();setNotice('Turno cerrado. Efectivo esperado: RD$ '+Number(p.expected_cash||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})+'. Diferencia: RD$ '+Number(p.cash_difference||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})+'.');}
  catch(error){setNotice(error.message||'No se pudo cerrar la jornada.');}
  finally{setCashShiftBusy(false);}
 }
 useEffect(()=>{if(page!=='Caja'||!authUser?.token||!['Administrador','Gerencia','Caja','Contabilidad'].includes(role))return;let active=true;refreshCashShift().catch(error=>{if(active)setNotice(error.message||'No se pudo cargar el estado de la jornada de caja.');});return()=>{active=false;};},[page,authUser?.token,role]);
 async function closeCashRegister(){
  const counted=Number(cashCounted);
  if(cashCounted===''||!Number.isFinite(counted)||counted<0){setNotice('Escribe cuánto efectivo hay físicamente en caja.');return;}
  try{const result=await callRestaurantOperation(authUser.token,{action:'close_cash_register',from:ledgerFrom,to:ledgerTo,cash_counted:counted});await refreshSalesLedger();setCashCounted('');setNotice('Cierre guardado. Diferencia de efectivo: RD$ '+Number(result.closing.payload.cash_difference||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})+'.');}
  catch(error){setNotice(error.message||'No se pudo guardar el cierre de caja.');}
 }
 useEffect(()=>{if(!['Caja','Ventas y contabilidad','Cierre de caja','Reportes'].includes(page)||!authUser?.token)return;let active=true;const load=()=>refreshSalesLedger().catch(error=>{if(active)setNotice(error.message||'No se pudo cargar el historial contable.');});load();const timer=window.setInterval(load,5000);return()=>{active=false;window.clearInterval(timer);};},[page,authUser?.token,ledgerFrom,ledgerTo]);
 useEffect(()=>{if(page!=='Caja'||!['Administrador','Gerencia','Caja'].includes(role)||!authUser?.token)return;const pending=(records['Cuentas pendientes']||[]).filter(account=>account.billRequestedAt&&!account.billPrintedAt);for(const account of pending){const key=String(account.id)+':'+String(account.billRequestedAt);if(autoPrintedBillsRef.current.has(key))continue;autoPrintedBillsRef.current.add(key);printAccountReceiptAuto(account);callRestaurantOperation(authUser.token,{action:'mark_bill_printed',order_id:account.id}).then(()=>refreshOrders()).catch(error=>{autoPrintedBillsRef.current.delete(key);setNotice(error.message||'No se pudo confirmar la impresión de la precuenta.');});}},[page,role,authUser?.token,records['Cuentas pendientes']]);
 const moduleConfig={
  'Pedidos':['Registro de pedidos','Cliente','Teléfono','Detalle del pedido','Estado'],
  'Personal':['Personal y colaboradores','Nombre','Puesto','Teléfono','Estado'],
  'Turnos':['Planificación de turnos','Colaborador','Fecha','Horario','Estado'],
  'Asistencia':['Control de asistencia','Colaborador','Fecha','Hora','Estado'],
  'Reservaciones':['Reservaciones','Nombre del cliente','Teléfono','Fecha y hora','Personas'],
  'Lista de espera':['Lista de espera','Nombre','Teléfono','Personas','Hora de llegada'],
  'Nueva orden':['Nueva orden de mesa','Mesa','Camarero','Detalle de la orden','Estado'],
  'Mis cuentas':['Cuentas de mesas','Mesa','Cliente','Total','Estado'],
  'Comandas':['Comandas de cocina','Número de orden','Mesa','Detalle','Prioridad'],
  'Preparación':['Seguimiento de preparación','Número de orden','Plato','Responsable','Estado'],
  'Cuentas pendientes':['Cuentas pendientes','Mesa / orden','Cliente','Monto','Estado'],
  'Cobros':['Registro de cobros','Referencia','Cliente','Monto','Método de pago'],
  'Cierre de caja':['Cierre de caja','Responsable','Fecha','Efectivo contado','Observación'],
  'Existencias':['Inventario de productos','Producto','Categoría','Cantidad','Unidad'],
  'Entradas y salidas':['Movimientos de almacén','Producto','Tipo de movimiento','Cantidad','Referencia'],
  'Alertas de stock':['Alertas de inventario','Producto','Existencia actual','Mínimo requerido','Responsable'],
  'Ingresos':['Registro de ingresos','Concepto','Fecha','Monto','Referencia'],
  'Gastos':['Registro de gastos','Concepto','Proveedor','Monto','Fecha'],
  'Reportes':['Centro de reportes','Nombre del reporte','Desde','Hasta','Responsable'],
  'Reportes fiscales':['Reportes fiscales','Tipo de reporte','Periodo','Fecha','Observación'],
  'Órdenes de entrega':['Órdenes de delivery','Número de orden','Cliente','Dirección','Estado'],
  'Repartidores':['Gestión de repartidores','Nombre','Teléfono','Zona','Estado']
 };
 const fields=moduleConfig[page]||[page,'Nombre','Descripción','Fecha','Estado'];

 const rows=page==='Pantalla de cocina'?(records['Comandas']||[]):(records[page]||[]);
 const kitchenDisplayRows=rows.filter(r=>!r._db?.received_complete_at);
 const kitchenAutoPrintInitialized=useRef(false);
 const kitchenAutoPrintSeen=useRef(new Set());
 const kitchenAutoPrintCandidates=useRef(new Map());
 const kitchenAutoPrintBusy=useRef(false);
 function printKitchenOrderAutomatically(order){
  if(!order?._db?.kitchen_released_at||order._db?.error_reported_at||order._db?.status==='CANCELLED')return;
  const storageKey='asia-gourmet-kitchen-printed-'+String(authUser.id||'kitchen');
  let printed=[];
  try{printed=JSON.parse(localStorage.getItem(storageKey)||'[]');}catch{}
  if(printed.includes(String(order.id)))return;
  if(kitchenAutoPrintBusy.current)return;
  kitchenAutoPrintBusy.current=true;
  const esc=receiptEscape;
  const items=(order.Items||[]).map(item=>'<div class="row"><b>'+Number(item.quantity||0)+' × '+esc(item.product_name||'Producto')+'</b></div>').join('');
  const body='<h2>ASIA GOURMET BY WU</h2><p>COMANDA DE COCINA</p><div class="line"></div><p><b>'+esc(order['Número de orden']||'')+'</b></p><p>'+esc(order.Mesa||'')+'</p><p>Hora: '+esc(order.Hora||'')+'</p><p>Camarero: '+esc(order.Camarero||'')+'</p><div class="line"></div>'+(items||'<p>Sin productos</p>')+'<div class="line"></div><p><b>OBSERVACIONES</b></p><p>'+esc(order.Modificaciones||'Sin modificaciones')+'</p><div class="line"></div><p class="center">FIN DE COMANDA</p>';
  const frame=document.createElement('iframe');
  frame.style.position='fixed';frame.style.width='1px';frame.style.height='1px';frame.style.opacity='0';frame.style.pointerEvents='none';frame.style.right='0';frame.style.bottom='0';frame.setAttribute('aria-hidden','true');
  frame.onload=()=>{try{frame.contentWindow.focus();frame.contentWindow.print();printed.push(String(order.id));localStorage.setItem(storageKey,JSON.stringify([...new Set(printed)].slice(-500)));setNotice('Comanda '+(order['Número de orden']||'')+' enviada a impresión automática.');}catch(error){setNotice('No se pudo enviar la comanda automáticamente. Usa IMPRIMIR ORDEN.');}window.setTimeout(()=>{frame.remove();kitchenAutoPrintBusy.current=false;},3000);};
  frame.srcdoc='<!doctype html><html><head><title>Comanda '+esc(order['Número de orden']||'')+'</title><style>@page{size:80mm auto;margin:4mm}body{font:12px/1.4 monospace;width:72mm;margin:0 auto;color:#111}h2,p{text-align:center;margin:4px 0}.line{border-top:1px dashed #111;margin:8px 0}.row{margin:5px 0}.center{text-align:center}</style></head><body>'+body+'</body></html>';
  document.body.appendChild(frame);
 }
 useEffect(()=>{
  if(role!=='Cocina'||!['Comandas','Pantalla de cocina'].includes(page))return;
  const current=rows.filter(order=>order?._db?.id&&order._db?.status!=='CANCELLED');
  if(!kitchenAutoPrintInitialized.current){
   current.forEach(order=>kitchenAutoPrintSeen.current.add(String(order.id)));
   kitchenAutoPrintInitialized.current=true;
   return;
  }
  current.forEach(order=>{if(!kitchenAutoPrintSeen.current.has(String(order.id))){kitchenAutoPrintSeen.current.add(String(order.id));kitchenAutoPrintCandidates.current.set(String(order.id),order);}else if(kitchenAutoPrintCandidates.current.has(String(order.id))){kitchenAutoPrintCandidates.current.set(String(order.id),order);}});
  const eligible=[...kitchenAutoPrintCandidates.current.values()].find(order=>order?._db?.kitchen_released_at&&!order._db?.error_reported_at&&order._db?.status!=='CANCELLED');
  if(eligible&&!kitchenAutoPrintBusy.current){
   kitchenAutoPrintCandidates.current.delete(String(eligible.id));
   printKitchenOrderAutomatically(eligible);
  }
 },[rows,role,page]);

 async function refreshTables(){
  const data=await callRestaurantOperation(authUser.token,{action:'list_tables'});
  setTables((data.tables||[]).filter(t=>Number(t.table_number)<=17).map(t=>{const layout=TABLE_LAYOUT.find(x=>x.id===Number(t.table_number));return {id:Number(t.table_number),seats:layout?.seats||t.seats,shape:layout?.shape||'SQUARE',status:t.status==='AVAILABLE'?'Disponible':t.status==='PAID'?'Pagada':'Ocupada',guests:t.guests||0,server:t.assigned_user_id?String(t.assigned_user_id):''};}));
 }

 async function refreshTakeawayOrders(){
   const data=await callRestaurantOperation(authUser.token,{action:'list_takeaway_orders'});
   setTakeawayOrders((data.orders||[]).map(o=>({...o,items:(data.items||[]).filter(i=>i.sales_order_id===o.id)})));
  }
  async function reviewTakeawayPayment(orderId,decision){
   const note=decision==='REJECT'?window.prompt('Indica el motivo del rechazo:','Comprobante no válido.'):undefined;
   if(decision==='REJECT'&&note===null)return;
   try{await callRestaurantOperation(authUser.token,{action:'review_takeaway_payment',order_id:orderId,decision,note});await refreshTakeawayOrders();await refreshOrders();setNotice(decision==='APPROVE'?'Pago confirmado. El pedido fue liberado a cocina.':'Comprobante rechazado.');}
   catch(error){setNotice(error.message||'No se pudo revisar el comprobante.');}
  }
  async function markTakeawayReady(orderId){
   try{await callRestaurantOperation(authUser.token,{action:'mark_takeaway_ready',order_id:orderId});await refreshTakeawayOrders();await refreshOrders();setNotice('Pedido marcado como DISPONIBLE PARA RETIRAR.');}
   catch(error){setNotice(error.message||'No se pudo actualizar el pedido.');}
  }
  async function markTakeawayPickedUp(orderId){
   try{await callRestaurantOperation(authUser.token,{action:'mark_takeaway_picked_up',order_id:orderId});await refreshTakeawayOrders();await refreshOrders();setNotice('Entrega del pedido registrada.');}
   catch(error){setNotice(error.message||'No se pudo registrar la entrega.');}
  }
  useEffect(()=>{
   if(!authUser?.token||!['Administrador','Gerencia','Caja','Cocina'].includes(role))return;
   let active=true;
   const load=()=>refreshTakeawayOrders().catch(error=>{if(active)console.warn('No se pudieron cargar pedidos para llevar',error);});
   load();const timer=window.setInterval(load,5000);
   return()=>{active=false;window.clearInterval(timer);};
  },[authUser?.token,role]);
  function buildPendingAccounts(mapped){
  const roots=mapped.filter(order=>order._db?.service_type==='SALON'&&!order._db?.parent_order_id&&!!order._db?.received_complete_at&&!['PAID','VOID','CANCELLED'].includes(order._db?.payment_status)).sort((a,b)=>new Date(a._db.created_at)-new Date(b._db.created_at));
  const consumed=new Set(),accounts=[];
  for(const root of roots){
   if(consumed.has(Number(root.id)))continue;
   const separate=Boolean(root._db.is_separate_bill);
   const rootGroup=separate?[root]:roots.filter(candidate=>!candidate._db.is_separate_bill&&String(candidate._db.table_number)===String(root._db.table_number)&&String(candidate._db.server_user_id||'')===String(root._db.server_user_id||''));
   if(!separate&&rootGroup[0]?.id!==root.id)continue;
   rootGroup.forEach(item=>consumed.add(Number(item.id)));
   const rootIds=new Set(rootGroup.map(item=>Number(item.id)));
   const children=mapped.filter(child=>rootIds.has(Number(child._db?.parent_order_id))&&!['PAID','VOID','CANCELLED'].includes(child._db?.payment_status));
   const group=[...rootGroup,...children];
   const combinedTotal=group.reduce((sum,x)=>sum+Number(x._db.total||0),0);
   const combinedSubtotal=group.reduce((sum,x)=>sum+Number(x._db.subtotal||0),0);
   const combinedTax=group.reduce((sum,x)=>sum+Number(x._db.tax_amount||0),0);
   const combinedTip=group.reduce((sum,x)=>sum+Number(x._db.legal_tip_amount||0),0);
   const items=group.flatMap(x=>x.Items||[]);
   const orderNumbers=group.map(x=>x['Número de orden']);
   const label=separate?'Cuenta separada':'Cuenta principal';
   accounts.push({id:root.id,'Mesa / orden':'Mesa '+root._db.table_number+' · '+label+' · '+group.length+' orden(es)','Mesa':'Mesa '+root._db.table_number,'MesaId':Number(root._db.table_number)||null,'Servicio':'SALON','Tipo cuenta':label,'Cliente':separate?(root._db.customer_name||'Cliente sin nombre'):'Cliente','Monto':'RD$ '+combinedTotal.toLocaleString('es-DO',{maximumFractionDigits:2}),'Estado':'Pendiente','Referencia':orderNumbers.join(' + '),'Ordenes':orderNumbers,'Total':combinedSubtotal,'ITBIS':combinedTax,'Propina legal':combinedTip,'Total con cargos':combinedTotal,'Items':items,'billRequestedAt':root._db.bill_requested_at||null,'billPrintedAt':root._db.bill_printed_at||null,'isSeparateBill':separate,'Pedidos para llevar':group.filter(x=>x._db.service_type==='TAKEAWAY').map(x=>x['Número de orden'])});
  }
  return accounts;
 }
 async function requestBill(orderId){
  try{const result=await callRestaurantOperation(authUser.token,{action:'request_bill',order_id:orderId});await refreshOrders();setNotice('Cuenta solicitada. Caja recibió la solicitud para imprimir la precuenta.');}
  catch(error){setNotice(error.message||'No se pudo solicitar la cuenta.');}
 }
 async function refreshOrders(){
  const data=await callRestaurantOperation(authUser.token,{action:'list_orders'});
  const mapped=(data.orders||[]).map(order=>{
   const lineItems=(data.items||[]).filter(item=>item.sales_order_id===order.id);
   const detail=lineItems.map(item=>`${item.quantity} × ${item.product_name}`).join(' · ');
   const operationState=order.status==='CANCELLED'?'Cancelada':order.status==='DELIVERED'?'Entregada':order.status==='READY'?'Lista':order.status==='IN_PREPARATION'?'En preparación':order.error_reported_at?'Revisión gerencial':order.kitchen_released_at?'En cocina':order.review_deadline_at?'En revisión':'Pendiente';
   const state=order.payment_status==='PAID'?'Pagada · '+operationState:operationState;
   const label=order.service_type==='TAKEAWAY'?'PARA LLEVAR':`Mesa ${order.table_number||''}`;
   return {id:order.id,'Número de orden':order.order_number,'Mesa':label,'MesaId':Number(order.table_number)||null,'Servicio':order.service_type,'Platos':detail,'Modificaciones':order.kitchen_note||'Sin modificaciones','Hora':new Date(order.created_at).toLocaleTimeString('es-DO',{hour:'2-digit',minute:'2-digit'}),'Estado':state,'Salida cocina en':order.review_deadline_at?new Date(order.review_deadline_at).getTime():null,'Camarero ID':String(order.server_user_id||''),'Camarero':order.server_user_id===authUser.id?authUser.display_name:(order.server_name||'Personal #'+order.server_user_id),'Total':Number(order.subtotal)||0,'Items':lineItems,'_db':order};
  });
  const accounts=buildPendingAccounts(mapped);
  setRecords(old=>({...old,'Comandas':mapped,'Cuentas pendientes':accounts}));
 }
 useEffect(()=>{
  if(role!=='Cocina'||!['Comandas','Pantalla de cocina'].includes(page)||!authUser?.token)return;
  let active=true,loading=false;
  const load=async()=>{if(loading)return;loading=true;try{await refreshOrders();}catch(error){if(active)setNotice(error.message||'No se pudieron actualizar las comandas.');}finally{loading=false;}};
  load();
  const timer=window.setInterval(load,3000);
  return()=>{active=false;window.clearInterval(timer);};
 },[role,page,authUser?.token]);
 useEffect(()=>{
  if(page!=='Caja'||!['Administrador','Gerencia','Caja'].includes(role)||!authUser?.token)return;
  let active=true,loading=false;
  const load=async()=>{if(loading)return;loading=true;try{await refreshOrders();}catch(error){if(active)setNotice(error.message||'No se pudieron actualizar las cuentas pendientes.');}finally{loading=false;}};
  load();
  const timer=window.setInterval(load,3000);
  return()=>{active=false;window.clearInterval(timer);};
 },[page,role,authUser?.token]);
 async function refreshOrderHistory(){
  const data=await callRestaurantOperation(authUser.token,{action:'list_order_history'});
  const mapped=(data.orders||[]).map(order=>{
   const lineItems=(data.items||[]).filter(item=>item.sales_order_id===order.id);
   const detail=lineItems.map(item=>`${item.quantity} × ${item.product_name}`).join(' · ');
   const operationState=order.status==='CANCELLED'?'Cancelada':order.status==='DELIVERED'?'Entregada':order.status==='READY'?'Lista':order.status==='IN_PREPARATION'?'En preparación':order.error_reported_at?'Revisión gerencial':order.kitchen_released_at?'En cocina':order.review_deadline_at?'En revisión':'Pendiente';
   const state=order.payment_status==='PAID'?'Pagada · '+operationState:operationState;
   const label=order.service_type==='TAKEAWAY'?'PARA LLEVAR':`Mesa ${order.table_number||''}`;
   return {id:order.id,'Número de orden':order.order_number,'Mesa':label,'MesaId':Number(order.table_number)||null,'Servicio':order.service_type,'Platos':detail,'Modificaciones':order.kitchen_note||'Sin modificaciones','Hora':new Date(order.created_at).toLocaleTimeString('es-DO',{hour:'2-digit',minute:'2-digit'}),'Estado':state,'Salida cocina en':order.review_deadline_at?new Date(order.review_deadline_at).getTime():null,'Camarero ID':String(order.server_user_id||''),'Camarero':order.server_user_id===authUser.id?authUser.display_name:(order.server_name||'Personal #'+order.server_user_id),'Total':Number(order.subtotal)||0,'Items':lineItems,'_db':order};
  });
  setRecords(old=>({...old,'Historial de órdenes':mapped}));
 }
 useEffect(()=>{
  if(page==='Control de órdenes'&&['Administrador','Gerencia'].includes(role)){
   refreshOrderHistory().catch(error=>setNotice(error.message||'No se pudo cargar el historial de órdenes.'));
  }
 },[page,authUser.token,authUser.id]);
 useEffect(()=>{
  let active=true;
  const load=async()=>{if(!['Administrador','Gerencia','Camarero','Cocina','Caja'].includes(authUser.role))return;try{const data=await callRestaurantOperation(authUser.token,{action:'list_orders'});if(!active)return;
   const mapped=(data.orders||[]).map(order=>{const items=(data.items||[]).filter(item=>item.sales_order_id===order.id);const detail=items.map(item=>`${item.quantity} × ${item.product_name}`).join(' · ');return {id:order.id,'Número de orden':order.order_number,'Mesa':order.service_type==='TAKEAWAY'?'PARA LLEVAR':`Mesa ${order.table_number||''}`,'MesaId':Number(order.table_number)||null,'Servicio':order.service_type,'Platos':detail,'Modificaciones':order.kitchen_note||'Sin modificaciones','Hora':new Date(order.created_at).toLocaleTimeString('es-DO',{hour:'2-digit',minute:'2-digit'}),'Estado':order.status==='CANCELLED'?'Cancelada':order.status==='DELIVERED'?'Entregada':order.status==='READY'?'Lista':order.status==='IN_PREPARATION'?'En preparación':order.error_reported_at?'Revisión gerencial':order.kitchen_released_at?'En cocina':order.review_deadline_at?'En revisión':'Pendiente','Salida cocina en':order.review_deadline_at?new Date(order.review_deadline_at).getTime():null,'Camarero ID':String(order.server_user_id||''),'Camarero':order.server_user_id===authUser.id?authUser.display_name:(order.server_name||'Personal #'+order.server_user_id),'Total':Number(order.subtotal)||0,'Items':items,'_db':order};});
   const accounts=buildPendingAccounts(mapped);
   setRecords(old=>({...old,'Comandas':mapped,'Cuentas pendientes':accounts}));
   try{await refreshTables();}catch(tableError){console.warn('No se pudo sincronizar el mapa de mesas',tableError);}
  }catch(error){if(active)setNotice(error.message||'No se pudo sincronizar con el servidor.');}};
  load();const timer=window.setInterval(load,role==='Cocina'?1000:5000);return()=>{active=false;window.clearInterval(timer);};
 },[authUser.token,authUser.id,authUser.display_name]);

  useEffect(()=>{setRecords(old=>{let changed=false;const next=(old['Comandas']||[]).map(r=>{if(r.Estado==='En espera'&&r['Salida cocina en']&&clockTick>=r['Salida cocina en']){changed=true;return {...r,Estado:'Pendiente','Salida cocina en':null};}return r;});return changed?{...old,'Comandas':next}:old;});},[clockTick]);
 function addRecord(e){
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.currentTarget).entries());
  if(!Object.values(data).some(v=>String(v).trim())) return;
  setRecords(old=>({...old,[page]:[{id:Date.now(),...data},...(old[page]||[])]}));
  e.currentTarget.reset();
  setNotice('Registro agregado a '+page+'.');
 }
 function removeRecord(id){setRecords(old=>({...old,[page]:(old[page]||[]).filter(r=>r.id!==id)}));}
 async function reportOrderError(orderId){try{await callRestaurantOperation(authUser.token,{action:'report_error',order_id:orderId});await refreshOrders();setNotice('Error reportado. La orden quedó bloqueada hasta que Gerencia la revise.');}catch(error){setNotice(error.message||'No se pudo reportar el error.');}}
 async function receiveOrderComplete(orderId){try{await callRestaurantOperation(authUser.token,{action:'receive_complete',order_id:orderId});await refreshOrders();setNotice('Recepción completa registrada.');}catch(error){setNotice(error.message||'No se pudo confirmar la recepción.');}}
 function isReviewWindow(order){const deadline=order?._db?.review_deadline_at?new Date(order._db.review_deadline_at).getTime():0;return !!deadline&&!order._db?.error_reported_at&&!order._db?.kitchen_released_at&&clockTick<deadline;}
 function reviewSecondsLeft(order){return Math.max(0,Math.ceil((new Date(order._db.review_deadline_at).getTime()-clockTick)/1000));}
  async function manageOrder(orderId,action){
   const order=[...(records['Comandas']||[]),...(records['Historial de órdenes']||[])].find(r=>r.id===orderId);
   if(!order)return;
   if(action==='Eliminar'){
    if(order._db?.payment_status==='PAID'){setNotice('Esta orden ya está pagada. No se puede cancelar desde Control de órdenes; requiere un proceso de devolución o ajuste autorizado.');return;}
    setRecords(old=>({...old,'Comandas':(old['Comandas']||[]).filter(r=>r.id!==orderId),'Cuentas pendientes':(old['Cuentas pendientes']||[]).filter(r=>r.id!==orderId&&r._order_id!==orderId)}));
    setNotice('Cancelando orden…');
    try{
     const result=await callRestaurantOperation(authUser.token,{action:'cancel_order',order_id:orderId});
     if(!result?.success)throw new Error('El servidor no confirmó la cancelación.');
     await Promise.all([refreshOrders(),refreshOrderHistory(),refreshTables()]);
     setNotice(result.kitchen_notice_required?'Orden cancelada. Cocina debe recibir aviso inmediato porque la comanda ya había sido liberada. El historial se conserva.':'Orden cancelada correctamente. La mesa se actualizó y el historial se conserva.');
    }catch(error){
     await refreshOrders().catch(()=>{});
     await refreshOrderHistory().catch(()=>{});
     setNotice(error.message||'No se pudo cancelar la orden. La operación fue restaurada.');
    }
    return;
   }
   if(action==='Autorizar'){try{await callRestaurantOperation(authUser.token,{action:'authorize_order',order_id:orderId});await refreshOrders();setNotice('Gerencia autorizó la comanda y quedó en cola de cocina.');}catch(error){setNotice(error.message||'No se pudo autorizar la orden.');}return;}
   const updated=window.prompt('Actualiza la observación para cocina:',order.Modificaciones||'');
   if(updated===null)return;
   try{await callRestaurantOperation(authUser.token,{action:'update_order_note',order_id:orderId,kitchen_note:updated});await refreshOrders();setNotice('Observación actualizada y guardada. Si la orden ya salió, gerencia debe comunicar el cambio a cocina.');}catch(error){setNotice(error.message||'No se pudo actualizar la observación.');}
  }
  async function reassignOrder(orderId){const target=window.prompt('Usuario del nuevo camarero (no su contraseña):');if(!target)return;try{const result=await callRestaurantOperation(authUser.token,{action:'reassign_order',order_id:orderId,target_username:target});await Promise.all([refreshOrders(),refreshOrderHistory(),refreshTables()]);setNotice('Orden y mesa reasignadas a '+(result.server_name||target)+'. El cambio quedó guardado y actualizado.');}catch(error){setNotice(error.message||'No se pudo reasignar.');}}
  function updateKitchenStatus(id,status){
  setRecords(old=>{
   const nextRows=(old[page]||[]).map(r=>r.id===id?{...r,'Estado':status}:r);
   let next={...old,[page]:nextRows};
   if(status==='Listo' && page==='Comandas' && !(old['Cuentas pendientes']||[]).some(r=>r['Referencia']===(nextRows.find(r=>r.id===id)?.['Número de orden']||''))){
    const order=nextRows.find(r=>r.id===id);
    next['Cuentas pendientes']=[{id:Date.now(),'Mesa / orden':`${order?.Mesa||'Servicio'} / ${order?.['Número de orden']||''}`,'Cliente':'Por identificar','Monto':'Por calcular','Estado':'Pendiente de cobro','Referencia':order?.['Número de orden']||''},...(old['Cuentas pendientes']||[])];
   }
   return next;
  });
  setNotice(status==='Listo'?'Orden marcada lista. Se creó la cuenta pendiente; el monto queda por calcular hasta cargar los precios oficiales.':'Estado de cocina actualizado: '+status+'.');
 }

 const current=[authUser.username,authUser.role,authUser.display_name];
 const nav=navByRole[role]||['Resumen'];
 const available=useMemo(()=>tables.filter(t=>t.status==='Disponible').sort((a,b)=>a.seats-b.seats),[tables]);
 async function assign(id){
   const t=tables.find(x=>x.id===id);
   if(!t || t.status!=='Disponible') return;
   const target=window.prompt('Escribe el usuario del camarero que recibirá esta mesa:');
   if(!target)return;
   try{await callRestaurantOperation(authUser.token,{action:'assign_table',table_number:String(id),target_username:target,guests:Number(guests)});await refreshTables();setNotice(`Mesa ${id} asignada al camarero ${target} para ${guests} personas.`);}
   catch(error){setNotice(error.message||'No se pudo asignar la mesa.');}
 }
 async function setStatus(id,status){
   if(status!=='Disponible'){setNotice('Este cambio de estado debe registrarse desde el flujo de caja o gerencia.');return;}
   try{await callRestaurantOperation(authUser.token,{action:'release_table',table_number:String(id)});await refreshTables();setNotice(`Mesa ${id} liberada. Ya está disponible para recibir clientes.`);}
   catch(error){setNotice(error.message||'No se pudo liberar la mesa.');}
 }
 const count=s=>tables.filter(t=>t.status===s).length;
 return <TranslateTree language={language}><div className="app">
  <aside className="sidebar">
   <div className="brand"><div className="mark">AG</div><div><b>ASIA GOURMET</b><small>{tr("GESTIÓN RESTAURANTE",language)}</small></div></div><div className="dashboard-languages"><button className={language==="es"?"selected":""} onClick={()=>setLanguage("es")}>🇪🇸 ES</button><button className={language==="en"?"selected":""} onClick={()=>setLanguage("en")}>🇺🇸 EN</button><button className={language==="zh"?"selected":""} onClick={()=>setLanguage("zh")}>🇨🇳 中文</button></div>
   <div className="profile"><div className="avatar">{role.slice(0,1)}</div><div><b>{authUser.display_name||role}</b><small>{user}</small></div></div>
   <button className="staff-logout" type="button" onClick={onLogout}>Cerrar sesión</button>
   <label className="small-label">{tr("MENÚ DE TRABAJO",language)}</label>
   <nav>{nav.map(n=><button className={page===n?'active':''} onClick={()=>setPage(n)} key={n}>{tr(n,language)}</button>)}</nav>
   <div className="sidebar-foot">Sistema de gestión<br/>Accesos del personal</div>
  </aside>
  <main className="main">
   <header><div><span className="eyebrow">{tr("Operaciones",language).toUpperCase()} / {tr(role,language).toUpperCase()}</span><h1>{tr(page,language)}</h1></div><div className="header-right"><span className="live-dot"></span> ASIA GOURMET</div></header>
   <div className="notice">{notice}</div>
   {['Reservaciones y eventos','Facturación electrónica','Seguridad y auditoría','Ingresos y gastos','Órdenes de entrega','Conciliación bancaria','Devoluciones'].includes(page)&&<BusinessPlusModule page={page} authUser={authUser} onNotice={setNotice}/>}
   {page==='Imágenes del lobby'&&['Administrador','Gerencia'].includes(role)&&<LobbyMediaModule authUser={authUser} onNotice={setNotice}/>}
   {page==='Resumen' && <section className="ag-operations-dashboard">
    <div className="ag-dashboard-intro"><div><span className="ag-kicker">ASIA GOURMET · OPERACIONES</span><h2>Centro de operaciones</h2><p>Control general del restaurante en tiempo real.</p></div><div className="ag-dashboard-status"><i/> SISTEMA OPERATIVO</div></div>
    <div className="ag-ops-stats">
      <article className="ag-ops-stat available"><span className="ag-stat-icon">✓</span><div><small>Mesas disponibles</small><strong>{count('Disponible')}</strong><em>Listas para recibir clientes</em></div></article>
      <article className="ag-ops-stat occupied"><span className="ag-stat-icon">●</span><div><small>Mesas ocupadas</small><strong>{count('Ocupada')}</strong><em>En servicio actualmente</em></div></article>
    </div>
    <div className="ag-ops-section-head"><div><span>GESTIÓN DEL RESTAURANTE</span><h3>Accesos operativos</h3><p>Selecciona un área para entrar directamente a su panel.</p></div><b>06 MÓDULOS</b></div>
    <div className="ag-ops-grid">{[
      {name:'Recepción y mesas',page:'Mesas',icon:'▦',desc:'Mapa del salón y control de mesas',tone:'red'},
      {name:'Comandas de cocina',page:'Comandas',icon:'♨',desc:'Órdenes y seguimiento de cocina',tone:'gold'},
      {name:'Caja y cobros',page:'Caja',icon:'＄',desc:'Cuentas, pagos y cierres',tone:'green'},
      {name:'Personal y turnos',page:'Personal',icon:'♙',desc:'Equipo, asistencia y horarios',tone:'blue'},
      {name:'Inventario',page:'Inventario',icon:'▤',desc:'Existencias y movimientos',tone:'gold'},
      {name:'Menú digital QR',page:'Menú QR',icon:'▦',desc:'Carta digital y acceso QR',tone:'red'}
    ].map((item,i)=><button type="button" className={'ag-ops-card '+item.tone} key={item.name} onClick={()=>setPage(item.page)}><span className="ag-ops-card-index">0{i+1}</span><span className="ag-ops-card-icon">{item.icon}</span><span className="ag-ops-card-copy"><b>{item.name}</b><small>{item.desc}</small></span><span className="ag-ops-card-arrow">↗</span></button>)}</div>
    <div className="ag-dashboard-footer"><span><i/> Panel administrativo</span><span>ASIA GOURMET · PLATAFORMA DE GESTIÓN</span></div>
   </section>}
   {(page==='Mesas'||page==='Mis mesas'||page==='Mesas pendientes'||page==='En limpieza') && <section className="panel"><div className="panel-head"><div><h2>Mapa de mesas · salón principal</h2><p>{mapEditMode?'Arrastra los elementos para moverlos; selecciónalos y usa Agrandar o Reducir para cambiar su tamaño.':'Distribución visual del salón con zonas, pasillos, mesas y capacidad. Selecciona una mesa para consultar su estado.'}</p></div><div className="ag-map-tools">{mapEditMode&&<><span className="ag-map-size-label">{selectedMapItem?(selectedMapItem.startsWith('table:')?'Mesa '+selectedMapItem.slice(6):selectedMapItem.replace('object:','').replaceAll('-',' ')):'Selecciona un elemento'}</span><button type="button" className="secondary" disabled={!selectedMapItem} onClick={()=>resizeSelectedMapItem(-.1)}>− Reducir</button><button type="button" className="secondary" disabled={!selectedMapItem} onClick={()=>resizeSelectedMapItem(.1)}>＋ Agrandar</button><button type="button" className="secondary" disabled={!selectedMapItem} onClick={()=>setMapItemScales(current=>({...current,[selectedMapItem]:1}))}>Tamaño normal</button><button type="button" className="secondary" onClick={()=>{setTablePositions(DEFAULT_TABLE_POSITIONS);setFloorObjectPositions({});setMapItemScales({});setSelectedMapItem(null)}}>Restablecer mapa</button></>}<button type="button" className="primary" onClick={()=>{setMapEditMode(value=>!value);setSelectedMapItem(null)}}>{mapEditMode?'Guardar distribución':'Editar distribución'}</button></div></div>

    <div className="floorplan ag-real-floorplan">
      <div className="ag-floor-heading"><span>ASIA GOURMET</span><b>Mapa de Mesas</b><em>Seleccione una mesa</em></div>
      <div className={"ag-floor-room "+(mapEditMode?"ag-map-editing":"")} onDragOver={event=>{if(mapEditMode)event.preventDefault()}} onDrop={dropTableOnMap}>
       <div {...floorObjectProps('restroom')} className="ag-floor-restroom">🚻<b>BAÑOS</b></div><div {...floorObjectProps('column-one')} className="ag-floor-column ag-column-one">COLUMNA</div><div {...floorObjectProps('column-two')} className="ag-floor-column ag-column-two">COLUMNA</div><div {...floorObjectProps('waiting-bench')} className="ag-waiting-bench"><b>ESPERA</b><span>3 personas</span><div>{[1,2,3].map(n=><i key={n}/>)}</div></div>
       <div {...floorObjectProps('bar')} className="ag-floor-bar"><b>BAR ASIA</b><span>Servicio de bebidas</span><div className="ag-bar-stools">{Array.from({length:4},(_,i)=><i key={i}/>)}</div></div>
       <div {...floorObjectProps('kitchen')} className="ag-floor-kitchen">COCINA · SOLO PERSONAL</div>
       <div {...floorObjectProps('aisle')} className="ag-floor-aisle-label">PASILLO PRINCIPAL</div>
       <div {...floorObjectProps('divider-l')} className="ag-l-divider"><span>DIVISIÓN EN L</span></div>
       <div {...floorObjectProps('entrance')} className="ag-floor-entrance">ENTRADA PRINCIPAL</div>
       <div {...floorObjectProps('bath-door')} className="ag-floor-door ag-bath-door" aria-label="Puerta del baño"><i/></div>
       <div {...floorObjectProps('main-door')} className="ag-floor-door ag-main-door" aria-label="Puerta principal"><i/><i/></div>
       <div {...floorObjectProps('hall-door')} className="ag-floor-door ag-hall-door" aria-label="Puerta del pasillo"><i/></div>
       {tables.filter(t=>t.id<=17).map(t=>{
        const layout=TABLE_LAYOUT.find(x=>x.id===t.id)||{seats:t.seats||2,shape:'SQUARE'};
        const occupied=t.status==='Ocupada';
        return <article draggable={mapEditMode} onDragStart={event=>{if(mapEditMode){event.dataTransfer.effectAllowed='move';setDraggingTable(t.id)}}} onDragEnd={()=>setDraggingTable(null)} style={{...(tablePositions[t.id]?{left:tablePositions[t.id].x+'%',top:tablePositions[t.id].y+'%'}:{}),...mapItemScaleStyle('table:'+t.id)}} onClick={event=>{if(mapEditMode){event.preventDefault();setSelectedMapItem('table:'+t.id)}}} data-map-selected={selectedMapItem==='table:'+t.id?'true':undefined} className={'ag-floor-table ag-table-'+t.id+(mapEditMode?' ag-draggable-table':'')} key={t.id}>
         <button type="button" className={'ag-table-top '+(layout.shape==='ROUND'?'round':'square')+' '+(occupied?'occupied':t.status==='Pagada'?'paid':'available')} aria-label={'Seleccionar mesa '+t.id+', capacidad '+layout.seats+' personas, '+(layout.shape==='ROUND'?'redonda':'cuadrada')+', '+t.status} title={'Mesa '+t.id+' · '+layout.seats+' personas'} onClick={()=>{if(!mapEditMode)openTableOrder({...t,seats:layout.seats,shape:layout.shape})}}>
          <span className="ag-chair-ring" aria-hidden="true">{Array.from({length:layout.seats},(_,i)=><i key={i} style={{'--chair-angle':(360/layout.seats)*i+'deg'}}/>)}</span>
          <b>{t.id}</b><small>{layout.seats} pers.</small>
         </button>
         <div className="ag-table-caption"><b>Mesa {t.id}</b><span>{layout.shape==='ROUND'?'Redonda':'Cuadrada'} · {layout.seats} sillas</span><em>{t.status}</em></div>
         {['Ocupada','Pagada'].includes(t.status)&&(String(t.server)===String(authUser.id)||(!t.server&&t.status==='Pagada'&&role==='Camarero')||['Administrador','Gerencia'].includes(role))&&<button type="button" className="ag-release-table" onClick={()=>setStatus(t.id,'Disponible')}>Liberar mesa</button>}
        </article>;
       })}
      </div>
      <div className="ag-floor-footer"><span><i className="free"/> Mesa disponible</span><span><i className="busy"/> Mesa ocupada</span><span>◯ Redonda</span><span>▢ Cuadrada</span><b>Capacidad total: 83 personas</b></div>
     </div></section>}
   {page==='Cuentas bancarias'&&<section className="panel bank-panel"><div className="panel-head"><div><span className="tag">PAGOS POR TRANSFERENCIA</span><h2>Cuentas para realizar pagos</h2><p>Información bancaria para transferencias. Solo el administrador puede agregar o eliminar cuentas.</p></div><strong className="module-count">{bankAccounts.filter(a=>a.active).length} cuentas activas</strong></div>{role==='Administrador'&&<form className="bank-form" onSubmit={saveBankAccount}><label>Banco<input value={accountForm.bank} onChange={e=>setAccountForm({...accountForm,bank:e.target.value})} placeholder="Nombre del banco" required/></label><label>Titular<input value={accountForm.holder} onChange={e=>setAccountForm({...accountForm,holder:e.target.value})} placeholder="Nombre del titular" required/></label><label>Número de cuenta<input value={accountForm.account} onChange={e=>setAccountForm({...accountForm,account:e.target.value})} placeholder="Número de cuenta" required/></label><label>Tipo<select value={accountForm.type} onChange={e=>setAccountForm({...accountForm,type:e.target.value})}><option>Ahorro</option><option>Corriente</option></select></label><label>Moneda<select value={accountForm.currency} onChange={e=>setAccountForm({...accountForm,currency:e.target.value})}><option value="DOP">Pesos dominicanos (DOP)</option><option value="USD">Dólares (USD)</option></select></label><button className="primary" type="submit">+ Agregar cuenta</button></form>}<div className="bank-cards">{bankAccounts.filter(a=>role==='Administrador'||a.active).map(a=><article className="bank-card" key={a.id}><div className="bank-card-top"><span className="bank-chip">TRANSFERENCIA</span>{role==='Administrador'&&<button type="button" className="bank-remove" onClick={()=>deleteBankAccount(a.id)}>Eliminar</button>}</div><h3>{a.bank}</h3><small>{a.type} · {a.currency}</small><div className="bank-number">{a.account}</div><div className="bank-holder">A nombre de <b>{a.holder}</b></div></article>)}</div><p className="module-warning">Las cuentas activas se guardan en el servidor y se mostrarán en el pago de pedidos para llevar. Verifica los datos antes de activar una cuenta para clientes.</p></section>}
   {page==='Órdenes'&&['Administrador','Gerencia','Camarero'].includes(role)&&<section className="panel order-control"><div className="panel-head"><div><h2>Órdenes enviadas</h2><p>{role==='Camarero'?'Consulta tus órdenes, solicita revisión y confirma lo recibido.':'Consulta todas las órdenes registradas.'}</p></div><button className="primary" onClick={()=>refreshOrders().then(()=>setNotice('Órdenes actualizadas.')).catch(error=>setNotice(error.message||'No se pudieron actualizar las órdenes.'))}>Actualizar</button></div>{(records['Comandas']||[]).filter(r=>role!=='Camarero'||String(r['Camarero ID'])===String(authUser.id)).length===0?<p>No hay órdenes para mostrar.</p>:(records['Comandas']||[]).filter(r=>role!=='Camarero'||String(r['Camarero ID'])===String(authUser.id)).map(r=><article className="order-control-card" key={r.id}><div><b>{r['Número de orden']} · {r.Mesa}</b><span>{r.Platos||'Sin detalle de productos'}</span><small>Camarero: {r.Camarero||r['Camarero ID']||'No asignado'} · {r.Hora}</small>{r.Modificaciones&&<small>Nota: {r.Modificaciones}</small>}</div><strong>{r._db?.error_reported_at?'BLOQUEADA · ESPERANDO A GERENCIA':isReviewWindow(r)?'EN REVISIÓN · '+reviewSecondsLeft(r)+' SEGUNDOS':r._db?.kitchen_released_at?'LIBERADA A COCINA':r._db?.review_deadline_at?'ESPERANDO LIBERACIÓN AUTOMÁTICA':r.Estado}</strong>{role==='Camarero'&&isReviewWindow(r)&&<button className="report-error-button" onClick={()=>reportOrderError(r.id)}>SOLICITAR REVISIÓN A GERENCIA</button>}{role==='Camarero'&&r._db?.error_reported_at&&<span className="kitchen-complete">Solicitud enviada · Gerencia debe revisar esta orden</span>}{role==='Camarero'&&r._db?.kitchen_released_at&&!r._db?.received_complete_at&&<button className="primary" onClick={()=>receiveOrderComplete(r.id)}>RECIBÍ COMPLETA · {r.Mesa}</button>}{role==='Camarero'&&r._db?.received_complete_at&&<span className="kitchen-complete">✓ RECIBIDA COMPLETA · {r.Mesa}</span>}{role==='Camarero'&&r._db?.service_type==='SALON'&&!r._db?.parent_order_id&&r._db?.payment_status==='UNPAID'&&!r._db?.bill_requested_at&&<button className="primary" onClick={()=>requestBill(r.id)}>SOLICITAR CUENTA</button>}{role==='Camarero'&&r._db?.bill_requested_at&&<span className="kitchen-complete">CUENTA SOLICITADA A CAJA</span>}</article>)}</section>}
   {page==='Control de órdenes'&&['Administrador','Gerencia'].includes(role)&&<section className="panel order-control"><div className="panel-head"><div><h2>Control de órdenes</h2><p>Historial completo de órdenes reales, desde su registro hasta la entrega o cancelación.</p></div><button className="primary" onClick={()=>refreshOrderHistory().then(()=>setNotice('Historial de órdenes actualizado.')).catch(error=>setNotice(error.message))}>Actualizar</button></div>{(records['Historial de órdenes']||[]).length===0?<p>No hay órdenes registradas.</p>:(records['Historial de órdenes']||[]).map(r=><article className="order-control-card" key={r.id}><div><b>{r['Número de orden']} · {r.Mesa}</b><span>Nombre: {r._db?.customer_name||r.Camarero||r['Camarero ID']||'No identificado'}</span><small>Descripción: {r['Número de orden']} · {r.Mesa} · {r.Platos||'Sin productos registrados'}</small><small>Fecha: {r._db?.created_at?new Date(r._db.created_at).toLocaleString('es-DO'):'—'}</small><details><summary>Consultar detalle completo</summary><p><b>Productos:</b> {r.Platos||'—'}</p><p><b>Notas:</b> {r.Modificaciones||'Sin notas'}</p><p><b>Camarero:</b> {r.Camarero||'No asignado'}</p><p><b>Servicio:</b> {r.Servicio||'—'}</p><p><b>Subtotal:</b> RD$ {Number(r._db?.subtotal||0).toLocaleString('es-DO')}</p><p><b>Total:</b> RD$ {Number(r._db?.total||0).toLocaleString('es-DO')}</p><p><b>Estado de pago:</b> {r._db?.payment_status||'—'}</p></details></div><strong>{r.Estado}</strong><div className="order-control-actions">{r._db?.payment_status!=='PAID'&&!['Cancelada','Entregada'].includes(r.Estado)&&<><button onClick={()=>manageOrder(r.id,'Editar')}>Editar nota</button><button onClick={()=>reassignOrder(r.id)}>Cambiar camarero</button></>}{r.Estado==='Revisión gerencial'&&r._db?.payment_status!=='PAID'&&<button onClick={()=>manageOrder(r.id,'Autorizar')}>AUTORIZAR Y ENVIAR A COCINA</button>}{r._db?.payment_status!=='PAID'&&!['Cancelada','Entregada'].includes(r.Estado)&&<button onClick={()=>manageOrder(r.id,'Eliminar')}>Cancelar orden</button>}</div></article>)}</section>}
   {page==='Mis cuentas'&&role==='Camarero'&&<section className="panel"><h2>Mis cuentas y órdenes</h2><p>Confirma la recepción completa de las comandas y solicita la precuenta cuando el cliente la pida.</p>{(records['Comandas']||[]).filter(r=>String(r['Camarero ID'])===String(authUser.id)).map(r=><article className="order-control-card" key={r.id}><div><b>{r['Número de orden']} · {r.Mesa}</b><span>{r.Platos}</span>{r._db?.is_separate_bill&&<small>Cuenta separada · Cliente: {r._db?.customer_name||'Sin nombre'}</small>}</div><strong>{r.Estado==='En espera'? `Quedan ${Math.max(0,Math.ceil(((r['Salida cocina en']||clockTick)-clockTick)/1000))} s`:r.Estado}</strong>{r.Estado==='En espera'&&clockTick<(r['Salida cocina en']||0)&&<button className="report-error-button" onClick={()=>reportOrderError(r.id)}>REPORTAR ERROR</button>}{r._db?.kitchen_released_at&&!r._db?.received_complete_at&&<button className="primary" onClick={()=>receiveOrderComplete(r.id)}>RECIBIDO COMPLETO</button>}{r._db?.received_complete_at&&<span className="kitchen-complete">✓ RECEPCIÓN CONFIRMADA · {r.Mesa}</span>}</article>)}<h3>Cuentas abiertas</h3>{(records['Cuentas pendientes']||[]).map(account=><article className="order-control-card" key={'bill-'+account.id}><div><b>{account['Mesa / orden']}</b><span>{account.TipoCuenta||account['Tipo cuenta']} · {account.Referencia}</span>{account.isSeparateBill&&<small>Cliente: {account.Cliente}</small>}<small>{(account.Items||[]).map(item=>item.quantity+' × '+item.product_name).join(' · ')}</small></div>{account.billRequestedAt?<strong className="kitchen-complete">CUENTA SOLICITADA · CAJA NOTIFICADA</strong>:<button className="primary" onClick={()=>requestBill(account.id)}>SOLICITAR CUENTA</button>}</article>)}</section>}
   {page==='Caja'&&<section className="panel cash-screen"><div className="cash-screen-top"><div><span className="tag">TERMINAL DE CAJA · ASIA GOURMET</span><h2>{tr("Centro de cobros",language)}</h2><p>{tr("Consulta las cuentas pendientes, selecciona el método de pago y registra el cobro.",language)}</p></div><div className="cash-clock"><span>CAJA</span><b>CAJA OPERATIVA</b></div></div><section className="cash-shift-panel">
 {cashShift?<><div className="cash-shift-heading"><div><span className="tag">JORNADA ACTIVA</span><h3>Caja recibida y control del turno</h3><p>Abierta por {cashShift.payload?.opened_by||'Personal de caja'} · {new Date(cashShift.payload?.started_at||cashShift.created_at).toLocaleString('es-DO')}</p></div><span className="cash-shift-status">ABIERTA</span></div>
 <div className="cash-shift-metrics"><article><small>EFECTIVO RECIBIDO AL INICIO</small><strong>RD$ {Number(cashShift.payload?.opening_cash||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong><span>Entregó: {cashShift.payload?.received_from||'No indicado'}</span></article><article><small>GASTOS DE CAJA CHICA</small><strong>RD$ {cashShiftExpenses.reduce((n,x)=>n+Number(x.payload?.amount||0),0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong><span>{cashShiftExpenses.length} gastos registrados</span></article></div>
 <div className="cash-shift-columns"><form className="petty-cash-form" onSubmit={recordPettyCashExpense}><h4>Registrar gasto de caja chica</h4><p>Todo gasto reduce el efectivo esperado al cierre.</p><label>Concepto<input value={pettyCashForm.concept} onChange={e=>setPettyCashForm(v=>({...v,concept:e.target.value}))} placeholder="Ej. compra urgente de hielo" required/></label><div className="cash-form-row"><label>Categoría<select value={pettyCashForm.category} onChange={e=>setPettyCashForm(v=>({...v,category:e.target.value}))}><option>Compras menores</option><option>Transporte</option><option>Limpieza</option><option>Mantenimiento</option><option>Otros</option></select></label><label>Monto (RD$)<input type="number" min="0.01" step="0.01" value={pettyCashForm.amount} onChange={e=>setPettyCashForm(v=>({...v,amount:e.target.value}))} placeholder="0.00" required/></label></div><label>Factura o referencia (opcional)<input value={pettyCashForm.receipt} onChange={e=>setPettyCashForm(v=>({...v,receipt:e.target.value}))} placeholder="No. de recibo"/></label><button className="primary" type="submit" disabled={cashShiftBusy}>Guardar gasto</button></form>
 <div className="petty-cash-list"><h4>Gastos registrados en este turno</h4>{cashShiftExpenses.length?cashShiftExpenses.map(x=><article key={x.id}><div><b>{x.payload?.concept}</b><small>{x.payload?.category} · {x.payload?.spent_by} · {new Date(x.created_at).toLocaleTimeString('es-DO')}</small></div><strong>− RD$ {Number(x.payload?.amount||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></article>):<p>Aún no hay gastos registrados.</p>}</div></div>
 <form className="cash-shift-close-form" onSubmit={closeCashShift}><div><h4>Cerrar turno y entregar la caja</h4><p>Cuenta el efectivo físicamente antes de cerrar. El sistema calculará las ventas en efectivo menos los gastos.</p></div><label>Efectivo contado (RD$)<input type="number" min="0" step="0.01" value={cashShiftCounted} onChange={e=>setCashShiftCounted(e.target.value)} placeholder="Monto contado" required/></label><label>Entrego la caja a<input value={cashDeliveredTo} onChange={e=>setCashDeliveredTo(e.target.value)} placeholder="Nombre de quien recibe" required/></label><button className="cash-charge" type="submit" disabled={cashShiftBusy}>Cerrar y registrar entrega</button></form></>:<form className="cash-shift-open-form" onSubmit={startCashShift}><div><span className="tag">APERTURA DE TURNO</span><h3>Recibir caja e iniciar jornada</h3><p>Antes de cobrar, cuenta el efectivo que recibes y registra quién te entrega la caja. No se puede abrir otro turno mientras exista uno activo.</p></div><label>Recibí en efectivo (RD$)<input type="number" min="0" step="0.01" value={cashOpeningAmount} onChange={e=>setCashOpeningAmount(e.target.value)} placeholder="Ej. 5000.00" required/></label><label>Recibí la caja de<input value={cashReceivedFrom} onChange={e=>setCashReceivedFrom(e.target.value)} placeholder="Nombre de quien entrega" required/></label><button className="primary" type="submit" disabled={cashShiftBusy}>Confirmar recepción e iniciar caja</button></form>}
 {cashShiftHistory.length>0&&<details className="cash-shift-history"><summary>Ver historial de turnos de caja</summary>{cashShiftHistory.slice(0,8).map(x=><article key={x.id}><b>{x.payload?.opened_by} · {new Date(x.payload?.started_at||x.created_at).toLocaleString('es-DO')}</b><span>Recibió: RD$ {Number(x.payload?.opening_cash||0).toLocaleString('es-DO')} · Entregó a: {x.payload?.delivered_to||'—'}</span>{x.payload?.status==='CLOSED'&&<strong>Contado: RD$ {Number(x.payload?.cash_counted||0).toLocaleString('es-DO')} · Diferencia: RD$ {Number(x.payload?.cash_difference||0).toLocaleString('es-DO')}</strong>}</article>)}</details>}
 </section><div className="cash-summary"><article><small>{tr("Cuentas por cobrar",language)}</small><strong>{(records['Cuentas pendientes']||[]).filter(x=>!String(x.Estado||'').toLowerCase().includes('pagad')).length}</strong></article><article><small>{tr("Pagos registrados",language)}</small><strong>{salesTotals.count||0}</strong></article><article><small>{tr("Total pendiente calculable",language)}</small><strong>RD$ {(records['Cuentas pendientes']||[]).filter(x=>!String(x.Estado||'').toLowerCase().includes('pagad')).reduce((n,x)=>n+(Number(x.Total)||Number(String(x.Monto||'').replace(/[^0-9.]/g,''))||0),0).toLocaleString('es-DO')}</strong></article></div><div className="cash-workspace"><div className="cash-pending"><div className="cash-section-head"><h3><span>01</span> Cuentas pendientes</h3><b>{(records['Cuentas pendientes']||[]).filter(x=>!String(x.Estado||'').toLowerCase().includes('pagad')).length} abiertas</b></div>{(records['Cuentas pendientes']||[]).filter(x=>!String(x.Estado||'').toLowerCase().includes('pagad')).map(account=><article className="cash-ticket" key={account.id}><div><b>{account['Mesa / orden']||'Cuenta'}</b><small>{account.Cliente||'Cliente por identificar'} · {account.Referencia||'Sin referencia'}</small></div><strong>{account.Monto||'Por calcular'}</strong><span className="cash-pending-state">PENDIENTE</span><div className="cash-ticket-detail">{(account.Items||[]).map((item,i)=><div key={i}><span>{item.quantity} × {item.product_name}<small className="cash-item-unit">RD$ {Number(item.unit_price||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})} c/u</small></span><b>RD$ {Number(item.line_total||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</b></div>)}<p>Subtotal: RD$ {Number(account.Total||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</p><p>ITBIS: RD$ {Number(account.ITBIS||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</p><p>Propina legal: RD$ {Number(account['Propina legal']||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</p><strong>TOTAL: RD$ {Number(account['Total con cargos']||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></div><label className="cash-received-inline fiscal-invoice-toggle"><input type="checkbox" checked={!!fiscalInvoiceByOrder[account.id]?.requested} onChange={e=>setFiscalInvoiceByOrder(old=>({...old,[account.id]:{...(old[account.id]||{}),requested:e.target.checked}}))}/> Solicitar comprobante fiscal / factura electrónica</label>{fiscalInvoiceByOrder[account.id]?.requested&&<div className="cash-received-inline fiscal-invoice-fields"><label>Razón social / nombre del cliente<input value={fiscalInvoiceByOrder[account.id]?.legal_name||''} onChange={e=>setFiscalInvoiceByOrder(old=>({...old,[account.id]:{...(old[account.id]||{}),legal_name:e.target.value}}))} placeholder="Nombre o razón social" required/></label><div className="cash-form-row"><label>Tipo de identificación<select value={fiscalInvoiceByOrder[account.id]?.id_type||'RNC'} onChange={e=>setFiscalInvoiceByOrder(old=>({...old,[account.id]:{...(old[account.id]||{}),id_type:e.target.value,id_number:''}}))}><option value="RNC">RNC</option><option value="CEDULA">Cédula</option></select></label><label>{fiscalInvoiceByOrder[account.id]?.id_type==='CEDULA'?'Número de cédula':'Número de RNC'}<input value={fiscalInvoiceByOrder[account.id]?.id_number||''} onChange={e=>setFiscalInvoiceByOrder(old=>({...old,[account.id]:{...(old[account.id]||{}),id_number:e.target.value.replace(/[^0-9-]/g,'')}}))} inputMode="numeric" placeholder={fiscalInvoiceByOrder[account.id]?.id_type==='CEDULA'?'000-0000000-0':'000000000'} required/></label></div><button type="button" className="cash-charge" disabled={!!rncLookupByOrder[account.id]?.loading||fiscalInvoiceByOrder[account.id]?.id_type==='CEDULA'} onClick={()=>lookupCashRnc(account.id)}>{rncLookupByOrder[account.id]?.loading?'Buscando…':'Buscar en registro DGII'}</button>{rncLookupByOrder[account.id]?.error&&<small role="alert">{rncLookupByOrder[account.id].error}</small>}{(rncLookupByOrder[account.id]?.results||[]).map(item=><button type="button" className="cash-charge" key={item.rnc} onClick={()=>selectCashRnc(account.id,item)}>{item.legal_name} · RNC {item.rnc} · {item.status||'Estado no informado'}</button>)}{rncLookupByOrder[account.id]?.source_updated_at&&<small>Listado DGII actualizado: {new Date(rncLookupByOrder[account.id].source_updated_at).toLocaleDateString('es-DO')}</small>}<small>RNC: 9 dígitos · Cédula: 11 dígitos. El listado es descargable de DGII y puede no reflejar cambios recientes. La solicitud quedará pendiente para facturación electrónica.</small></div>}{cashMethod==='Efectivo'&&<label className="cash-received-inline">Efectivo recibido (RD$)<input type="number" min="0" step="0.01" value={cashReceivedByOrder[account.id]??''} onChange={e=>setCashReceivedByOrder(old=>({...old,[account.id]:e.target.value}))} placeholder="Monto entregado por el cliente"/><small>Cambio: RD$ {Math.max(0,Number(cashReceivedByOrder[account.id]||0)-Number(account['Total con cargos']||0)).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</small></label>}<button type="button" className="cash-charge" onClick={()=>printAccountReceipt(account,false)}>Imprimir cuenta detallada</button><button type="button" className="cash-charge" disabled={!Number(account['Total con cargos'])} onClick={()=>registerCashPayment(account)}>{tr("Registrar cobro",language)}</button></article>)}{!(records['Cuentas pendientes']||[]).some(x=>!String(x.Estado||'').toLowerCase().includes('pagad'))&&<p className="cash-empty">No hay cuentas pendientes de cobro.</p>}</div><aside className="cash-payment"><span className="cash-payment-icon">₱</span><h3>{tr("Registrar pago",language)}</h3><p>{tr("Selecciona el método que se utilizará al cobrar una cuenta.",language)}</p><label>{tr("Método de pago",language)}<select value={cashMethod} onChange={e=>setCashMethod(e.target.value)}><option value="Efectivo">{tr("Efectivo",language)}</option><option value="Tarjeta">{tr("Tarjeta",language)}</option><option value="Transferencia">{tr("Transferencia",language)}</option><option value="Depósito">{tr("Depósito",language)}</option></select></label>{['Transferencia','Depósito'].includes(cashMethod)&&<label>Cuenta bancaria donde se recibió<select value={selectedBankAccountId} onChange={e=>setSelectedBankAccountId(e.target.value)}><option value="">Selecciona banco y cuenta</option>{bankAccounts.filter(a=>a.active!==false).map(a=><option key={a.id} value={a.id}>{a.bank} · {a.account} · {a.holder} ({a.currency||'DOP'})</option>)}</select>{bankAccounts.filter(a=>a.active!==false).length===0&&<small>No hay cuentas bancarias activas. Administración debe registrar una en Cuentas bancarias.</small>}</label>}<div className="cash-methods"><span>EFECTIVO</span><span>TARJETA</span><span>TRANSFERENCIA</span></div>{cashMethod==='Efectivo'&&<small>El monto recibido y el cambio se registran dentro de cada cuenta pendiente, para evitar confundir pagos de mesas distintas.</small>}<small>Los cobros se guardan en el historial contable del servidor.</small></aside></div></section>}
   {page==='Caja'&&['Administrador','Gerencia','Caja'].includes(role)&&<section className="panel order-control"><div className="panel-head"><div><span className="tag">PEDIDOS PARA LLEVAR</span><h2>Validación de transferencias y entregas</h2><p>Solo los pagos aprobados se liberan a cocina.</p></div><button className="primary" onClick={()=>refreshTakeawayOrders()}>Actualizar</button></div>{takeawayOrders.length===0?<p>Pulsa Actualizar para cargar los pedidos para llevar.</p>:takeawayOrders.map(o=><article className="order-control-card" key={o.id}><div><b>{o.order_number} · {o.customer_name}</b><span>{o.service_type==='DELIVERY'?'ENTREGA A DOMICILIO':'PARA RECOGER'} · {o.customer_phone}</span>{o.service_type==='DELIVERY'&&<span>Dirección: {o.delivery_address||'Pendiente de dirección'}</span>}<span>{o.items.map(i=>i.quantity+' × '+i.product_name).join(' · ')}</span><small>Subtotal RD$ {Number(o.subtotal).toLocaleString('es-DO')} · {new Date(o.created_at).toLocaleString('es-DO')}</small><strong>Estado: {o.takeaway_status}</strong>{o.proof_url&&<p><a href={o.proof_url} target="_blank" rel="noreferrer">Ver comprobante (enlace privado temporal)</a></p>}</div>{o.takeaway_status==='PROOF_SUBMITTED'&&<div className="order-control-actions"><button className="primary" onClick={()=>reviewTakeawayPayment(o.id,'APPROVE')}>Confirmar pago y enviar a cocina</button><button onClick={()=>reviewTakeawayPayment(o.id,'REJECT')}>Rechazar comprobante</button></div>}{o.takeaway_status==='READY_FOR_PICKUP'&&<button className="primary" onClick={()=>markTakeawayPickedUp(o.id)}>Registrar entrega al cliente</button>}</article>)}</section>}
    {page==='Desempeño de camareros'&&['Administrador','Gerencia'].includes(role)&&<section className="panel accounting-panel"><div className="panel-head"><div><span className="tag">INDICADORES REALES · ÓRDENES PAGADAS</span><h2>Desempeño de camareros</h2><p>Comparación estadística de ventas cobradas, órdenes atendidas y ticket promedio. Las órdenes anuladas y los registros no operativos no se incluyen.</p></div><button className="primary" onClick={()=>refreshSalesLedger().catch(error=>setNotice(error.message))}>Actualizar estadísticas</button></div><div className="accounting-filters"><label>Desde<input type="date" value={ledgerFrom} onChange={e=>setLedgerFrom(e.target.value)}/></label><label>Hasta<input type="date" value={ledgerTo} onChange={e=>setLedgerTo(e.target.value)}/></label></div><div className="cash-summary server-performance-summary"><article><small>Ventas cobradas del equipo</small><strong>RD$ {serverPerformance.reduce((n,x)=>n+x.sales,0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></article><article><small>Órdenes pagadas</small><strong>{serverPerformance.reduce((n,x)=>n+x.orders,0)}</strong></article><article><small>Camareros con ventas</small><strong>{serverPerformance.filter(x=>x.server!=='Sin asignar').length}</strong></article></div>{serverPerformance.length===0?<div className="module-empty"><b>No hay ventas cobradas en este período</b><span>Selecciona otro rango de fechas o actualiza las estadísticas.</span></div>:<><div className="accounting-breakdown"><div><h3>Ranking por ventas</h3>{serverPerformance.map((x,i)=><p key={x.server}><b>{i+1}. {x.server}</b><span>RD$ {x.sales.toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</span></p>)}</div><div><h3>Ranking por cantidad de órdenes</h3>{[...serverPerformance].sort((a,b)=>b.orders-a.orders).map((x,i)=><p key={x.server}><b>{i+1}. {x.server}</b><span>{x.orders} órdenes</span></p>)}</div><div><h3>Promedio por orden</h3>{[...serverPerformance].sort((a,b)=>b.average-a.average).map((x,i)=><p key={x.server}><b>{i+1}. {x.server}</b><span>RD$ {x.average.toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</span></p>)}</div></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Posición</th><th>Camarero</th><th>Órdenes pagadas</th><th>Ventas cobradas</th><th>Promedio por orden</th><th>Comparación con promedio del equipo</th></tr></thead><tbody>{serverPerformance.map((x,i)=>{const teamAverage=serverPerformance.reduce((n,v)=>n+v.sales,0)/Math.max(1,serverPerformance.length);const delta=teamAverage?((x.sales-teamAverage)/teamAverage)*100:0;return <tr key={x.server}><td>{i+1}</td><td><b>{x.server}</b></td><td>{x.orders}</td><td>RD$ {x.sales.toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</td><td>RD$ {x.average.toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</td><td><strong>{delta>=0?'+' : ''}{delta.toFixed(1)}%</strong> {delta>=0?'Sobre':'Bajo'} el promedio</td></tr>;})}</tbody></table></div></>}<p className="module-warning">La comparación refleja resultados de ventas, no una calificación definitiva del trabajador. Para medir productividad por hora o por turno habrá que cruzar estos datos con asistencia y turnos completados.</p></section>}
    {['Ventas y contabilidad','Cierre de caja','Reportes'].includes(page)&&['Administrador','Gerencia','Caja','Contabilidad'].includes(role)&&<section className="panel accounting-panel"><div className="panel-head"><div><span className="tag">VENTAS COBRADAS · REGISTRO PERMANENTE</span><h2>{page==='Cierre de caja'?'Cuadre y cierre de caja':page==='Reportes'?'Reportes de ventas':'Historial de ventas y contabilidad'}</h2><p>Solo incluye pagos confirmados. Las órdenes cobradas dejan de aparecer en las pantallas operativas y permanecen aquí para consulta y auditoría.</p></div><button className="primary" onClick={()=>refreshSalesLedger().catch(error=>setNotice(error.message))}>Actualizar registros</button></div><div className="accounting-filters"><label>Desde<input type="date" value={ledgerFrom} onChange={e=>setLedgerFrom(e.target.value)}/></label><label>Hasta<input type="date" value={ledgerTo} onChange={e=>setLedgerTo(e.target.value)}/></label></div><div className="cash-summary"><article><small>Total cobrado</small><strong>RD$ {Number(salesTotals.total||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></article><article><small>Pagos registrados</small><strong>{salesTotals.count||0}</strong></article><article><small>Efectivo</small><strong>RD$ {Number(salesTotals.by_method?.CASH||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></article></div><div className="accounting-breakdown"><div><h3>Ventas por método de pago</h3>{Object.entries(salesTotals.by_method||{}).map(([method,total])=><p key={method}><b>{{CASH:'Efectivo',CARD:'Tarjeta',TRANSFER:'Transferencia',DEPOSIT:'Depósito'}[method]||method}</b><span>RD$ {Number(total).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</span></p>)}</div><div><h3>Ventas por cajero</h3>{Object.entries(salesTotals.by_cashier||{}).map(([cashier,total])=><p key={cashier}><b>{cashier}</b><span>RD$ {Number(total).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</span></p>)}</div><div><h3>Ventas por camarero</h3>{Object.entries(salesTotals.by_server||{}).map(([server,total])=><p key={server}><b>{server}</b><span>RD$ {Number(total).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</span></p>)}</div></div>{page==='Cierre de caja'&&<div className="cash-close-box"><h3>Cuadre de efectivo</h3><p>Efectivo esperado según los pagos registrados: <b>RD$ {Number(salesTotals.by_method?.CASH||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</b></p><label>Efectivo contado físicamente (RD$)<input type="number" min="0" step="0.01" value={cashCounted} onChange={e=>setCashCounted(e.target.value)} placeholder="Introduce el efectivo contado"/></label><p>Diferencia estimada: <b>RD$ {(Number(cashCounted||0)-Number(salesTotals.by_method?.CASH||0)).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</b></p><button className="primary" onClick={closeCashRegister}>Guardar cierre de caja</button><h3>Cierres anteriores</h3>{cashClosings.length===0?<p>No hay cierres registrados todavía.</p>:cashClosings.map(c=><article className="order-control-card" key={c.id}><b>{c.payload.from} al {c.payload.to} · {c.payload.closed_by}</b><span>Ventas: RD$ {Number(c.payload.total_sales||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})} · Efectivo esperado: RD$ {Number(c.payload.cash_expected||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</span><strong>Contado: RD$ {Number(c.payload.cash_counted||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})} · Diferencia: RD$ {Number(c.payload.cash_difference||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong><small>{new Date(c.created_at).toLocaleString('es-DO')}</small></article>)}</div>}<h3>Detalle de ventas cobradas</h3>{salesLedger.length===0?<p>No hay ventas cobradas en este periodo.</p>:<div className="accounting-table-wrap"><table className="accounting-table"><thead><tr><th>Fecha y hora</th><th>Orden</th><th>Detalle de productos</th><th>Mesa / servicio</th><th>Cliente</th><th>Camarero</th><th>Cajero</th><th>Método</th><th>Cuenta bancaria destino</th><th>Subtotal</th><th>ITBIS</th><th>Propina legal</th><th>Total</th><th>Referencia</th></tr></thead><tbody>{salesLedger.map(sale=><tr key={sale.id}><td>{new Date(sale.created_at).toLocaleString('es-DO')}</td><td>{sale.order_number}</td><td>{(sale.items||[]).map(item=>Number(item.quantity)+' × '+item.product_name+' (RD$ '+Number(item.line_total||0).toFixed(2)+')').join(' · ')}<button type="button" className="cash-charge" onClick={()=>printAccountReceipt({'Mesa / orden':sale.service_type==='TAKEAWAY'?'Para llevar':sale.table_number?'Mesa '+sale.table_number:'—',Cliente:sale.customer_name,Referencia:sale.order_number,Total:sale.subtotal,ITBIS:sale.tax_amount,'Propina legal':sale.legal_tip_amount,'Total con cargos':sale.amount,Items:sale.items||[]},true)}>Imprimir recibo</button></td><td>{sale.service_type==='TAKEAWAY'?'Para llevar':sale.table_number?'Mesa '+sale.table_number:'—'}</td><td>{sale.customer_name}</td><td>{sale.server_name}</td><td>{sale.recorded_by}</td><td>{{CASH:'Efectivo',CARD:'Tarjeta',TRANSFER:'Transferencia',DEPOSIT:'Depósito'}[sale.payment_method]||sale.payment_method}</td><td>{sale.bank_account_bank?sale.bank_account_bank+' · '+sale.bank_account_number+' · '+sale.bank_account_holder:'—'}</td><td>RD$ {Number(sale.subtotal||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</td><td>RD$ {Number(sale.tax_amount||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</td><td>RD$ {Number(sale.legal_tip_amount||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}</td><td>RD$ {Number(sale.amount||0).toLocaleString('es-DO',{minimumFractionDigits:2,maximumFractionDigits:2})}{sale.cash_received!=null&&<small>Recibido: {Number(sale.cash_received).toLocaleString('es-DO')} · Cambio: {Number(sale.change_given||0).toLocaleString('es-DO')}</small>}</td><td>{sale.reference||'—'}</td></tr>)}</tbody></table></div>}</section>}
   {page==='Carta y precios'&&['Administrador','Gerencia'].includes(role)&&<section className="panel"><div className="panel-head"><div><span className="tag">ADMINISTRACIÓN DEL MENÚ</span><h2>Editar carta y precios</h2><p>Agrega productos y modifica nombres, descripciones y precios. Solo el administrador puede hacerlo.</p></div>{role==="Administrador"&&<button type="button" className="primary" onClick={async()=>{try{const r=await callRestaurantOperation(authUser.token,{action:"publish_takeaway_menu",items:menuItems});setNotice("Menú de pedidos publicado: "+r.published_count+" productos.");}catch(error){setNotice(error.message||"No se pudo publicar el menú.");}}}>Publicar menú para pedidos en línea</button>}</div><form className="admin-menu-add-form" onSubmit={e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget).entries());addMenuItem({...data,price:Number(data.price)});e.currentTarget.reset();setNotice('Nuevo producto agregado a la carta pública. El cambio se guarda en este navegador.');}}><label>Carta<select name="menu" defaultValue="Carta Principal"><option>Carta Principal</option><option>Selección Especial</option></select></label><label>Nombre del producto<input name="name" required placeholder="Ej. Arroz cantonés"/></label><label>Categoría<select name="category" required>{categories.map(cat=><option key={cat.menu+cat.name} value={cat.name}>{cat.menu} · {cat.name}</option>)}</select></label><label>Descripción<input name="description" required placeholder="Describe el plato o bebida"/></label><label>Precio (RD$)<input name="price" type="number" min="0" step="1" required placeholder="450"/></label><label>URL de imagen (opcional)<input name="image" type="url" placeholder="https://..."/></label><label>Unidad de precio<select name="unit"><option value="plato">Por plato</option><option value="libra">Por libra</option><option value="unidad">Por unidad</option><option value="porción">Por porción</option><option value="media unidad">Media unidad</option><option value="según disponibilidad">Según disponibilidad</option></select></label><button className="primary" type="submit">＋ Agregar artículo al menú</button></form>{categories.map(cat=><div className="admin-menu-category" key={cat.name}><h3>{cat.name}</h3><div className="admin-menu-edit-grid">{menuItems.filter(item=>item.menu===activeCarta&&item.category===cat.name&&item.available!==false).map(item=><article className="admin-menu-edit-item" key={item.id}><img src={item.image} alt={item.name} onError={handleImageError}/><div><label>Nombre<input value={item.name} onChange={e=>updateMenuItem(item.id,'name',e.target.value)}/></label><label>Descripción<textarea value={item.description} onChange={e=>updateMenuItem(item.id,'description',e.target.value)}/></label><label>Precio (RD$)<input type="number" min="0" value={item.price??""} onChange={e=>updateMenuItem(item.id,'price',e.target.value)}/></label><label>Unidad<select value={item.unit||"plato"} onChange={e=>updateMenuItem(item.id,'unit',e.target.value)}><option value="plato">Por plato</option><option value="libra">Por libra</option><option value="unidad">Por unidad</option><option value="porción">Por porción</option><option value="media unidad">Media unidad</option><option value="según disponibilidad">Según disponibilidad</option><option value="verificar">Por verificar</option></select></label><label>Imagen (URL)<input type="url" value={item.image||""} onChange={e=>updateMenuItem(item.id,'image',e.target.value)} placeholder="Pega aquí la URL de la fotografía"/></label><label><input type="checkbox" checked={item.available!==false} onChange={e=>updateMenuItem(item.id,'available',e.target.checked)}/> Disponible en la carta</label><button type="button" className="secondary" onClick={()=>{if(window.confirm('¿Eliminar este producto de la carta?'))setMenuItems(items=>items.filter(x=>x.id!==item.id));}}>Eliminar producto</button></div></article>)}</div></div>)}<p className="module-warning">Los cambios del menú se guardan en este navegador. Para compartirlos automáticamente entre dispositivos será necesaria una conexión a base de datos.</p></section>}
   {page==='Menú QR'&&<section className="panel qr-panel"><div><span className="eyebrow">ACCESO DIRECTO AL MENÚ</span><h2>Escanea para ver nuestro menú</h2><p>Consulta el menú digital. El camarero toma tu orden en la mesa.</p><a className="primary" href="/menu-qr.png" target="_blank" rel="noreferrer">Abrir código QR</a></div><div className="admin-menu-qr"><img src="/menu-qr.png" alt="Código QR del menú digital Asia Gourmet" onError={e=>{e.currentTarget.style.display="none";}}/><b>ASIA GOURMET BY WU · MENÚ</b></div></section>}
   {page==='Usuarios y permisos'&&['Administrador','Gerencia','Recursos Humanos'].includes(role)&&<StaffPinAdmin authUser={authUser}/>}
    {['Recursos Humanos','Personal','Turnos','Asistencia','Vacaciones y permisos','Nómina','Prestaciones y TSS'].includes(page)&&['Administrador','Gerencia','Recursos Humanos'].includes(role)&&<HumanResourcesModule authUser={authUser} initialTab={page}/>}
    {['Inventario','Existencias','Entradas y salidas','Alertas de stock'].includes(page)&&<InventoryModule authUser={authUser} page={page} onNotice={setNotice} menuItems={menuItems}/>}
   {page==='Punto de venta'&&<section className="panel pos-panel"><div className="panel-head"><div><span className="tag">VENTA · COMANDAS · CAJA</span><h2>Tomar pedido</h2><p>Selecciona la mesa, agrega productos y envía la orden directamente a cocina y a cuentas pendientes.</p></div><strong className="module-count">{posCart.reduce((n,x)=>n+x.qty,0)} artículos</strong></div>{posService==='Salón'&&<div className="pos-table-map"><h3>Selecciona la mesa</h3><div className="pos-table-grid">{tables.map(t=><button type="button" key={t.id} className={'pos-table-choice '+(String(t.id)===posTable?'selected ':'')+(t.status==='Ocupada'?'occupied':'available')} disabled={t.status==='Ocupada'&&t.server!==user&&!['Administrador','Gerencia'].includes(role)} onClick={()=>{setPosTable(String(t.id));setPosLinkedParentId(null);setPosSeparateBill(false);}}><b>{t.id}</b><small>Mesa {t.id}</small><em>{t.status}</em></button>)}</div></div>}<div className="pos-linked-takeaway"><button type="button" className="secondary" onClick={()=>{const parent=(records['Comandas']||[]).find(o=>o._db?.service_type==='SALON'&&String(o._db.table_number)===posTable&&o._db.payment_status==='UNPAID'&&!['CANCELLED','VOID'].includes(o._db.status));if(!parent){setNotice('Esta mesa no tiene una cuenta de salón abierta para agregar el pedido.');return;}setPosLinkedParentId(parent.id);setPosSeparateBill(false);setPosService('Para llevar');setPosCart([]);setPosNote('');setNotice('Pedido PARA LLEVAR vinculado a la cuenta abierta de la mesa '+posTable+'.');}}>＋ Agregar pedido para llevar a esta mesa</button>{posLinkedParentId&&<p className="module-warning">Este pedido PARA LLEVAR se sumará a la cuenta abierta de la mesa {posTable} y se enviará por separado a cocina.</p>}</div><div className="pos-top-fields"><label>Modalidad<select value={posService} onChange={e=>{setPosService(e.target.value);setPosLinkedParentId(null);if(e.target.value!=='Salón')setPosSeparateBill(false);}}><option>Salón</option><option>Para llevar</option></select></label>{posService==='Salón'&&<label className="pos-separate-bill"><span>Tipo de cuenta</span><span><input type="checkbox" checked={posSeparateBill} onChange={e=>setPosSeparateBill(e.target.checked)}/> Crear cuenta separada (solo si el cliente la solicita)</span></label>}{(posService==='Para llevar'||posSeparateBill)&&<label>Nombre del cliente {posSeparateBill&&<b>(obligatorio para cuenta separada)</b>}<input value={posCustomer} onChange={e=>setPosCustomer(e.target.value)} placeholder={posSeparateBill?'Nombre que aparecerá en la cuenta':'Nombre del cliente'}/></label>}</div><div className="pos-layout"><div className="pos-products"><div className="pos-menu-heading"><h3>Productos del menú</h3><label className="pos-menu-select">Carta<select value={posMenu} onChange={e=>{setPosMenu(e.target.value);setPosCategory('Todas');setPosSearch('');}}><option value="Carta Principal">Carta principal</option><option value="Selección Especial">Selección especial · 中文</option></select></label></div><input className="pos-search" type="search" value={posSearch} onChange={e=>setPosSearch(e.target.value)} placeholder="Buscar plato o bebida…"/><div className="pos-category-tabs"><button type="button" className={posCategory==='Todas'?'active':''} onClick={()=>setPosCategory('Todas')}>Todas</button>{posMenuCategories.map(cat=><button type="button" key={cat.name} className={posCategory===cat.name?'active':''} onClick={()=>setPosCategory(cat.name)}>{cat.name}</button>)}</div>{posVisibleCategories.map(cat=>{const products=posProducts.filter(p=>p.category===cat.name);if(!products.length)return null;return <section className="pos-product-section" key={cat.name}><h4>{cat.name}<span>{products.length} productos</span></h4><div className="pos-product-grid">{products.map(p=><article className="pos-product" key={p.id}><img className="pos-product-image" src={p.image} alt={p.name} loading="lazy" onError={handleImageError}/><div><b>{p.name}</b><strong>RD$ {p.price.toLocaleString('es-DO')}</strong></div><button type="button" className="pos-add-button" onClick={()=>addToCart(p)}>＋ Agregar</button></article>)}</div></section>;})}{posProducts.length===0&&<p className="pos-empty">No hay productos disponibles en esta sección o búsqueda.</p>}</div><aside className="pos-cart"><h3>Orden actual</h3>{posCart.length===0?<p className="pos-empty">Todavía no has agregado productos.</p>:posCart.map(item=><div className="pos-cart-row" key={item.id}><div><b>{tr(item.name,language)}</b><small>RD$ {item.price.toLocaleString('es-DO')} c/u</small></div><div className="pos-qty"><button type="button" onClick={()=>changeCartQty(item.id,-1)}>−</button><b>{item.qty}</b><button type="button" onClick={()=>changeCartQty(item.id,1)}>＋</button></div><strong>RD$ {(item.price*item.qty).toLocaleString('es-DO')}</strong></div>)}<label>Nota general para cocina<textarea value={posNote} onChange={e=>setPosNote(e.target.value)} placeholder="Indicaciones generales del pedido…"/></label><div className="pos-item-notes"><b>Nota individual de cada plato</b>{posCart.map(item=><label key={item.id}>{item.name}<textarea value={item.note||''} onChange={e=>setPosCart(old=>old.map(x=>x.id===item.id?{...x,note:e.target.value}:x))} placeholder="Sin cebolla, salsa aparte…"/></label>)}</div><div className="pos-total"><span>Subtotal</span><b>RD$ {posTotal.toLocaleString('es-DO')}</b></div><div className="pos-tax-preview"><span>ITBIS estimado (18%)</span><b>RD$ {itbisAmount.toLocaleString('es-DO',{maximumFractionDigits:2})}</b><span>Propina legal estimada (10%)</span><b>RD$ {legalTip.toLocaleString('es-DO',{maximumFractionDigits:2})}</b><strong>Total estimado</strong><strong>RD$ {grandTotal.toLocaleString('es-DO',{maximumFractionDigits:2})}</strong></div><button type="button" className="primary pos-send" disabled={!posCart.length} onClick={sendPosOrder}>Enviar comanda a cocina</button></aside></div><p className="module-warning">La orden se envía a cocina y la cuenta se registra en Caja. Verifica la sincronización y el registro antes de operar.</p></section>}
   {page==='Pantalla de cocina'&&role==='Cocina'&&<section className="panel kitchen-panel kitchen-screen">
    <div className="kitchen-screen-top"><div><span className="tag">ESTACIÓN PERMANENTE · ASIA GOURMET</span><h2>Pantalla de cocina</h2><p>Comandas liberadas automáticamente después de los 60 segundos de revisión o por autorización de Gerencia.</p></div><div className="kitchen-live"><i/> ESTACIÓN ACTIVA</div></div>
    <div className="kitchen-summary"><article><small>Órdenes liberadas</small><strong>{kitchenDisplayRows.filter(r=>r._db?.kitchen_released_at&&r._db?.status!=='CANCELLED').length}</strong></article><article><small>Pendientes de entrega</small><strong>{kitchenDisplayRows.filter(r=>r._db?.kitchen_released_at&&r._db?.status!=='CANCELLED').length}</strong></article><article><small>Recepción confirmada</small><strong>{rows.filter(r=>r._db?.received_complete_at).length}</strong></article></div>
    <div className="kitchen-orders">{kitchenDisplayRows.filter(r=>r._db?.kitchen_released_at&&r._db?.status!=='CANCELLED').sort((a,b)=>new Date(a._db.kitchen_released_at)-new Date(b._db.kitchen_released_at)).map(r=><article className="kitchen-order kitchen-ticket" key={r.id}>
     <div className="kitchen-order-head"><div><small>COMANDA</small><b>{r['Número de orden']}</b></div><span>{r.Mesa} · {r._db?.customer_name||'Cliente'}</span><em className={'kitchen-status '+(r._db?.received_complete_at?'recibido-completo':'pendiente')}>{r._db?.received_complete_at?'ENTREGADA AL CAMARERO':'EN COCINA'}</em></div>
     <div className="kitchen-order-body"><h3>Productos solicitados</h3><ul>{(r.Items||[]).map((item,index)=><li key={item.id||index}><b>{item.quantity} ×</b> {item.product_name}{Number(item.unit_price)>0?'':' '}</li>)}</ul><p><b>Nota para cocina:</b> {r.Modificaciones||'Sin modificaciones'}</p><small>Enviada: {r.Hora} · Camarero: {r.Camarero||'Personal'}</small></div>
     <div className="kitchen-actions">{r._db?.service_type==="TAKEAWAY"&&r._db?.takeaway_status==="PAID"&&role==="Cocina"&&<button className="primary" onClick={()=>markTakeawayReady(r.id)}>DISPONIBLE PARA RETIRAR</button>}<span className="kitchen-complete">{r._db?.received_complete_at?'✓ El camarero confirmó la recepción completa':'Solo lectura · preparar y entregar por el ascensor'}</span></div>
    </article>)}</div>
    {kitchenDisplayRows.filter(r=>r._db?.kitchen_released_at&&r._db?.status!=='CANCELLED').length===0&&<div className="module-empty"><b>No hay comandas liberadas</b><span>Las nuevas órdenes aparecerán aquí automáticamente cuando termine el minuto de revisión.</span></div>}
    <p className="module-warning">Esta pantalla es únicamente informativa. Cocina no tiene que pulsar imprimir, iniciar preparación ni marcar órdenes como listas. La recepción completa la confirma el camarero en su propio panel.</p>
   </section>}
   {['Comandas','Preparación','Pantalla de cocina'].includes(page)&&<section className="panel kitchen-panel kitchen-screen"><div className="kitchen-screen-top"><div><span className="tag">ÓRDENES ENVIADAS · ASIA GOURMET</span><h2>{tr(page==='Comandas'?(role==='Cocina'?'Pantalla de cocina':'Órdenes enviadas'):'Estación de preparación',language)}</h2><p>{role==='Cocina'?'Órdenes liberadas para cocina':'Consulta y seguimiento de todas las órdenes enviadas.'}</p></div><div className="kitchen-live"><i/> COCINA ACTIVA</div></div><div className="kitchen-summary"><article><small>{tr("Órdenes recibidas",language)}</small><strong>{(role==='Cocina'?kitchenDisplayRows:rows).length}</strong></article><article><small>{tr("En preparación",language)}</small><strong>{rows.filter(x=>x.Estado==='En preparación').length}</strong></article><article><small>{tr("Listas para entregar",language)}</small><strong>{rows.filter(x=>x.Estado==='Listo').length}</strong></article></div><div className="kitchen-orders">{(role==='Cocina'?kitchenDisplayRows:rows).filter(r=>r._db?.status!=='CANCELLED'&&(role!=='Cocina'||r._db?.kitchen_released_at)).map(r=><article className="kitchen-order kitchen-ticket" key={r.id}><div className="kitchen-order-head"><div><small>ORDEN</small><b>{r['Número de orden']}</b></div><span>{r['Mesa']||'Preparación interna'} · {r['Servicio']||'Cocina'}</span><em className={'kitchen-status '+String(r['Estado']||'').toLowerCase().replaceAll(' ','-')}>{r['Estado']}</em></div><div className="kitchen-order-body">{(page==='Comandas'||page==='Pantalla de cocina')?<><h3>{r['Platos']||r['Detalle']}</h3><p><b>Observaciones:</b> {r['Modificaciones']||'Sin modificaciones'}</p><small>Hora de entrada: {r['Hora']||'No registrada'}</small></>:<><h3>{r['Plato']}</h3><p><b>Responsable:</b> {r['Responsable']}</p></>}</div><div className="kitchen-actions">{role==="Cocina"&&<button type="button" className="primary" disabled={!r._db?.kitchen_released_at||!!r._db?.error_reported_at} onClick={()=>printKitchenOrder(r)}>IMPRIMIR ORDEN</button>}{r._db?.service_type==="TAKEAWAY"&&r._db?.takeaway_status==="PAID"&&role==="Cocina"&&<button className="primary" onClick={()=>markTakeawayReady(r.id)}>DISPONIBLE PARA RETIRAR</button>}<span className="kitchen-complete">{r._db?.error_reported_at?'ERROR REPORTADO':!r._db?.kitchen_released_at?'EN REVISIÓN · 60 SEGUNDOS':r._db?.received_complete_at?'RECIBIDA COMPLETA':r._db?.kitchen_print_status==='QUEUED'?'EN COLA DE IMPRESIÓN':'ORDEN LIBERADA'}</span></div></article>)}</div><p className="module-warning">La cocina visualiza cada comanda liberada después del minuto de revisión o de la autorización de gerencia. Aquí se consultan los platos, cantidades, mesa, camarero y observaciones; la recepción completa la confirma el camarero.</p></section>}
   {page!=='Resumen'&&!['Mesas','Mis mesas','Mesas pendientes','En limpieza','Caja','Cuentas bancarias','Menú QR','Usuarios y permisos','Recursos Humanos','Personal','Turnos','Asistencia','Vacaciones y permisos','Nómina','Prestaciones y TSS','Comandas','Preparación','Pantalla de cocina','Inventario','Existencias','Entradas y salidas','Alertas de stock','Punto de venta','Nueva orden','Mis cuentas','Órdenes','Control de órdenes','Ventas y contabilidad','Cierre de caja','Reportes'].includes(page)&&<section className="panel module-panel"><div className="panel-head"><div><span className="tag">MÓDULO</span><h2>{moduleConfig[page]?.[0]||page}</h2><p>Este módulo no tiene todavía un flujo operativo específico habilitado. No se mostrarán formularios genéricos ni registros ficticios.</p></div></div></section>}
   <footer>Asia Gourmet · Plataforma de gestión</footer>
  </main>
 </div></TranslateTree>
}



class AppErrorBoundary extends React.Component {
 constructor(props){super(props);this.state={hasError:false,errorMessage:"",componentStack:""};}
 static getDerivedStateFromError(error){return {hasError:true,errorMessage:String(error?.message||error||"Error desconocido").slice(0,500)};}
 componentDidCatch(error,info){console.error("Error recuperable de la aplicación:",error,info);this.setState({errorMessage:String(error?.message||error||"Error desconocido").slice(0,500),componentStack:String(info?.componentStack||"").slice(0,1600)});}
 render(){
  if(this.state.hasError) return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#160d0d",color:"#fff",padding:24,textAlign:"center"}}><section style={{maxWidth:560}}><h1>ASIA GOURMET</h1><p>La pantalla encontró un error inesperado. Tu cuenta y tus datos no se han eliminado.</p><p style={{textAlign:"left",background:"#2b2020",padding:12,borderRadius:8,overflowWrap:"anywhere"}}><b>Detalle para soporte:</b><br/>{this.state.errorMessage||"No se pudo obtener el detalle del error."}<br/><small>{this.state.componentStack}</small></p><p>Envíanos una captura de este detalle para identificar el componente que está fallando.</p><button type="button" onClick={()=>{this.setState({hasError:false,errorMessage:"",componentStack:""});window.location.assign("/")}}>Volver a cargar la aplicación</button></section></main>;
  return this.props.children;
 }
}

function AppContent(){
 const [slide,setSlide]=useState(0);
 const [showAdmin,setShowAdmin]=useState(false);
 const [authUser,setAuthUser]=useState(null);
 const [language,setLanguage]=useState('es');
 const [lobbyMedia,setLobbyMedia]=useState(null);
 useEffect(()=>{let active=true;callPublicRestaurantOperation({action:'public_lobby_media'}).then(r=>{if(active&&r.media)setLobbyMedia(r.media);}).catch(()=>{});return()=>{active=false;};},[]);
 useEffect(()=>{const total=lobbyMedia?.slides?.length||3;const timer=window.setInterval(()=>setSlide(current=>(current+1)%total),5500);return()=>window.clearInterval(timer);},[lobbyMedia?.slides?.length]);
 const defaultSlides=[
  {image:'hero-1',photo:'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1200&q=72',eyebrow:{es:'SABORES QUE CONECTAN',en:'FLAVORS THAT CONNECT',zh:'连接美味'},title:{es:'Un viaje de sabores asiáticos en cada plato',en:'A journey of Asian flavors in every dish',zh:'每一道菜，都是亚洲风味之旅'},desc:{es:'Sushi, ramen y cocina asiática para disfrutar cada momento.',en:'Sushi, ramen and Asian cuisine to enjoy every moment.',zh:'寿司、拉面与亚洲美食，享受每一个时刻。'}},
  {image:'hero-2',photo:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=72',eyebrow:{es:'FRESCURA Y CALIDAD',en:'FRESHNESS AND QUALITY',zh:'新鲜与品质'},title:{es:'Una experiencia para compartir',en:'An experience to share',zh:'值得分享的美食体验'},desc:{es:'Una propuesta gastronómica inspirada en los sabores de Asia.',en:'A dining experience inspired by the flavors of Asia.',zh:'灵感源自亚洲风味的美食体验。'}},
  {image:'hero-3',photo:'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=1200&q=72',eyebrow:{es:'TU MOMENTO ASIA GOURMET',en:'YOUR ASIA GOURMET MOMENT',zh:'属于你的亚洲美食时刻'},title:{es:'Tradición asiática, sabor inolvidable',en:'Asian tradition, unforgettable flavor',zh:'亚洲传统，难忘滋味'},desc:{es:'Descubre nuestra carta y déjate sorprender.',en:'Explore our menu and let yourself be surprised.',zh:'探索我们的菜单，感受惊喜。'}}
 ];
 const slides=(lobbyMedia?.slides?.length?lobbyMedia.slides:defaultSlides).map((saved,i)=>({...defaultSlides[i%defaultSlides.length],...saved,photo:saved.photo===null?'':(saved.photo||defaultSlides[i%defaultSlides.length].photo)}));
 useEffect(()=>{setSlide(current=>current%Math.max(1,slides.length));},[slides.length]);
 const t={
  es:{home:'Inicio',menu:'Menú',offers:'Ofertas',gallery:'Galería',contact:'Contacto',admin:'Panel administrativo',seeMenu:'Ver nuestro menú',welcome:'Bienvenidos a Asia Gourmet',intro:'Una experiencia culinaria asiática con el mejor sabor y calidad.',categories:'Descubre nuestra propuesta',menuTitle:'Sabores para disfrutar',menuNote:'Explora nuestras categorías y consulta el menú digital desde tu teléfono.',offersTitle:'Nuestras Ofertas',offersSub:'¡Disfruta más por menos!',special:'Especial de la casa',qrTitle:'Tu menú, a un escaneo',qrText:'Escanea el código QR para abrir directamente el menú digital de Asia Gourmet.',about:'Nuestra esencia',mission:'Misión',vision:'Visión',values:'Valores',contactTitle:'Estamos para recibirte',contactText:'Calle Benito González 21, Barrio Chino, Santo Domingo, República Dominicana.',channels:'Teléfono: (809) 682-2861 · Horario publicado: lunes a viernes 9:30 a. m.–10:00 p. m.; sábado 9:30 a. m.–10:30 p. m.; domingo 9:30 a. m.–11:30 p. m.',quality:'Comida de calidad',service:'Servicio confiable',delivery:'Entrega a domicilio',scan:'ESCANEA Y DESCUBRE'}
  ,en:{home:'Home',menu:'Menu',offers:'Offers',gallery:'Gallery',contact:'Contact',admin:'Admin panel',seeMenu:'View our menu',welcome:'Welcome to Asia Gourmet',intro:'An Asian culinary experience with the best flavor and quality.',categories:'Explore our selection',menuTitle:'Flavors to enjoy',menuNote:'Explore our categories and open the digital menu on your phone.',offersTitle:'Our Offers',offersSub:'Enjoy more for less!',special:'House special',qrTitle:'Your menu, one scan away',qrText:'Scan the QR code to open the Asia Gourmet digital menu.',about:'Our essence',mission:'Mission',vision:'Vision',values:'Values',contactTitle:'We look forward to welcoming you',contactText:'C/ Benito González #70, casi esquina Duarte, Barrio Chino, Santo Domingo, Dominican Republic.',channels:'Phone: +1 809-682-2861',quality:'Quality food',service:'Reliable service',delivery:'Home delivery',scan:'SCAN AND DISCOVER'}
  ,zh:{home:'首页',menu:'菜单',offers:'优惠',gallery:'图库',contact:'联系',admin:'管理面板',seeMenu:'查看菜单',welcome:'欢迎来到 Asia Gourmet',intro:'以优质风味呈现亚洲美食体验。',categories:'探索我们的美食',menuTitle:'享受亚洲风味',menuNote:'浏览美食分类，并通过手机打开电子菜单。',offersTitle:'优惠活动',offersSub:'享受更多美味！',special:'招牌推荐',qrTitle:'扫描即可查看菜单',qrText:'扫描二维码，直接打开 Asia Gourmet 电子菜单。',about:'我们的理念',mission:'使命',vision:'愿景',values:'价值观',contactTitle:'期待您的光临',contactText:'多米尼加共和国圣多明各唐人街 Benito González 街 21 号。',channels:'电话：+1 809-682-2861 · 公布营业时间：周一至周五 9:30–22:00；周六 9:30–22:30；周日 9:30–23:30。',quality:'优质美食',service:'可靠服务',delivery:'送餐到家',scan:'扫描并探索'}
 };
 const copy=t[language];
 const [menuItems,setMenuItems]=useState(()=>{try{const saved=localStorage.getItem('asiaGourmetMenuItems');if(!saved)return INITIAL_MENU_ITEMS;const parsed=JSON.parse(saved);return Array.isArray(parsed)?parsed:INITIAL_MENU_ITEMS;}catch{return INITIAL_MENU_ITEMS;}});
 const menuStorageReady=useRef(false);
 useEffect(()=>{if(!menuStorageReady.current){menuStorageReady.current=true;return;}try{localStorage.setItem('asiaGourmetMenuItems',JSON.stringify(menuItems));}catch(error){console.error('No se pudo guardar el menú en este navegador',error);}},[menuItems]);
 const [activeCarta,setActiveCarta]=useState('Carta Principal');
 const [selectedMenuCategory,setSelectedMenuCategory]=useState('Entradas');
 const updateMenuItem=(id,field,value)=>setMenuItems(items=>items.map(item=>item.id===id?{...item,[field]:field==='price'?(value===''?null:Number(value)):value}:item));
 const addMenuItem=(item)=>setMenuItems(items=>[...items,{id:Date.now(),menu:item.menu||activeCarta,...item,price:item.price===''?null:Number(item.price),image:item.image||MENU_CATEGORIES.find(cat=>cat.menu===(item.menu||activeCarta)&&cat.name===item.category)?.image||''}]);
 const categories=MENU_CATEGORIES;
  if (window.location.pathname === '/reservar' || window.location.pathname === '/reservar/') return <PublicReservation/>;
 if (window.location.pathname === '/menu' || window.location.pathname === '/menu/') return <DigitalMenu menuItems={menuItems} categories={categories} language={language} setLanguage={setLanguage}/>;
 if(showAdmin && !authUser) return <TranslateTree language={language}><StaffAccess onLogin={setAuthUser} onBack={()=>setShowAdmin(false)}/></TranslateTree>;
 if(showAdmin && authUser) return <TranslateTree language={language}><><div className="lobby-adminbar"><button onClick={()=>setShowAdmin(false)}>← Volver al lobby público</button></div><Dashboard menuItems={menuItems} updateMenuItem={updateMenuItem} addMenuItem={addMenuItem} categories={categories} language={language} setLanguage={setLanguage} activeCarta={activeCarta} setActiveCarta={setActiveCarta} setMenuItems={setMenuItems} authUser={authUser} onLogout={()=>{setAuthUser(null);setShowAdmin(false);}}/></></TranslateTree>;
 return <TranslateTree language={language}><div className="public-site ag-lobby">
  <div className="ag-topline"><span>SABOR · CALIDAD · HOSPITALIDAD</span><span>ASIA GOURMET · SANTO DOMINGO</span></div>
  <header className="ag-header">
   <a className="ag-brand" href="#inicio"><span className="ag-logo-mark">鳥居</span><span><b><i>ASIA</i> <em>GOURMET</em></b><small>BY WU · COCINA ASIÁTICA</small></span></a>
   <nav className="ag-nav"><a href="#inicio">{copy.home}</a><a href="/menu">{copy.menu}</a><a href="/reservar">Reservar</a><a href="/reservar">Reservar</a><a href="#ofertas">{copy.offers}</a><a href="#galeria">{copy.gallery}</a><a href="#contacto">{copy.contact}</a></nav>
   <div className="ag-header-actions"><div className="ag-languages" aria-label="Seleccionar idioma"><button className={language==='es'?'selected':''} onClick={()=>setLanguage('es')}>🇪🇸 Español</button><button className={language==='en'?'selected':''} onClick={()=>setLanguage('en')}>🇺🇸 English</button><button className={language==='zh'?'selected':''} onClick={()=>setLanguage('zh')}>🇨🇳 中文</button></div><button className="ag-admin-button" onClick={()=>setShowAdmin(true)}>{copy.admin}</button></div>
  </header>
  <main>
   <section className="ag-hero" id="inicio">
    <div className="ag-hero-copy"><span className="ag-eyebrow">{slides[slide].eyebrow[language]}</span><p className="ag-welcome">{copy.welcome}</p><h1>{slides[slide].title[language]}</h1><p className="ag-hero-description">{slides[slide].desc[language]}</p><a className="ag-gold-button" href="/menu">{copy.seeMenu} <span>→</span></a></div>
    <div className="ag-hero-visual"><img className="ag-hero-photo" src={slides[slide].photo} alt="Especialidades asiáticas de Asia Gourmet" onError={handleImageError} fetchPriority="high"/><div className="ag-hero-photo-shade"></div><div className="ag-hero-photo-caption"><span>ASIA GOURMET BY WU</span><b>Una experiencia de sabor</b></div></div>
    <div className="ag-slide-controls"><button aria-label="Imagen anterior" onClick={()=>setSlide((slide+slides.length-1)%slides.length)}>‹</button><div>{slides.map((s,i)=><button key={s.image} aria-label={'Mostrar imagen '+(i+1)} className={slide===i?'active':''} onClick={()=>setSlide(i)}></button>)}</div><button aria-label="Imagen siguiente" onClick={()=>setSlide((slide+1)%slides.length)}>›</button></div>
   </section>
   {/* El lobby conserva el acceso QR; el catálogo completo vive únicamente en /menu. */}
   <section className="ag-offer-banner" id="ofertas"><div className="ag-offer-copy"><span className="ag-eyebrow">ASIA GOURMET</span><h2>{copy.offersTitle}</h2><p>{copy.offersSub}</p><a href="#qr-menu">{copy.seeMenu} →</a></div><div className="ag-sprite ag-offer-photo" style={lobbyMedia?.offerPhoto?{backgroundImage:`url("${lobbyMedia.offerPhoto}")`}:{}}></div><div className="ag-special-seal">{copy.special}</div></section>
   <section className="ag-qr-section" id="qr-menu"><div><span className="ag-eyebrow">{copy.scan}</span><h2>{copy.qrTitle}</h2><p>{copy.qrText}</p><a href="/menu" className="ag-gold-button">{copy.seeMenu} →</a></div><div className="ag-qr-card"><img src={"https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=12&data="+encodeURIComponent(window.location.origin+"/menu")} alt="Código QR para abrir el menú digital de Asia Gourmet" loading="lazy"/><span>ASIA GOURMET BY WU · MENÚ DIGITAL</span></div></section>
   <section className="ag-values-section" id="nosotros"><span className="ag-eyebrow">{copy.about}</span><h2>{copy.welcome}</h2><div className="ag-values-grid"><article><span>01</span><h3>{copy.mission}</h3><p>Ofrecer una experiencia gastronómica asiática de calidad, con un servicio amable, atento y dedicado.</p></article><article><span>02</span><h3>{copy.vision}</h3><p>Ser un referente gastronómico en Santo Domingo, reconocido por el sabor, la calidad y la hospitalidad.</p></article><article><span>03</span><h3>{copy.values}</h3><p>Calidad, higiene, responsabilidad, respeto, honestidad y trabajo en equipo.</p></article></div></section>
   <section className="ag-contact-section" id="contacto"><div><span className="ag-eyebrow">ASIA GOURMET BY WU · BARRIO CHINO</span><h2>{copy.contactTitle}</h2><p>{copy.contactText}</p><p className="ag-contact-phone"><a href="tel:+18096822861">☎ (809) 682-2861</a></p><small>{copy.channels}</small><div className="ag-contact-links"><a href="https://www.google.com/maps/search/?api=1&query=Benito+Gonzalez+70+esquina+Duarte+Barrio+Chino+Santo+Domingo+Republica+Dominicana" target="_blank" rel="noreferrer">Cómo llegar en Google Maps ↗</a><a href="https://www.google.com/search?q=Asia+Gourmet+By+Wu+Santo+Domingo" target="_blank" rel="noreferrer">Ver ficha pública del restaurante ↗</a></div></div><a href="#inicio" className="ag-gold-button">{copy.home} ↑</a></section>
  </main>
  <footer className="ag-footer"><div><span>♨</span><b>{copy.quality}</b></div><div><span>✧</span><b>{copy.service}</b></div><div><span>➤</span><b>{copy.delivery}</b></div><button onClick={()=>setShowAdmin(true)}>{copy.admin} →</button><small>© {new Date().getFullYear()} ASIA GOURMET BY WU · Santo Domingo</small></footer>
 </div></TranslateTree>
}
export default function App(){return <AppErrorBoundary><AppContent/></AppErrorBoundary>;}
