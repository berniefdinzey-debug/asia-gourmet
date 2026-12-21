import React, { useEffect, useMemo, useState } from 'react';


const uiTranslations={
 'Resumen':['Overview','总览'],'Punto de venta':['Point of Sale','销售点'],'Usuarios y permisos':['Users & Permissions','用户与权限'],'Mesas':['Tables','餐桌'],'Cuentas bancarias':['Bank Accounts','银行账户'],'Pedidos':['Orders','订单'],'Menú QR':['QR Menu','二维码菜单'],'Carta y precios':['Menu & Prices','菜单与价格'],'Caja':['Cashier','收银台'],'Inventario':['Inventory','库存'],'Recursos Humanos':['Human Resources','人力资源'],'Reportes':['Reports','报告'],'Personal':['Staff','员工'],'Turnos':['Shifts','班次'],'Asistencia':['Attendance','考勤'],'Reservaciones':['Reservations','预订'],'Lista de espera':['Waitlist','候位名单'],'Mis mesas':['My Tables','我的餐桌'],'Nueva orden':['New Order','新订单'],'Mis cuentas':['My Checks','我的账单'],'Comandas':['Kitchen Orders','厨房订单'],'Preparación':['Preparation','制作中'],'Cuentas pendientes':['Pending Checks','待付款账单'],'Cobros':['Payments','收款'],'Cierre de caja':['Cash Closing','收银结账'],'Existencias':['Stock','库存数量'],'Entradas y salidas':['Stock Movements','库存出入'],'Alertas de stock':['Stock Alerts','库存提醒'],'Ingresos':['Income','收入'],'Gastos':['Expenses','支出'],'Reportes fiscales':['Tax Reports','税务报告'],'Órdenes de entrega':['Delivery Orders','配送订单'],'Repartidores':['Delivery Staff','配送员'],'Operaciones':['Operations','运营'],'GESTIÓN RESTAURANTE':['RESTAURANT MANAGEMENT','餐厅管理'],'PERFIL DE DEMOSTRACIÓN':['DEMO PROFILE','演示账户'],'MENÚ DE TRABAJO':['WORK MENU','工作菜单'],'Centro de operaciones':['Operations Center','运营中心'],'Vista general de la operación, órdenes, cobros y mesas.':['Quick restaurant overview.','餐厅运营概览。'],'Mesas disponibles':['Available tables','空闲餐桌'],'Mesas ocupadas':['Occupied tables','已占用餐桌'],'Pendientes de limpieza':['Awaiting cleaning','待清洁'],'En limpieza':['Being cleaned','清洁中'],'Pantalla de cocina':['Kitchen Display','厨房显示屏'],'Estación de preparación':['Preparation Station','备餐工作站'],'Órdenes recibidas':['Orders received','已接订单'],'En preparación':['In preparation','制作中'],'Listas para entregar':['Ready to serve','待上菜'],'Iniciar preparación':['Start preparation','开始制作'],'Marcar listo':['Mark ready','标记完成'],'LISTA PARA ENTREGAR':['READY TO SERVE','可以上菜'],'Centro de cobros':['Payment Center','收款中心'],'Cuentas por cobrar':['Accounts receivable','待收款'],'Pagos registrados':['Payments recorded','已收款'],'Total pendiente calculable':['Calculated balance due','待收金额'],'Cuentas pendientes':['Pending accounts','待付款账户'],'Registrar cobro':['Record payment','登记收款'],'Registrar pago':['Record payment','登记付款'],'Método de pago':['Payment method','付款方式'],'Efectivo':['Cash','现金'],'Tarjeta':['Card','银行卡'],'Transferencia':['Bank transfer','银行转账'],'Depósito':['Deposit','存款'],'Productos del menú':['Menu items','菜单商品'],'Tomar pedido':['Take an order','点餐'],'Orden actual':['Current order','当前订单'],'Nota para cocina':['Kitchen note','厨房备注'],'Total de la cuenta':['Check total','账单总额'],'Enviar a cocina y Caja':['Send to kitchen & cashier','发送至厨房和收银台'],'Mesa':['Table','餐桌'],'Nombre del cliente':['Customer name','顾客姓名'],'Agregar':['Add','添加'],'Ver nuestro menú':['View menu','查看菜单'],'MENÚ DIGITAL':['DIGITAL MENU','电子菜单'],'Precios en RD$ · Verifica y confirma la carta oficial antes de abrir al público.':['Sample prices in DOP · Subject to confirmation before opening.','示例价格（多米尼加比索），正式营业前确认。'],'Sabores para disfrutar':['Flavors to enjoy','美味佳肴'],'Explora nuestras categorías y consulta el menú digital desde tu teléfono.':['Explore our categories and view the digital menu on your phone.','浏览分类，并通过手机查看电子菜单。'],'Comida típica china':['Chinese Cuisine','中式料理'],'Platos fuertes':['Main Courses','主菜'],'Sopas':['Soups','汤类'],'Entradas':['Starters','前菜'],'Bebidas':['Drinks','饮品'],'Cervezas':['Beers','啤酒'],'Postres':['Desserts','甜点'],'Ofertas':['Special Offers','优惠套餐'],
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
const zhFallback={"Administrador":"管理员","Gerencia":"管理层","Recursos Humanos":"人力资源","HOST / Anfitrión":"接待员","Camarero":"服务员","Cocina":"厨房","Caja":"收银员","Almacén":"仓库","Contabilidad":"会计","Limpieza":"清洁人员","Delivery":"配送员","Control total de la demostración":"演示系统的完整管理权限","Operación general y reportes":"日常运营与报表","Personal, turnos y asistencia":"员工、班次与考勤","Recepción y asignación de mesas":"接待与餐桌分配","Mesas y órdenes asignadas":"餐桌与分配的订单","Cola y estado de preparación":"订单队列与制作状态","Cuentas, cobros y cierres de caja":"账单、收款与收银结账","Existencias y movimientos":"库存与出入库记录","Ingresos, gastos y reportes":"收入、支出与报表","Mesas pendientes y liberación":"待清洁餐桌与清理","Órdenes para entrega":"外送订单","Versión de inspección":"检查版本","Accesos simulados":"模拟访问权限","Operaciones":"运营","DEMО":"演示","Sistema conectado: los registros de los módulos se consultan y guardan en la base de datos.":"演示模式：记录仅在当前会话期间保留。目前尚未连接数据库。","Agrega al menos un producto antes de enviar la orden.":"请至少添加一件商品后再发送订单。","Sin modificaciones":"无特殊要求","Orden ":"订单 "," enviada a cocina y cuenta creada en Caja por ":" 已发送至厨房，收银台已创建账单，金额：","Esta cuenta no tiene un total calculado. Verifica el pedido antes de cobrar.":"此账单尚未计算总额。收款前请核实订单。","Pago registrado en modo demostración: ":"演示模式下已登记付款：","Registro agregado a ":"已添加记录至",". Recuerda: todavía es información temporal de esta sesión.":"。请注意：这些信息目前仅在本次会话中暂时保存。","Orden marcada lista. Se creó la cuenta pendiente; el monto queda por calcular hasta cargar los precios oficiales.":"订单已标记为完成。已创建待付款账单；正式价格录入前，金额仍待计算。","Estado de cocina actualizado: ":"厨房状态已更新：","Listo":"已完成","Pendiente":"待处理","En preparación":"制作中","Ocupada":"使用中","Disponible":"空闲","Pendiente de limpieza":"待清洁","En limpieza":"清洁中","Pagada":"已付款","Abierta":"未结账","Pendiente de pago":"待付款","Presente":"出席","Activo":"启用","Confirmado":"已确认","Programado":"已安排","En curso":"进行中","Recibido":"已接收","Enviada a cocina":"已发送至厨房","Listo para entregar":"可上菜","En ruta":"配送中","Recepción y mesas":"接待与餐桌","Comandas de cocina":"厨房订单","Caja y cobros":"收银与收款","Personal y turnos":"员工与班次","Inventario":"库存管理","Menú digital QR":"电子二维码菜单","Módulo operativo":"演示面板","Mapa de mesas · salón principal":"餐桌地图 · 主餐厅","Distribución visual del salón con zonas, pasillos, mesas y capacidad. Selecciona una mesa para consultar su estado.":"餐厅区域、通道、餐桌及座位容量的布局图。选择餐桌以查看其状态。","Personas que llegaron":"到店人数","Mesa recomendada:":"推荐餐桌：","No hay mesa disponible con esa capacidad":"没有符合该人数的空闲餐桌","puestos":"个座位","ENTRADA PRINCIPAL":"主入口","COCINA · SOLO PERSONAL":"厨房 · 仅限员工","VENTANA / TERRAZA":"窗边 / 露台","BARRA ASIA":"亚洲吧台","Servicio de bebidas":"饮品服务","4 asientos de barra":"吧台座位：4个","PASILLO CENTRAL":"中央通道","SALÓN PRINCIPAL · 20 MESAS":"主餐厅 · 20张餐桌","BAÑOS":"洗手间","personas":"人","Libre de clientes":"暂无顾客","Confirmar limpia":"确认已清洁","Finalizar limpieza":"完成清洁","Ver asignación":"查看分配情况","PAGOS POR TRANSFERENCIA":"银行转账付款","Cuentas para realizar pagos":"付款账户","Información bancaria para transferencias. Solo el administrador puede agregar o eliminar cuentas.":"银行转账信息。只有管理员可以添加或删除账户。","cuentas activas":"个有效账户","Banco":"银行","Nombre del banco":"银行名称","Titular":"账户持有人","Nombre del titular":"持有人姓名","Número de cuenta":"账号","Tipo":"账户类型","Ahorro":"储蓄","Corriente":"支票","Moneda":"货币","Pesos dominicanos (DOP)":"多米尼加比索（DOP）","Dólares (USD)":"美元（USD）","＋ Agregar cuenta":"＋ 添加账户","Eliminar":"删除","TRANSFERENCIA":"银行转账","A nombre de":"账户名：","Agrega únicamente cuentas bancarias oficiales verificadas antes de compartir esta información con clientes.":"示例账户：向客户分享前，请替换为正式账户信息。本版本中的更改仅暂时保存，不会永久存储。","TERMINAL DE CAJA · ASIA GOURMET":"收银终端 · ASIA GOURMET","CAJA":"收银台","ABIERTA · DEMO":"营业中 · 演示","abiertas":"个未结账","No hay cuentas pendientes de cobro.":"目前没有待收款账单。","Cuenta":"账单","Cliente por identificar":"待确认客户","Sin referencia":"无参考编号","PENDIENTE":"待付款","EFECTIVO":"现金","TARJETA":"银行卡","El cobro se guardará en el historial de Cobros.":"收款记录将显示在本次会话的收款历史中。","Los cobros registrados se guardan en la base de datos y quedan asociados a la cuenta correspondiente.":"收银界面为演示模式。收款和状态仅为临时数据，尚未保存到数据库，也不会在设备之间同步。","ADMINISTRACIÓN DEL MENÚ":"菜单管理","Editar carta y precios":"编辑菜单与价格","Agrega productos y modifica nombres, descripciones y precios. Solo el administrador puede hacerlo.":"添加商品并修改名称、说明和价格。仅管理员可以执行此操作。","Nombre del producto":"商品名称","Categoría":"类别","Descripción":"说明","Precio (RD$)":"价格（RD$）","URL de imagen (opcional)":"图片网址（选填）","＋ Agregar artículo al menú":"＋ 添加菜单商品","Nombre":"名称","Los cambios guardados se publican en el menú digital y quedan disponibles para todos los dispositivos.":"更改仅在本次会话中暂时保存。数据库尚未连接，因此无法永久保存。","ACCESO DIRECTO AL MENÚ":"菜单快捷入口","Escanea para ver nuestro menú":"扫码查看菜单","Consulta el menú digital. El camarero toma tu orden en la mesa.":"查看电子菜单。服务员将在餐桌旁为您点餐。","Abrir código QR":"打开二维码","Usuarios de inspección":"测试用户","Perfiles de muestra; no son cuentas reales ni contraseñas activas.":"示例用户资料；并非真实账户，也没有启用密码。","VENTA · COMANDAS · CAJA":"销售 · 厨房订单 · 收银","Tomar pedido":"点餐","Selecciona la mesa, agrega productos y envía la orden directamente a cocina y a cuentas pendientes.":"选择餐桌、添加商品，并将订单直接发送至厨房和待付款账单。","artículos":"件商品","Nombre del cliente":"客户姓名","Opcional":"选填","Productos del menú":"菜单商品","Orden actual":"当前订单","Todavía no has agregado productos.":"您尚未添加商品。","Nota para cocina":"厨房备注","Ej. sin cebolla, salsa aparte…":"例如：不要洋葱，酱汁另放……","Total de la cuenta":"账单总额","Enviar a cocina y Caja":"发送至厨房和收银台","La orden se guarda y se envía a las colas de Cocina y Caja.":"演示流程：订单将显示在厨房订单中，账单及计算金额将显示在待付款账单中。目前尚未实现设备间同步或数据库保存。","MONITOR DE PRODUCCIÓN · ASIA GOURMET":"厨房生产监控 · ASIA GOURMET","COCINA ACTIVA":"厨房运行中","ORDEN":"订单","Preparación interna":"内部制作","Observaciones:":"备注：","Hora de entrada:":"接单时间：","No registrada":"未登记","Responsable:":"负责人：","Al marcar una comanda como lista se genera una cuenta pendiente sin marcarla como pagada. El total queda pendiente de cálculo cuando no procede del punto de venta.":"将厨房订单标记为完成后，系统会生成待付款账单，但不会标记为已付款。若订单并非来自销售点，金额仍需计算。所有记录均为临时演示数据。","MÓDULO OPERATIVO":"模块已启用 · 演示模式","Herramientas iniciales para registrar, consultar y organizar información del módulo.":"用于录入、查询和整理本模块信息的基础工具。","registros":"条记录","Escribe ":"请输入","+ Agregar registro":"＋ 添加记录","Registros de ":"记录：","Buscar registros":"搜索记录","Buscar en este panel…":"在此面板中搜索……","No hay registros todavía":"目前还没有记录","Utiliza el formulario para agregar el primer registro de este panel.":"请使用表单添加本面板的第一条记录。","Los registros de este módulo se guardan en la base de datos y quedan disponibles para los usuarios autorizados.":"提示：此面板可进行屏幕操作，但在连接 API 和数据库之前，数据不会永久保存，也不会在用户之间共享。","Panel de inspección":"检查面板","Plataforma de gestión":"管理平台","Prototipo de inspección":"检查原型","SUSHI · COCINA ASIÁTICA · EXPERIENCIAS ÚNICAS":"寿司 · 亚洲料理 · 独特体验","SABOR · CALIDAD · HOSPITALIDAD":"风味 · 品质 · 热情好客","ASIA GOURMET · SANTO DOMINGO":"ASIA GOURMET · 圣多明各","Una experiencia de sabor":"美味体验","Imagen anterior":"上一张图片","Imagen siguiente":"下一张图片","Mostrar imagen ":"显示图片 ","Ofrecer una experiencia gastronómica asiática de calidad, con un servicio amable, atento y dedicado.":"提供优质的亚洲美食体验，以及友善、周到、专注的服务。","Ser un referente gastronómico en Santo Domingo, reconocido por el sabor, la calidad y la hospitalidad.":"成为圣多明各知名的美食目的地，以风味、品质和热情好客著称。","Calidad, higiene, responsabilidad, respeto, honestidad y trabajo en equipo.":"品质、卫生、责任、尊重、诚信与团队合作。","Cómo llegar en Google Maps ↗":"在 Google 地图中导航 ↗","Ver ficha pública del restaurante ↗":"查看餐厅公开资料 ↗","Calle Benito González 21, Barrio Chino, Santo Domingo, República Dominicana.":"多米尼加共和国圣多明各唐人街 Benito González 街 21 号。","Teléfono: (809) 682-2861 · Horario publicado: lunes a viernes 9:30 a. m.–10:00 p. m.; sábado 9:30 a. m.–10:30 p. m.; domingo 9:30 a. m.–11:30 p. m.":"电话：(809) 682-2861 · 公布营业时间：周一至周五 9:30–22:00；周六 9:30–22:30；周日 9:30–23:30。"};
function TranslateTree({language,children}){
 if(language!=='zh') return children;
 const translate=value=>{if(typeof value!=='string')return value;const trimmed=value.trim();if(!trimmed)return value;const translated=zhFallback[trimmed]||uiTranslations[trimmed]?.[1];return translated?value.replace(trimmed,translated):value;};
 const walk=node=>{if(typeof node==='string')return translate(node);if(Array.isArray(node))return node.map(walk);if(!React.isValidElement(node))return node;const props={...node.props};for(const key of ['placeholder','aria-label','title'])if(typeof props[key]==='string')props[key]=translate(props[key]);if(props.children!==undefined)props.children=walk(props.children);return React.cloneElement(node,props);};
 return <>{walk(children)}</>;
}


const fallbackFoodImage='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#102b1d"/><stop offset="1" stop-color="#311b16"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="400" cy="310" r="165" fill="#e7c36d" opacity=".18"/><path d="M245 320 Q400 465 555 320" fill="none" stroke="#e7c36d" stroke-width="18" stroke-linecap="round"/><path d="M280 305 Q400 390 520 305" fill="none" stroke="#fff0d2" stroke-width="12" stroke-linecap="round"/><path d="M320 155 L480 260 M355 135 L515 240" stroke="#e7c36d" stroke-width="9" stroke-linecap="round"/><text x="400" y="525" fill="#fff0d2" font-family="Georgia,serif" font-size="32" text-anchor="middle" letter-spacing="5">ASIA GOURMET</text></svg>');
function handleImageError(event){event.currentTarget.onerror=null;event.currentTarget.src=fallbackFoodImage;event.currentTarget.classList.add('image-fallback');}

const users = [
  ['admin01','Administrador','Control total de la demostración'],
  ['gerente01','Gerencia','Operación general y reportes'],
  ['rrhh01','Recursos Humanos','Personal, turnos y asistencia'],
  ['host01','HOST / Anfitrión','Recepción y asignación de mesas'],
  ['camarero01','Camarero','Mesas y órdenes asignadas'],
  ['cocina01','Cocina','Cola y estado de preparación'],
  ['caja01','Caja','Cuentas, cobros y cierres de caja'],
  ['almacen01','Almacén','Existencias y movimientos'],
  ['contabilidad01','Contabilidad','Ingresos, gastos y reportes'],
  ['limpieza01','Limpieza','Mesas pendientes y liberación'],
  ['delivery01','Delivery','Órdenes para entrega']
];
const initialTables = [
  {id:1,seats:2,status:'Disponible',guests:0,server:''},
  {id:2,seats:2,status:'Disponible',guests:0,server:''},
  {id:3,seats:4,status:'Disponible',guests:0,server:''},
  {id:4,seats:4,status:'Disponible',guests:0,server:''},
  {id:5,seats:6,status:'Disponible',guests:0,server:''},
  {id:6,seats:2,status:'Disponible',guests:0,server:''},
  {id:7,seats:4,status:'Disponible',guests:0,server:''},
  {id:8,seats:4,status:'Disponible',guests:0,server:''},
  {id:9,seats:2,status:'Disponible',guests:0,server:''},
  {id:10,seats:6,status:'Disponible',guests:0,server:''},
  {id:11,seats:4,status:'Disponible',guests:0,server:''},
  {id:12,seats:8,status:'Disponible',guests:0,server:''},
  {id:13,seats:2,status:'Disponible',guests:0,server:''},
  {id:14,seats:4,status:'Disponible',guests:0,server:''},
  {id:15,seats:4,status:'Disponible',guests:0,server:''},
  {id:16,seats:6,status:'Disponible',guests:0,server:''},
  {id:17,seats:2,status:'Disponible',guests:0,server:''},
  {id:18,seats:4,status:'Disponible',guests:0,server:''},
  {id:19,seats:6,status:'Disponible',guests:0,server:''},
  {id:20,seats:8,status:'Disponible',guests:0,server:''}
];
const navByRole = {
 'Administrador':['Resumen','Punto de venta','Usuarios y permisos','Mesas','Cuentas bancarias','Pedidos','Menú QR','Carta y precios','Caja','Inventario','Órdenes de entrega','Recursos Humanos','Reportes'],
 'Gerencia':['Resumen','Punto de venta','Mesas','Cuentas bancarias','Pedidos','Menú QR','Caja','Inventario','Órdenes de entrega','Personal','Reportes'],
 'Recursos Humanos':['Personal','Turnos','Asistencia'],
 'HOST / Anfitrión':['Mesas','Reservaciones','Lista de espera'],
 'Camarero':['Mis mesas','Punto de venta','Nueva orden','Mis cuentas'],
 'Cocina':['Comandas','Preparación'],
 'Caja':['Caja','Cuentas pendientes','Cobros','Cuentas bancarias','Cierre de caja'],
 'Almacén':['Existencias','Entradas y salidas','Alertas de stock'],
 'Contabilidad':['Ingresos','Gastos','Reportes fiscales'],
 'Limpieza':['Mesas pendientes','En limpieza'],
 'Delivery':['Órdenes de entrega','Repartidores']
};
function Dashboard({menuItems,updateMenuItem,addMenuItem,deleteMenuItem,categories,language,setLanguage,authUser,onLogout}){
 const user=authUser.username;
 const [page,setPage]=useState(navByRole[authUser.role]?.[0]||'Resumen');
 const [tables,setTables]=useState(initialTables);
 const [guests,setGuests]=useState(2);
 const [notice,setNotice]=useState('Sistema operativo conectado. Los registros se guardan en la base de datos.');
 const [records,setRecords]=useState({});
 const [recordsLoading,setRecordsLoading]=useState(false);
 async function persistRecord(module,record){
  const response=await fetch('/api/records',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'upsert',module,record})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error||'No se pudo guardar el registro.');
  return data.record;
 }
 async function deletePersistedRecord(module,id){
  const response=await fetch('/api/records',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'delete',module,id})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error||'No se pudo eliminar el registro.');
 }
 async function refreshOrders(){
  const response=await fetch('/api/orders',{credentials:'include',cache:'no-store'});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||'No se pudieron actualizar los pedidos.');
  setRecords(old=>({...old,'Comandas':data.orders||[],'Preparación':data.orders||[],'Mis cuentas':data.orders||[],'Órdenes de entrega':data.orders||[],'Cuentas pendientes':data.accounts||[],'Cobros':data.payments||[]}));
  return data;
 }
 useEffect(()=>{
  let active=true;
  const orderPages=['Caja','Comandas','Preparación','Resumen','Cuentas pendientes','Cobros','Mis cuentas','Órdenes de entrega'];
  if(orderPages.includes(page)){
   const load=()=>refreshOrders().catch(error=>{if(active)setNotice(error.message);});
   load();const timer=window.setInterval(load,8000);
   return()=>{active=false;window.clearInterval(timer);};
  }
  setRecordsLoading(true);
  const modules=page==='Caja'?['Cuentas pendientes','Cobros']:(['Comandas','Preparación'].includes(page)?['Comandas']:[page]);
  Promise.all(modules.map(module=>fetch('/api/records?module='+encodeURIComponent(module),{credentials:'include'}).then(async response=>({module,response,data:await response.json().catch(()=>({}))}))))
   .then(results=>{
    if(!active)return;
    for(const {module,response,data} of results){
     if(!response.ok)throw new Error(data.error||'No se pudieron cargar los registros.');
     const targetPage=page==='Preparación'?'Preparación':page;
     setRecords(old=>({...old,[targetPage]:data.records||[]}));
     if(module==='Cuentas bancarias')setBankAccounts(data.records||[]);
    }
   })
   .catch(error=>{if(active)setNotice(error.message);})
   .finally(()=>{if(active)setRecordsLoading(false);});
  return()=>{active=false;};
 },[page,authUser.username]);
 useEffect(()=>{
  if(page!=='Cierre de caja')return;
  let active=true;
  const load=()=>fetch('/api/cash-close',{credentials:'include'}).then(async response=>({response,data:await response.json().catch(()=>({}))})).then(({response,data})=>{if(!active)return;if(!response.ok)throw new Error(data.error||'No se pudo cargar el cierre de caja.');setCashCloseData(data);}).catch(error=>{if(active)setNotice(error.message);});
  load();const timer=window.setInterval(load,60000);
  return()=>{active=false;window.clearInterval(timer);};
 },[page,authUser.username]);
 async function submitCashClose(event){
  event.preventDefault();const form=event.currentTarget,values=Object.fromEntries(new FormData(form).entries());
  try{const response=await fetch('/api/cash-close',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'close',counted_cash:values.counted_cash,notes:values.notes})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se pudo cerrar caja.');setNotice('Cierre de caja registrado. Diferencia: RD$ '+Number(data.closure.Diferencia).toLocaleString('es-DO'));form.reset();const refresh=await fetch('/api/cash-close',{credentials:'include'});const summary=await refresh.json().catch(()=>({}));if(refresh.ok)setCashCloseData(summary);}
  catch(error){setNotice(error.message);}
 }
 useEffect(()=>{
  if(!['Reportes','Reportes fiscales'].includes(page))return;
  let active=true;
  const load=()=>fetch('/api/reports',{credentials:'include'}).then(async response=>({response,data:await response.json().catch(()=>({}))})).then(({response,data})=>{if(!active)return;if(!response.ok)throw new Error(data.error||'No se pudieron generar reportes.');setReportData(data);}).catch(error=>{if(active)setNotice(error.message);});
  load();const timer=window.setInterval(load,60000);
  return()=>{active=false;window.clearInterval(timer);};
 },[page,authUser.username]);
 useEffect(()=>{
  if(!['Inventario','Existencias','Entradas y salidas','Alertas de stock','Reportes','Reportes fiscales','Cuentas pendientes','Cobros','Mis cuentas','Cierre de caja','Órdenes de entrega'].includes(page))return;
  let active=true;
  const load=()=>fetch('/api/inventory',{credentials:'include'}).then(async response=>({response,data:await response.json().catch(()=>({}))})).then(({response,data})=>{if(!active)return;if(!response.ok)throw new Error(data.error||'No se pudo cargar inventario.');setInventoryItems(data.items||[]);setStockMovements(data.movements||[]);}).catch(error=>{if(active)setNotice(error.message);});
  load();const timer=window.setInterval(load,10000);
  return()=>{active=false;window.clearInterval(timer);};
 },[page,authUser.username]);
 async function addInventoryItem(event){
  event.preventDefault();const form=event.currentTarget,values=Object.fromEntries(new FormData(form).entries());
  try{const response=await fetch('/api/inventory',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'create-item',...values})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se pudo crear el producto.');setInventoryItems(old=>[...old,data.item].sort((a,b)=>a.name.localeCompare(b.name)));form.reset();setNotice('Producto agregado al inventario.');}
  catch(error){setNotice(error.message);}
 }
 async function addStockMovement(event){
  event.preventDefault();const form=event.currentTarget,values=Object.fromEntries(new FormData(form).entries());
  try{const response=await fetch('/api/inventory',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'movement',...values})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se pudo registrar el movimiento.');setInventoryItems(old=>old.map(item=>item.id===data.item.id?data.item:item));setStockMovements(old=>[data.movement,...old]);form.reset();setNotice('Movimiento registrado. Las existencias fueron actualizadas.');}
  catch(error){setNotice(error.message);}
 }
 useEffect(()=>{
  if(page!=='Usuarios y permisos'||role!=='Administrador')return;
  let active=true;setStaffLoading(true);
  fetch('/api/users',{credentials:'include'}).then(async response=>({response,data:await response.json().catch(()=>({}))}))
   .then(({response,data})=>{if(!active)return;if(!response.ok)throw new Error(data.error||'No se pudieron cargar los usuarios.');setStaffUsers(data.users||[]);})
   .catch(error=>{if(active)setNotice(error.message);}).finally(()=>{if(active)setStaffLoading(false);});
  return()=>{active=false;};
 },[page,authUser.username,authUser.role]);
 useEffect(()=>{
  let active=true;
  fetch('/api/records?module=Mesas',{credentials:'include'})
   .then(async response=>({response,data:await response.json().catch(()=>({}))}))
   .then(({response,data})=>{if(active&&response.ok&&data.records?.length)setTables(data.records);})
   .catch(()=>{});
  return()=>{active=false;};
 },[authUser.username]);
 const [filter,setFilter]=useState('');
 const posProducts=menuItems.map(item=>({id:item.id,name:item.name,price:Number(item.price)||0}));
 const [posCart,setPosCart]=useState([]);
 const [posTable,setPosTable]=useState('1');
 const [posServiceType,setPosServiceType]=useState('SALON');
 const [posDeliveryAddress,setPosDeliveryAddress]=useState('');
 const [posCustomer,setPosCustomer]=useState('');
 const [posNote,setPosNote]=useState('');
 const posTotal=posCart.reduce((sum,item)=>sum+item.price*item.qty,0);
 function addToCart(product){
  setPosCart(old=>{const found=old.find(x=>x.id===product.id);return found?old.map(x=>x.id===product.id?{...x,qty:x.qty+1}:x):[...old,{...product,qty:1}];});
 }
 function changeCartQty(id,delta){
  setPosCart(old=>old.map(x=>x.id===id?{...x,qty:x.qty+delta}:x).filter(x=>x.qty>0));
 }
 async function sendPosOrder(){
  if(!posCart.length){setNotice('Agrega al menos un producto antes de enviar la orden.');return;}
  const stamp=Date.now(), orderNo='AG-'+String(stamp).slice(-6), tableLabel=posServiceType==='SALON'?'Mesa '+posTable:(posServiceType==='DELIVERY'?'Delivery':'Para llevar');
  const detail=posCart.map(x=>x.qty+' × '+x.name).join(' · ');
  const amount=posTotal.toLocaleString('es-DO',{style:'currency',currency:'DOP',maximumFractionDigits:0});
  const newOrder={id:String(stamp),'Número de orden':orderNo,'Mesa':tableLabel,'Servicio':'Salón','Platos':detail,'Modificaciones':posNote||'Sin modificaciones','Hora':new Date().toLocaleTimeString('es-DO',{hour:'2-digit',minute:'2-digit'}),'Estado':'Pendiente','Total':posTotal};
  const account={id:String(stamp+1),'Mesa / orden':tableLabel+' / '+orderNo,'Cliente':posCustomer.trim()||'Cliente de '+tableLabel,'Monto':amount,'Estado':'Pendiente','Referencia':orderNo,'Total':posTotal};
  const myCheck={id:String(stamp+2),'Mesa':tableLabel,'Cliente':posCustomer.trim()||'Cliente de '+tableLabel,'Total':amount,'Estado':'Abierta','Referencia':orderNo};
  try{
   const response=await fetch('/api/orders',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'create',service_type:posServiceType,delivery_address:posDeliveryAddress,table_number:posTable,customer_name:posCustomer.trim(),kitchen_note:posNote,items:posCart.map(x=>({product_name:x.name,quantity:x.qty,unit_price:x.price,menu_product_id:x.id}))})});
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(data.error||'No se pudo guardar el pedido.');
   const occupiedTable=posServiceType==='SALON'?tables.find(t=>t.id===Number(posTable)):null;
   if(occupiedTable){const updatedTable={...occupiedTable,status:'Ocupada',guests:Math.max(occupiedTable.guests,1),server:user};await persistRecord('Mesas',updatedTable);setTables(old=>old.map(t=>t.id===Number(posTable)?updatedTable:t));}
   await refreshOrders();
   setNotice('Pedido '+data.order_number+' guardado y enviado a Cocina y Caja por '+amount+'.');
   setPosCart([]);setPosNote('');setPosCustomer('');setPosDeliveryAddress('');
  }catch(error){setNotice(error.message);}
 }
 const [bankAccounts,setBankAccounts]=useState([]);
 const [staffUsers,setStaffUsers]=useState([]);
 const [staffLoading,setStaffLoading]=useState(false);
 const [staffForm,setStaffForm]=useState({username:'',displayName:'',role:'Camarero',password:''});
 const [resetPasswords,setResetPasswords]=useState({});
 const [inventoryItems,setInventoryItems]=useState([]);
 const [stockMovements,setStockMovements]=useState([]);
 const [cashCloseData,setCashCloseData]=useState(null);
 const [reportData,setReportData]=useState(null);
 const [accountForm,setAccountForm]=useState({bank:'',holder:'',account:'',type:'Ahorro',currency:'DOP'});
 const [cashMethod,setCashMethod]=useState('Efectivo');
 async function updateDeliveryStatus(id,status){
  try{const response=await fetch('/api/orders',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'update-delivery',id:Number(id),status})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se pudo actualizar la entrega.');await refreshOrders();setNotice('Estado de entrega actualizado.');}
  catch(error){setNotice(error.message);}
 }
 async function registerCashPayment(account){
  const amount=Number(account.Total)||Number(String(account.Monto||'').replace(/[^0-9.]/g,''))||0;
  if(!amount){setNotice('Esta cuenta no tiene un total calculado. Verifica el pedido antes de cobrar.');return;}
  try{
   const response=await fetch('/api/orders',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'pay',id:Number(account.id),amount,payment_method:cashMethod})});
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(data.error||'No se pudo registrar el cobro.');
   await refreshOrders();
   setNotice('Pago guardado correctamente: '+data.reference+'.');
  }catch(error){setNotice(error.message);}
 }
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
 const rows=records[page]||[];
 async function addRecord(e){
  e.preventDefault();
  const form=e.currentTarget, data=Object.fromEntries(new FormData(form).entries());
  if(!Object.values(data).some(v=>String(v).trim())) return;
  const record={id:String(Date.now()),...data};
  try{
   await persistRecord(page,record);
   setRecords(old=>({...old,[page]:[record,...(old[page]||[])]}));
   form.reset();
   setNotice('Registro guardado en '+page+'.');
  }catch(error){setNotice(error.message);}
 }
 async function removeRecord(id){
  try{
   await deletePersistedRecord(page,id);
   setRecords(old=>({...old,[page]:(old[page]||[]).filter(r=>String(r.id)!==String(id))}));
   setNotice('Registro eliminado.');
  }catch(error){setNotice(error.message);}
 }
 async function updateKitchenStatus(id,status){
  const current=(records[page]||[]).find(r=>String(r.id)===String(id));
  if(!current)return;
  try{
   const response=await fetch('/api/orders',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'update-status',id:Number(id),status})});
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(data.error||'No se pudo actualizar el pedido.');
   await refreshOrders();
   setNotice('Estado de cocina guardado: '+status+'.');
  }catch(error){setNotice(error.message);}
 }

 const role=authUser.role;
 const nav=navByRole[role]||['Resumen'];
 const available=useMemo(()=>tables.filter(t=>t.status==='Disponible').sort((a,b)=>a.seats-b.seats),[tables]);
 async function assign(id){
   const t=tables.find(x=>x.id===id);
   if(!t || t.status!=='Disponible') return;
   const updated={...t,status:'Ocupada',guests:Number(guests),server:user};
   try{await persistRecord('Mesas',updated);setTables(old=>old.map(x=>x.id===id?updated:x));setNotice(`Mesa ${id} asignada para ${guests} personas.`);}
   catch(error){setNotice(error.message);}
 }
 async function setStatus(id,status){
   const t=tables.find(x=>x.id===id);if(!t)return;
   const updated={...t,status,guests:status==='Disponible'?0:t.guests,server:status==='Disponible'?'':t.server};
   try{await persistRecord('Mesas',updated);setTables(old=>old.map(x=>x.id===id?updated:x));setNotice(`Mesa ${id}: ${status}.`);}
   catch(error){setNotice(error.message);}
 }
 const count=s=>tables.filter(t=>t.status===s).length;
 return <TranslateTree language={language}><div className="app">
  <aside className="sidebar">
   <div className="brand"><div className="mark">AG</div><div><b>ASIA GOURMET</b><small>{tr("GESTIÓN RESTAURANTE",language)}</small></div></div><div className="dashboard-languages"><button className={language==="es"?"selected":""} onClick={()=>setLanguage("es")}>🇪🇸 ES</button><button className={language==="en"?"selected":""} onClick={()=>setLanguage("en")}>🇺🇸 EN</button><button className={language==="zh"?"selected":""} onClick={()=>setLanguage("zh")}>🇨🇳 中文</button></div>
   <label className="small-label">USUARIO AUTENTICADO</label>
   <div className="profile"><div className="avatar">{role.slice(0,1)}</div><div><b>{role}</b><small>{user}</small></div></div>
   <button type="button" className="sidebar-logout" onClick={onLogout}>Cerrar sesión</button>
   <label className="small-label">{tr("MENÚ DE TRABAJO",language)}</label>
   <nav>{nav.map(n=><button className={page===n?'active':''} onClick={()=>setPage(n)} key={n}>{tr(n,language)}</button>)}</nav>
   <div className="sidebar-foot">Sesión protegida<br/>ASIA GOURMET</div>
  </aside>
  <main className="main">
   <header><div><span className="eyebrow">{tr("Operaciones",language).toUpperCase()} / {tr(role,language).toUpperCase()}</span><h1>{tr(page,language)}</h1></div><div className="header-right"><span className="live-dot"></span> ASIA GOURMET</div></header>
   <div className="notice">{notice}</div>
   {page==='Resumen' && <><section className="stats">
    <div className="stat"><small>{tr("Mesas disponibles",language)}</small><strong>{count('Disponible')}</strong></div>
    <div className="stat"><small>{tr("Mesas ocupadas",language)}</small><strong>{count('Ocupada')}</strong></div>
    <div className="stat"><small>{tr("Pendientes de limpieza",language)}</small><strong>{count('Pendiente de limpieza')}</strong></div>
    <div className="stat"><small>{tr("En limpieza",language)}</small><strong>{count('En limpieza')}</strong></div>
    <div className="stat"><small>Pedidos abiertos</small><strong>{(records['Comandas']||[]).filter(x=>!['Listo','Entregado','Cancelado'].includes(x.Estado)).length}</strong></div>
    <div className="stat"><small>Cuentas por cobrar</small><strong>{(records['Cuentas pendientes']||[]).filter(x=>!String(x.Estado||'').toLowerCase().includes('pagad')).length}</strong></div>
    <div className="stat"><small>Cobros registrados</small><strong>{(records['Cobros']||[]).length}</strong></div>
   </section><section className="panel"><div className="panel-head"><div><h2>{tr("Centro de operaciones",language)}</h2><p>{tr("Vista rápida del restaurante para inspección.",language)}</p></div><span className="tag">EN VIVO</span></div><div className="quick-grid">{['Recepción y mesas','Comandas de cocina','Caja y cobros','Personal y turnos','Inventario','Menú digital QR'].map((x,i)=><div className="quick" key={x}><span>0{i+1}</span><b>{x}</b><small>Panel de demostración</small></div>)}</div></section></>}
   {(page==='Mesas'||page==='Mis mesas'||page==='Mesas pendientes'||page==='En limpieza') && <section className="panel"><div className="panel-head"><div><h2>Mapa de mesas · salón principal</h2><p>Distribución visual del salón con zonas, pasillos, mesas y capacidad. Selecciona una mesa para consultar su estado.</p></div></div>
    {role==='HOST / Anfitrión'&&<div className="assign"><label>Personas que llegaron <input type="number" min="1" max="20" value={guests} onChange={e=>setGuests(e.target.value)}/></label><div><b>Mesa recomendada:</b> {available.find(t=>t.seats>=Number(guests))?.id ? `Mesa ${available.find(t=>t.seats>=Number(guests)).id} (${available.find(t=>t.seats>=Number(guests)).seats} puestos)`:'No hay mesa disponible con esa capacidad'}</div>{available.filter(t=>t.seats>=Number(guests)).slice(0,3).map(t=><button className="primary" onClick={()=>assign(t.id)} key={t.id}>Asignar mesa {t.id}</button>)}</div>}
    <div className="floorplan"><div className="floor-label entrance">ENTRADA PRINCIPAL</div><div className="floor-label kitchen">COCINA · SOLO PERSONAL</div><div className="floor-label window">VENTANA / TERRAZA</div><div className="floor-bar"><b>BARRA ASIA</b><span>Servicio de bebidas</span><i/><i/><i/><i/><small>4 asientos de barra</small></div><div className="floor-aisle">PASILLO CENTRAL</div><div className="floor-zone zone-vip">SALÓN PRINCIPAL · 20 MESAS</div><div className="floor-zone zone-rest">BAÑOS</div>{tables.map(t=><article className={`floor-table table-pos-${t.id}`} key={t.id}><div className={`table-shape ${t.seats>=6?'large':t.seats===2?'small':''} ${t.status==='Ocupada'?'occupied':t.status==='Pendiente de limpieza'?'dirty':t.status==='En limpieza'?'cleaning':''}`}><b>{t.id}</b><span>{t.seats} puestos</span></div><div className="floor-table-info"><b>Mesa {t.id}</b><span className={'status '+t.status.toLowerCase().replaceAll(' ','-')}>{t.status}</span><small>{t.guests?t.guests+' personas':'Libre de clientes'}</small>{role==='Limpieza'&&t.status==='Pendiente de limpieza'&&<button className="primary" onClick={()=>setStatus(t.id,'Disponible')}>Confirmar limpia</button>}{role==='Limpieza'&&t.status==='En limpieza'&&<button className="primary" onClick={()=>setStatus(t.id,'Disponible')}>Finalizar limpieza</button>}{role==='HOST / Anfitrión'&&t.status==='Ocupada'&&<button onClick={()=>setNotice('Mesa '+t.id+' ocupada: no se permite reasignar.')}>Ver asignación</button>}</div></article>)}</div><div className="map-legend"><span><i className="legend-dot available"/> Disponible</span><span><i className="legend-dot busy"/> Ocupada</span><span><i className="legend-dot pending"/> Pendiente de limpieza</span><span><i className="legend-dot cleaning"/> En limpieza</span></div></section>}
   {page==='Cuentas bancarias'&&<section className="panel bank-panel"><div className="panel-head"><div><span className="tag">PAGOS POR TRANSFERENCIA</span><h2>Cuentas para realizar pagos</h2><p>Información bancaria para transferencias. Solo el administrador puede agregar o eliminar cuentas.</p></div><strong className="module-count">{bankAccounts.filter(a=>a.active).length} cuentas activas</strong></div>{role==='Administrador'&&<form className="bank-form" onSubmit={async e=>{e.preventDefault();if(!accountForm.bank.trim()||!accountForm.account.trim()||!accountForm.holder.trim())return;const account={id:String(Date.now()),...accountForm,active:true};try{await persistRecord('Cuentas bancarias',account);setBankAccounts(old=>[account,...old]);setRecords(old=>({...old,'Cuentas bancarias':[account,...(old['Cuentas bancarias']||[])]}));setAccountForm({bank:'',holder:'',account:'',type:'Ahorro',currency:'DOP'});setNotice('Cuenta bancaria guardada.');}catch(error){setNotice(error.message);}}}><label>Banco<input value={accountForm.bank} onChange={e=>setAccountForm({...accountForm,bank:e.target.value})} placeholder="Nombre del banco" required/></label><label>Titular<input value={accountForm.holder} onChange={e=>setAccountForm({...accountForm,holder:e.target.value})} placeholder="Nombre del titular" required/></label><label>Número de cuenta<input value={accountForm.account} onChange={e=>setAccountForm({...accountForm,account:e.target.value})} placeholder="Número de cuenta" required/></label><label>Tipo<select value={accountForm.type} onChange={e=>setAccountForm({...accountForm,type:e.target.value})}><option>Ahorro</option><option>Corriente</option></select></label><label>Moneda<select value={accountForm.currency} onChange={e=>setAccountForm({...accountForm,currency:e.target.value})}><option value="DOP">Pesos dominicanos (DOP)</option><option value="USD">Dólares (USD)</option></select></label><button className="primary" type="submit">+ Agregar cuenta</button></form>}<div className="bank-cards">{bankAccounts.filter(a=>role==='Administrador'||a.active).map(a=><article className="bank-card" key={a.id}><div className="bank-card-top"><span className="bank-chip">TRANSFERENCIA</span>{role==='Administrador'&&<button className="bank-remove" onClick={async()=>{try{await deletePersistedRecord('Cuentas bancarias',a.id);setBankAccounts(old=>old.filter(x=>String(x.id)!==String(a.id)));setNotice('Cuenta bancaria eliminada.');}catch(error){setNotice(error.message);}}}>Eliminar</button>}</div><h3>{a.bank}</h3><small>{a.type} · {a.currency}</small><div className="bank-number">{a.account}</div><div className="bank-holder">A nombre de <b>{a.holder}</b></div></article>)}</div><p className="module-warning">Cuentas de muestra: reemplaza los números por los datos oficiales antes de compartirlas con clientes. En esta versión los cambios son temporales y no se guardan permanentemente.</p></section>}
   {page==='Caja'&&<section className="panel cash-screen"><div className="cash-screen-top"><div><span className="tag">TERMINAL DE CAJA · ASIA GOURMET</span><h2>{tr("Centro de cobros",language)}</h2><p>{tr("Consulta las cuentas pendientes, selecciona el método de pago y registra el cobro.",language)}</p></div><div className="cash-clock"><span>CAJA</span><b>ABIERTA · DEMO</b></div></div><div className="cash-summary"><article><small>{tr("Cuentas por cobrar",language)}</small><strong>{(records['Cuentas pendientes']||[]).filter(x=>!String(x.Estado||'').toLowerCase().includes('pagad')).length}</strong></article><article><small>{tr("Pagos registrados",language)}</small><strong>{(records['Cobros']||[]).length}</strong></article><article><small>{tr("Total pendiente calculable",language)}</small><strong>RD$ {(records['Cuentas pendientes']||[]).filter(x=>!String(x.Estado||'').toLowerCase().includes('pagad')).reduce((n,x)=>n+(Number(x.Total)||Number(String(x.Monto||'').replace(/[^0-9.]/g,''))||0),0).toLocaleString('es-DO')}</strong></article></div><div className="cash-workspace"><div className="cash-pending"><div className="cash-section-head"><h3><span>01</span> Cuentas pendientes</h3><b>{(records['Cuentas pendientes']||[]).filter(x=>!String(x.Estado||'').toLowerCase().includes('pagad')).length} abiertas</b></div>{(records['Cuentas pendientes']||[]).filter(x=>!String(x.Estado||'').toLowerCase().includes('pagad')).map(account=><article className="cash-ticket" key={account.id}><div><b>{account['Mesa / orden']||'Cuenta'}</b><small>{account.Cliente||'Cliente por identificar'} · {account.Referencia||'Sin referencia'}</small></div><strong>{account.Monto||'Por calcular'}</strong><span className="cash-pending-state">PENDIENTE</span><button type="button" className="cash-charge" disabled={!Number(account.Total)&&!Number(String(account.Monto||'').replace(/[^0-9.]/g,''))} onClick={()=>registerCashPayment(account)}>{tr("Registrar cobro",language)}</button></article>)}{!(records['Cuentas pendientes']||[]).some(x=>!String(x.Estado||'').toLowerCase().includes('pagad'))&&<p className="cash-empty">No hay cuentas pendientes de cobro.</p>}</div><aside className="cash-payment"><span className="cash-payment-icon">₱</span><h3>{tr("Registrar pago",language)}</h3><p>{tr("Selecciona el método que se utilizará al cobrar una cuenta.",language)}</p><label>{tr("Método de pago",language)}<select value={cashMethod} onChange={e=>setCashMethod(e.target.value)}><option value="Efectivo">{tr("Efectivo",language)}</option><option value="Tarjeta">{tr("Tarjeta",language)}</option><option value="Transferencia">{tr("Transferencia",language)}</option><option value="Depósito">{tr("Depósito",language)}</option></select></label><div className="cash-methods"><span>EFECTIVO</span><span>TARJETA</span><span>TRANSFERENCIA</span></div><small>El cobro quedará guardado en el historial de Cobros.</small></aside></div><p className="module-warning">Los cobros se registran en la base de datos y quedan asociados a la cuenta correspondiente.</p></section>}
   {page==='Carta y precios'&&role==='Administrador'&&<section className="panel"><div className="panel-head"><div><span className="tag">ADMINISTRACIÓN DEL MENÚ</span><h2>Editar carta y precios</h2><p>Agrega productos y modifica nombres, descripciones y precios. Solo el administrador puede hacerlo.</p></div></div><form className="admin-menu-add-form" onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;const data=Object.fromEntries(new FormData(form).entries());try{await addMenuItem({...data,price:Number(data.price)});form.reset();setNotice('Nuevo producto guardado y publicado en la carta.');}catch(error){setNotice(error.message);}}}><label>Nombre del producto<input name="name" required placeholder="Ej. Arroz cantonés"/></label><label>Categoría<select name="category" required>{categories.map(cat=><option key={cat.name} value={cat.name}>{cat.name}</option>)}</select></label><label>Descripción<input name="description" required placeholder="Describe el plato o bebida"/></label><label>Precio (RD$)<input name="price" type="number" min="0" step="1" required placeholder="450"/></label><label>URL de imagen (opcional)<input name="image" type="url" placeholder="https://..."/></label><button className="primary" type="submit">＋ Agregar artículo al menú</button></form>{categories.map(cat=><div className="admin-menu-category" key={cat.name}><h3>{cat.name}</h3><div className="admin-menu-edit-grid">{menuItems.filter(item=>item.category===cat.name).map(item=><article className="admin-menu-edit-item" key={item.id}><img src={item.image} alt={item.name} onError={handleImageError}/><div><label>Nombre<input value={item.name} onChange={e=>updateMenuItem(item.id,'name',e.target.value)}/></label><label>Descripción<textarea value={item.description} onChange={e=>updateMenuItem(item.id,'description',e.target.value)}/></label><label>Precio (RD$)<input type="number" min="0" value={item.price} onChange={e=>updateMenuItem(item.id,'price',e.target.value)}/></label><button type="button" onClick={()=>deleteMenuItem(item.id)}>Retirar del menú</button></div></article>)}</div></div>)}<p className="module-warning">Los cambios guardados se publican en el menú digital y quedan disponibles para todos los dispositivos.</p></section>}
   {page==='Menú QR'&&<section className="panel qr-panel"><div><span className="eyebrow">ACCESO DIRECTO AL MENÚ</span><h2>Escanea para ver nuestro menú</h2><p>Consulta el menú digital. El camarero toma tu orden en la mesa.</p><a className="primary" href="/menu-qr.png" target="_blank" rel="noreferrer">Abrir código QR</a></div><div className="admin-menu-qr"><img src="/menu-qr.png" alt="Código QR del menú digital Asia Gourmet" onError={e=>{e.currentTarget.style.display="none";}}/><b>ASIA GOURMET · MENÚ</b></div></section>}
   {page==='Órdenes de entrega'&&<section className="panel module-panel"><div className="panel-head"><div><span className="tag">CENTRO DE DELIVERY</span><h2>Órdenes de entrega</h2><p>Seguimiento de pedidos a domicilio y actualización del estado del repartidor.</p></div><strong className="module-count">{(records['Órdenes de entrega']||[]).filter(x=>x.Servicio==='Delivery').length} pedidos</strong></div><div className="module-records">{(records['Órdenes de entrega']||[]).filter(x=>x.Servicio==='Delivery').map(order=><article className="module-record" key={order.id}><div><span><small>Pedido</small><b>{order['Número de orden']}</b></span><span><small>Cliente</small><b>{order.Cliente}</b></span><span><small>Dirección</small><b>{order.Dirección}</b></span><span><small>Detalle</small><b>{order.Platos}</b></span><span><small>Estado</small><b>{order['Estado de entrega']}</b></span></div><div className="user-actions">{order['Estado de entrega']==='PENDING'&&<button type="button" onClick={()=>updateDeliveryStatus(order.id,'IN_ROUTE')}>Iniciar ruta</button>}{order['Estado de entrega']!=='DELIVERED'&&<button type="button" onClick={()=>updateDeliveryStatus(order.id,'DELIVERED')}>Marcar entregado</button>}</div></article>)}</div></section>}
   {page==='Cierre de caja'&&<section className="panel cash-screen"><div className="panel-head"><div><span className="tag">CONTROL DE EFECTIVO</span><h2>Cierre de caja</h2><p>Conciliación de cobros del día y efectivo contado.</p></div><strong className="module-count">{cashCloseData?.orders?.orders||0} pedidos hoy</strong></div><div className="cash-summary">{(cashCloseData?.payments||[]).map(p=><article key={p.payment_method}><small>{({CASH:'Efectivo',CARD:'Tarjeta',TRANSFER:'Transferencias',DEPOSIT:'Depósitos'})[p.payment_method]||p.payment_method}</small><strong>RD$ {Number(p.amount).toLocaleString('es-DO')}</strong><small>{p.transactions} transacciones</small></article>)}<article><small>Balance pendiente</small><strong>RD$ {Number(cashCloseData?.orders?.pending||0).toLocaleString('es-DO')}</strong></article></div><form className="module-form" onSubmit={submitCashClose}><label>Efectivo contado (RD$)<input name="counted_cash" type="number" min="0" step="0.01" required/></label><label>Observaciones<input name="notes" placeholder="Diferencias, incidencias o comentarios"/></label><button className="primary" type="submit">Registrar cierre de caja</button></form><h3>Cierres realizados hoy</h3><div className="module-records">{(cashCloseData?.closures||[]).map(c=><article className="module-record" key={c.id}><div><span><small>Responsable</small><b>{c.Responsable}</b></span><span><small>Efectivo esperado</small><b>RD$ {Number(c['Efectivo esperado']).toLocaleString('es-DO')}</b></span><span><small>Efectivo contado</small><b>RD$ {Number(c['Efectivo contado']).toLocaleString('es-DO')}</b></span><span><small>Diferencia</small><b>RD$ {Number(c.Diferencia).toLocaleString('es-DO')}</b></span><span><small>Fecha</small><b>{new Date(c.Fecha).toLocaleString('es-DO')}</b></span></div></article>)}</div></section>}
   {page==='Cuentas pendientes'&&<section className="panel cash-screen"><div className="panel-head"><div><span className="tag">CAJA · SALDOS ABIERTOS</span><h2>Cuentas pendientes</h2><p>Pedidos que todavía tienen balance por cobrar.</p></div><strong className="module-count">{(records['Cuentas pendientes']||[]).length} cuentas</strong></div><label className="cash-method-select">Método de pago<select value={cashMethod} onChange={e=>setCashMethod(e.target.value)}><option>Efectivo</option><option>Tarjeta</option><option>Transferencia</option><option>Depósito</option></select></label><div className="cash-pending">{(records['Cuentas pendientes']||[]).map(account=><article className="cash-ticket" key={account.id}><div><b>{account['Mesa / orden']}</b><small>{account.Cliente} · {account.Referencia}</small></div><strong>{account.Monto}</strong><span className="cash-pending-state">{account['Estado de pago']==='PARTIAL'?'ABONO PARCIAL':'PENDIENTE'}</span><button type="button" className="cash-charge" disabled={!Number(account.Total)} onClick={()=>registerCashPayment(account)}>Registrar cobro</button></article>)}{!(records['Cuentas pendientes']||[]).length&&<p className="cash-empty">No hay cuentas pendientes.</p>}</div></section>}
   {page==='Cobros'&&<section className="panel module-panel"><div className="panel-head"><div><span className="tag">HISTORIAL DE CAJA</span><h2>Cobros registrados</h2><p>Pagos confirmados por el personal de caja.</p></div><strong className="module-count">{(records['Cobros']||[]).length} pagos</strong></div><div className="module-records">{(records['Cobros']||[]).map(payment=><article className="module-record" key={payment.id}><div><span><small>Referencia</small><b>{payment.Referencia}</b></span><span><small>Cliente</small><b>{payment.Cliente}</b></span><span><small>Monto</small><b>{payment.Monto}</b></span><span><small>Método</small><b>{payment['Método de pago']}</b></span><span><small>Fecha</small><b>{payment.created_at?new Date(payment.created_at).toLocaleString('es-DO'):'—'}</b></span></div></article>)}</div></section>}
   {page==='Mis cuentas'&&<section className="panel module-panel"><div className="panel-head"><div><span className="tag">SERVICIO · MIS PEDIDOS</span><h2>Mis cuentas</h2><p>Pedidos registrados por tu usuario y su estado de preparación y pago.</p></div><strong className="module-count">{(records['Mis cuentas']||[]).length} pedidos</strong></div><div className="module-records">{(records['Mis cuentas']||[]).map(order=><article className="module-record" key={order.id}><div><span><small>Pedido</small><b>{order['Número de orden']}</b></span><span><small>Mesa</small><b>{order.Mesa}</b></span><span><small>Detalle</small><b>{order.Platos}</b></span><span><small>Estado cocina</small><b>{order.Estado}</b></span><span><small>Balance</small><b>{order.Monto}</b></span></div></article>)}</div></section>}
   {['Reportes','Reportes fiscales'].includes(page)&&<section className="panel module-panel"><div className="panel-head"><div><span className="tag">INFORMACIÓN OPERATIVA</span><h2>{page}</h2><p>Resumen de pedidos, cobros, ingresos y gastos registrados en el sistema.</p></div><strong className="module-count">{reportData?new Date(reportData.generatedAt).toLocaleTimeString('es-DO'):'Actualizando…'}</strong></div>
    <h3>Resumen del mes · RD$</h3><div className="cash-summary">{[['Pedidos','Comandas'],['Cobros','Cobros'],['Ingresos','Ingresos'],['Gastos','Gastos']].map(([label,key])=>{const row=reportData?.month?.find(x=>x.module===key);return <article key={key}><small>{label}</small><strong>{key==='Comandas'?(row?.records||0):'RD$ '+Number(row?.amount||0).toLocaleString('es-DO')}</strong><small>{row?.records||0} registros</small></article>;})}</div>
    <h3>Actividad de hoy</h3><div className="module-records">{(reportData?.today||[]).map(row=><article className="module-record" key={row.module}><div><span><small>Módulo</small><b>{row.module}</b></span><span><small>Registros</small><b>{row.records}</b></span><span><small>Total calculado</small><b>RD$ {Number(row.amount||0).toLocaleString('es-DO')}</b></span></div></article>)}</div>
    <p className="module-warning">Los importes se calculan con los registros capturados en la plataforma. Este resumen es operativo y no sustituye comprobantes fiscales ni reportes oficiales.</p>
   </section>}
   {['Inventario','Existencias','Entradas y salidas','Alertas de stock','Reportes','Reportes fiscales'].includes(page)&&<section className="panel module-panel"><div className="panel-head"><div><span className="tag">CONTROL DE EXISTENCIAS</span><h2>{page}</h2><p>Inventario centralizado con entradas, salidas y alertas de stock mínimo.</p></div><strong className="module-count">{inventoryItems.length} productos</strong></div>
    <div className="cash-summary"><article><small>Productos activos</small><strong>{inventoryItems.length}</strong></article><article><small>Alertas de stock</small><strong>{inventoryItems.filter(x=>Number(x.current_stock)<=Number(x.minimum_stock)).length}</strong></article><article><small>Movimientos registrados</small><strong>{stockMovements.length}</strong></article></div>
    {['Administrador','Gerencia','Almacén'].includes(role)&&<><form className="module-form" onSubmit={addInventoryItem}><label>Producto<input name="name" required placeholder="Nombre del insumo o producto"/></label><label>Categoría<input name="category" placeholder="Ej. bebidas, cocina, limpieza"/></label><label>Unidad<input name="unit" required defaultValue="unidad"/></label><label>Código SKU<input name="sku" placeholder="Código opcional"/></label><label>Stock mínimo<input name="minimum_stock" type="number" min="0" step="0.001" defaultValue="0"/></label><button className="primary" type="submit">＋ Agregar producto</button></form>
    {inventoryItems.length>0&&<form className="module-form" onSubmit={addStockMovement}><label>Producto<select name="item_id" required defaultValue=""><option value="" disabled>Selecciona un producto</option>{inventoryItems.map(item=><option key={item.id} value={item.id}>{item.name} · Stock: {item.current_stock} {item.unit}</option>)}</select></label><label>Movimiento<select name="movement_type"><option value="PURCHASE">Entrada / compra</option><option value="SALE">Salida / consumo</option><option value="LOSS">Merma / pérdida</option><option value="ADJUSTMENT_IN">Ajuste positivo</option><option value="ADJUSTMENT_OUT">Ajuste negativo</option></select></label><label>Cantidad<input name="quantity" type="number" min="0.001" step="0.001" required/></label><label>Costo unitario<input name="unit_cost" type="number" min="0" step="0.01"/></label><label>Referencia<input name="reference" placeholder="Factura o referencia"/></label><label>Nota<input name="notes" placeholder="Detalle del movimiento"/></label><button className="primary" type="submit">Registrar movimiento</button></form>}</>}
    {page!=='Entradas y salidas'&&<><h3>Existencias actuales</h3><div className="module-records">{inventoryItems.filter(item=>page!=='Alertas de stock'||Number(item.current_stock)<=Number(item.minimum_stock)).map(item=><article className="module-record" key={item.id}><div><span><small>Producto</small><b>{item.name}</b></span><span><small>Categoría</small><b>{item.category||'Sin categoría'}</b></span><span><small>Existencia</small><b>{Number(item.current_stock).toLocaleString('es-DO')} {item.unit}</b></span><span><small>Mínimo</small><b>{Number(item.minimum_stock).toLocaleString('es-DO')} {item.unit}</b></span><span><small>Estado</small><b>{Number(item.current_stock)<=Number(item.minimum_stock)?'Stock bajo':'Disponible'}</b></span></div></article>)}</div></>}
    {page!=='Existencias'&&<><h3>Movimientos recientes</h3><div className="module-records">{stockMovements.map(m=><article className="module-record" key={m.id}><div><span><small>Fecha</small><b>{new Date(m.created_at).toLocaleString('es-DO')}</b></span><span><small>Producto</small><b>{m.item_name}</b></span><span><small>Tipo</small><b>{m.movement_type}</b></span><span><small>Cantidad</small><b>{Number(m.quantity).toLocaleString('es-DO')}</b></span><span><small>Responsable</small><b>{m.recorded_by||'—'}</b></span></div></article>)}</div></>}
   </section>}
   {page==='Usuarios y permisos'&&<section className="panel"><div className="panel-head"><div><h2>Usuarios y permisos</h2><p>Crea accesos individuales, asigna puestos y activa o desactiva cuentas. Las contraseñas nunca se muestran.</p></div><strong className="module-count">{staffUsers.length} usuarios</strong></div>
    <form className="module-form" onSubmit={async e=>{e.preventDefault();try{const response=await fetch('/api/users',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'create',...staffForm})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se pudo crear el usuario.');setStaffUsers(old=>[data.user,...old]);setStaffForm({username:'',displayName:'',role:'Camarero',password:''});setNotice('Usuario creado correctamente.');}catch(error){setNotice(error.message);}}}>
     <label>Nombre de usuario<input value={staffForm.username} onChange={e=>setStaffForm({...staffForm,username:e.target.value})} pattern="[a-zA-Z0-9_]{3,40}" placeholder="ej. camarero02" required/></label>
     <label>Nombre del colaborador<input value={staffForm.displayName} onChange={e=>setStaffForm({...staffForm,displayName:e.target.value})} placeholder="Nombre y apellido" required/></label>
     <label>Puesto<select value={staffForm.role} onChange={e=>setStaffForm({...staffForm,role:e.target.value})}>{['Gerencia','Recursos Humanos','HOST / Anfitrión','Camarero','Cocina','Caja','Almacén','Contabilidad','Limpieza','Delivery','Administrador'].map(r=><option key={r}>{r}</option>)}</select></label>
     <label>Contraseña inicial<input type="password" minLength="8" value={staffForm.password} onChange={e=>setStaffForm({...staffForm,password:e.target.value})} required/></label>
     <button className="primary" type="submit">＋ Crear usuario</button>
    </form>
    {staffLoading?<p>Cargando usuarios…</p>:<div className="module-records">{staffUsers.map(u=><article className="module-record" key={u.id}><div><span><small>Usuario</small><b>{u.username}</b></span><span><small>Nombre</small><b>{u.display_name}</b></span><span><small>Puesto</small><select value={u.role} disabled={u.username===authUser.username} onChange={async e=>{const role=e.target.value;try{const response=await fetch('/api/users',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'update-role',id:u.id,role})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se pudo cambiar el puesto.');setStaffUsers(old=>old.map(x=>x.id===u.id?data.user:x));setNotice('Puesto actualizado.');}catch(error){setNotice(error.message);}}}>{['Administrador','Gerencia','Recursos Humanos','HOST / Anfitrión','Camarero','Cocina','Caja','Almacén','Contabilidad','Limpieza','Delivery'].map(role=><option key={role}>{role}</option>)}</select></span><span><small>Estado</small><b>{u.is_active?'Activo':'Desactivado'}</b></span><span><small>Último acceso</small><b>{u.last_login_at?new Date(u.last_login_at).toLocaleString('es-DO'):'Sin acceso registrado'}</b></span></div><div className="user-actions"><button type="button" onClick={async()=>{try{const response=await fetch('/api/users',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'set-active',id:u.id,active:!u.is_active})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se pudo actualizar.');setStaffUsers(old=>old.map(x=>x.id===u.id?data.user:x));setNotice('Estado del usuario actualizado.');}catch(error){setNotice(error.message);}}}>{u.is_active?'Desactivar':'Activar'}</button><input type="password" minLength="8" placeholder="Nueva contraseña" value={resetPasswords[u.id]||''} onChange={e=>setResetPasswords(old=>({...old,[u.id]:e.target.value}))}/><button type="button" onClick={async()=>{const password=resetPasswords[u.id]||'';if(password.length<8){setNotice('Escribe una contraseña de al menos 8 caracteres.');return;}try{const response=await fetch('/api/users',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'reset-password',id:u.id,password})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se pudo restablecer.');setStaffUsers(old=>old.map(x=>x.id===u.id?data.user:x));setResetPasswords(old=>({...old,[u.id]:''}));setNotice('Contraseña restablecida. El usuario deberá cambiarla al entrar.');}catch(error){setNotice(error.message);}}}>Restablecer contraseña</button></div></article>)}</div>}
   </section>}
   {page==='Punto de venta'&&<section className="panel pos-panel"><div className="panel-head"><div><span className="tag">VENTA · COMANDAS · CAJA</span><h2>Tomar pedido</h2><p>Selecciona la mesa, agrega productos y envía la orden directamente a cocina y a cuentas pendientes.</p></div><strong className="module-count">{posCart.reduce((n,x)=>n+x.qty,0)} artículos</strong></div><div className="pos-top-fields"><label>Tipo de servicio<select value={posServiceType} onChange={e=>setPosServiceType(e.target.value)}><option value="SALON">Consumo en salón</option><option value="TAKEAWAY">Para llevar</option><option value="DELIVERY">Delivery</option></select></label>{posServiceType==='SALON'&&<label>Mesa<select value={posTable} onChange={e=>setPosTable(e.target.value)}>{tables.map(t=><option value={t.id} key={t.id}>Mesa {t.id} · {t.status}</option>)}</select></label>}<label>Nombre del cliente<input value={posCustomer} onChange={e=>setPosCustomer(e.target.value)} placeholder="Opcional"/></label>{posServiceType==='DELIVERY'&&<label>Dirección de entrega<input value={posDeliveryAddress} onChange={e=>setPosDeliveryAddress(e.target.value)} placeholder="Dirección completa y referencia" required/></label>}</div><div className="pos-layout"><div className="pos-products"><h3>Productos del menú</h3><div className="pos-product-grid">{posProducts.map(p=><article className="pos-product" key={p.id}><div><b>{p.name}</b><strong>RD$ {p.price.toLocaleString('es-DO')}</strong></div><button type="button" className="primary" onClick={()=>addToCart(p)}>＋ Agregar</button></article>)}</div></div><aside className="pos-cart"><h3>Orden actual</h3>{posCart.length===0?<p className="pos-empty">Todavía no has agregado productos.</p>:posCart.map(item=><div className="pos-cart-row" key={item.id}><div><b>{tr(item.name,language)}</b><small>RD$ {item.price.toLocaleString('es-DO')} c/u</small></div><div className="pos-qty"><button type="button" onClick={()=>changeCartQty(item.id,-1)}>−</button><b>{item.qty}</b><button type="button" onClick={()=>changeCartQty(item.id,1)}>＋</button></div><strong>RD$ {(item.price*item.qty).toLocaleString('es-DO')}</strong></div>)}<label>Nota para cocina<textarea value={posNote} onChange={e=>setPosNote(e.target.value)} placeholder="Ej. sin cebolla, salsa aparte…"/></label><div className="pos-total"><span>Total de la cuenta</span><b>RD$ {posTotal.toLocaleString('es-DO')}</b></div><button type="button" className="primary pos-send" disabled={!posCart.length} onClick={sendPosOrder}>Enviar a cocina y Caja</button></aside></div><p className="module-warning">La orden se guarda en la base de datos y se envía a Cocina y Caja.</p></section>}
   {['Comandas','Preparación'].includes(page)&&<section className="panel kitchen-panel kitchen-screen"><div className="kitchen-screen-top"><div><span className="tag">MONITOR DE PRODUCCIÓN · ASIA GOURMET</span><h2>{tr(page==='Comandas'?'Pantalla de cocina':'Estación de preparación',language)}</h2><p>{tr("Órdenes recibidas",language)} · {tr("En preparación",language)} · {tr("Listas para entregar",language)}</p></div><div className="kitchen-live"><i/> COCINA ACTIVA</div></div><div className="kitchen-summary"><article><small>{tr("Órdenes recibidas",language)}</small><strong>{rows.length}</strong></article><article><small>{tr("En preparación",language)}</small><strong>{rows.filter(x=>x.Estado==='En preparación').length}</strong></article><article><small>{tr("Listas para entregar",language)}</small><strong>{rows.filter(x=>x.Estado==='Listo').length}</strong></article></div><div className="kitchen-orders">{rows.map(r=><article className="kitchen-order kitchen-ticket" key={r.id}><div className="kitchen-order-head"><div><small>ORDEN</small><b>{r['Número de orden']}</b></div><span>{r['Mesa']||'Preparación interna'} · {r['Servicio']||'Cocina'}</span><em className={'kitchen-status '+String(r['Estado']||'').toLowerCase().replaceAll(' ','-')}>{r['Estado']}</em></div><div className="kitchen-order-body">{page==='Comandas'?<><h3>{r['Platos']||r['Detalle']}</h3><p><b>Observaciones:</b> {r['Modificaciones']||'Sin modificaciones'}</p><small>Hora de entrada: {r['Hora']||'No registrada'}</small></>:<><h3>{r['Platos']||r['Plato']}</h3><p><b>Nota de cocina:</b> {r['Modificaciones']||'Sin modificaciones'}</p></>}</div><div className="kitchen-actions">{r['Estado']!=='En preparación'&&r['Estado']!=='Listo'&&<button className="primary" onClick={()=>updateKitchenStatus(r.id,'En preparación')}>{tr("Iniciar preparación",language)}</button>}{r['Estado']!=='Listo'&&<button className="kitchen-ready" onClick={()=>updateKitchenStatus(r.id,'Listo')}>{tr("Marcar listo",language)}</button>}{r['Estado']==='Listo'&&<span className="kitchen-complete">✓ {tr("LISTA PARA ENTREGAR",language)}</span>}</div></article>)}</div><p className="module-warning">Al marcar una comanda como lista se genera una cuenta pendiente sin marcarla como pagada. El total queda pendiente de cálculo si la orden no procede del punto de venta.</p></section>}
   {page!=='Resumen'&&!['Mesas','Mis mesas','Mesas pendientes','En limpieza','Caja','Cuentas bancarias','Menú QR','Usuarios y permisos','Comandas','Preparación','Inventario','Existencias','Entradas y salidas','Alertas de stock'].includes(page)&&<section className="panel module-panel"><div className="panel-head"><div><span className="tag">MÓDULO OPERATIVO</span><h2>{moduleConfig[page]?.[0]||page}</h2><p>Herramientas iniciales para registrar, consultar y organizar información del módulo.</p></div><strong className="module-count">{rows.length} registros</strong></div>
    <form className="module-form" onSubmit={addRecord}>{fields.slice(1).map((field,i)=><label key={field}>{field}{/fecha/i.test(field)?<input name={field} type="date"/>:/monto|cantidad|personas|efectivo|existencia|mínimo/i.test(field)?<input name={field} type="number" min="0" step="0.01" placeholder={field} required={i===0}/>:<input name={field} placeholder={'Escribe '+field.toLowerCase()} required={i===0}/>}</label>)}<button className="primary" type="submit">+ Agregar registro</button></form>
    <div className="module-toolbar"><h3>Registros de {page.toLowerCase()}</h3><input aria-label="Buscar registros" value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Buscar en este panel…"/></div>
    {rows.filter(r=>Object.values(r).join(' ').toLowerCase().includes(filter.toLowerCase())).length===0?<div className="module-empty"><b>No hay registros todavía</b><span>Utiliza el formulario para agregar el primer registro de este panel.</span></div>:<div className="module-records">{rows.filter(r=>Object.values(r).join(' ').toLowerCase().includes(filter.toLowerCase())).map(r=><article key={r.id} className="module-record"><div>{fields.slice(1).map(k=>r[k]&&<span key={k}><small>{k}</small><b>{r[k]}</b></span>)}</div><button type="button" onClick={()=>removeRecord(r.id)}>Eliminar</button></article>)}</div>}
    <p className="module-warning">Los registros de este módulo se guardan en la base de datos y quedan disponibles para los usuarios autorizados.</p>
   </section>}
   <footer>Asia Gourmet · Plataforma de gestión</footer>
  </main>
 </div></TranslateTree>
}



function App(){
 const [slide,setSlide]=useState(0);
 const [showAdmin,setShowAdmin]=useState(false);
 const [language,setLanguage]=useState('es');
 const [menuCategoryIndex,setMenuCategoryIndex]=useState(0);
 const [authUser,setAuthUser]=useState(null);
 const [authChecked,setAuthChecked]=useState(false);
 const [authLoading,setAuthLoading]=useState(false);
 const [authError,setAuthError]=useState('');
 const [loginName,setLoginName]=useState('');
 const [loginPassword,setLoginPassword]=useState('');
 const [newPassword,setNewPassword]=useState('');
 const [confirmPassword,setConfirmPassword]=useState('');
 useEffect(()=>{const timer=window.setInterval(()=>setSlide(current=>(current+1)%3),5500);return()=>window.clearInterval(timer);},[]);
 useEffect(()=>{let active=true;fetch('/api/menu',{cache:'no-store'}).then(async response=>({response,data:await response.json().catch(()=>({}))})).then(({response,data})=>{if(!active||!response.ok||!Array.isArray(data.items)||!data.items.length)return;setMenuItems(old=>{const merged=new Map(old.map(item=>[String(item.id),item]));for(const item of data.items)merged.set(String(item.id),item);return [...merged.values()].filter(item=>item.active!==false);});}).catch(()=>{});return()=>{active=false;};},[]);
 useEffect(()=>{if(!showAdmin){setAuthChecked(false);return;}let active=true;fetch('/api/auth',{credentials:'include'}).then(async response=>({response,data:await response.json()})).then(({response,data})=>{if(!active)return;if(response.ok&&data.authenticated)setAuthUser(data.user);else setAuthUser(null);}).catch(()=>{if(active)setAuthError('No se pudo verificar la sesión. Comprueba la conexión.');}).finally(()=>{if(active)setAuthChecked(true);});return()=>{active=false;};},[showAdmin]);
 async function authRequest(payload){const response=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(payload)});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se pudo completar la solicitud.');return data;}
 async function submitLogin(event){event.preventDefault();setAuthLoading(true);setAuthError('');try{const data=await authRequest({action:'login',username:loginName,password:loginPassword});setAuthUser(data.user);setLoginPassword('');}catch(error){setAuthError(error.message);}finally{setAuthLoading(false);}}
 async function submitPasswordChange(event){event.preventDefault();setAuthError('');if(newPassword!==confirmPassword){setAuthError('Las contraseñas no coinciden.');return;}setAuthLoading(true);try{await authRequest({action:'change-password',newPassword});setAuthUser(old=>({...old,mustChangePassword:false}));setNewPassword('');setConfirmPassword('');}catch(error){setAuthError(error.message);}finally{setAuthLoading(false);}}
 async function logout(){try{await authRequest({action:'logout'});}finally{setAuthUser(null);setLoginPassword('');setShowAdmin(false);}}
 const slides=[
  {image:'hero-1',photo:'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1800&q=90',eyebrow:{es:'SABORES QUE CONECTAN',en:'FLAVORS THAT CONNECT',zh:'连接美味'},title:{es:'Un viaje de sabores asiáticos en cada plato',en:'A journey of Asian flavors in every dish',zh:'每一道菜，都是亚洲风味之旅'},desc:{es:'Sushi, ramen y cocina asiática para disfrutar cada momento.',en:'Sushi, ramen and Asian cuisine to enjoy every moment.',zh:'寿司、拉面与亚洲美食，享受每一个时刻。'}},
  {image:'hero-2',photo:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1800&q=90',eyebrow:{es:'FRESCURA Y CALIDAD',en:'FRESHNESS AND QUALITY',zh:'新鲜与品质'},title:{es:'Una experiencia para compartir',en:'An experience to share',zh:'值得分享的美食体验'},desc:{es:'Una propuesta gastronómica inspirada en los sabores de Asia.',en:'A dining experience inspired by the flavors of Asia.',zh:'灵感源自亚洲风味的美食体验。'}},
  {image:'hero-3',photo:'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=1800&q=90',eyebrow:{es:'TU MOMENTO ASIA GOURMET',en:'YOUR ASIA GOURMET MOMENT',zh:'属于你的亚洲美食时刻'},title:{es:'Tradición asiática, sabor inolvidable',en:'Asian tradition, unforgettable flavor',zh:'亚洲传统，难忘滋味'},desc:{es:'Descubre nuestra carta y déjate sorprender.',en:'Explore our menu and let yourself be surprised.',zh:'探索我们的菜单，感受惊喜。'}}
 ];
 const t={
  es:{home:'Inicio',menu:'Menú',offers:'Ofertas',gallery:'Galería',contact:'Contacto',admin:'Panel administrativo',seeMenu:'Ver nuestro menú',welcome:'Bienvenidos a Asia Gourmet',intro:'Una experiencia culinaria asiática con el mejor sabor y calidad.',categories:'Descubre nuestra propuesta',menuTitle:'Sabores para disfrutar',menuNote:'Explora nuestras categorías y consulta el menú digital desde tu teléfono.',offersTitle:'Nuestras Ofertas',offersSub:'¡Disfruta más por menos!',special:'Especial de la casa',qrTitle:'Tu menú, a un escaneo',qrText:'Escanea el código QR para abrir directamente el menú digital de Asia Gourmet.',about:'Nuestra esencia',mission:'Misión',vision:'Visión',values:'Valores',contactTitle:'Estamos para recibirte',contactText:'Calle Benito González 21, Barrio Chino, Santo Domingo, República Dominicana.',channels:'Teléfono: (809) 682-2861 · Horario publicado: lunes a viernes 9:30 a. m.–10:00 p. m.; sábado 9:30 a. m.–10:30 p. m.; domingo 9:30 a. m.–11:30 p. m.',quality:'Comida de calidad',service:'Servicio confiable',delivery:'Entrega a domicilio',scan:'ESCANEA Y DESCUBRE'}
  ,en:{home:'Home',menu:'Menu',offers:'Offers',gallery:'Gallery',contact:'Contact',admin:'Admin panel',seeMenu:'View our menu',welcome:'Welcome to Asia Gourmet',intro:'An Asian culinary experience with the best flavor and quality.',categories:'Explore our selection',menuTitle:'Flavors to enjoy',menuNote:'Explore our categories and open the digital menu on your phone.',offersTitle:'Our Offers',offersSub:'Enjoy more for less!',special:'House special',qrTitle:'Your menu, one scan away',qrText:'Scan the QR code to open the Asia Gourmet digital menu.',about:'Our essence',mission:'Mission',vision:'Vision',values:'Values',contactTitle:'We look forward to welcoming you',contactText:'Calle Benito González 21, Barrio Chino, Santo Domingo, Dominican Republic.',channels:'Phone: +1 809-682-2861 · Published hours: Monday–Friday 9:30 a.m.–10:00 p.m.; Saturday 9:30 a.m.–10:30 p.m.; Sunday 9:30 a.m.–11:30 p.m.',quality:'Quality food',service:'Reliable service',delivery:'Home delivery',scan:'SCAN AND DISCOVER'}
  ,zh:{home:'首页',menu:'菜单',offers:'优惠',gallery:'图库',contact:'联系',admin:'管理面板',seeMenu:'查看菜单',welcome:'欢迎来到 Asia Gourmet',intro:'以优质风味呈现亚洲美食体验。',categories:'探索我们的美食',menuTitle:'享受亚洲风味',menuNote:'浏览美食分类，并通过手机打开电子菜单。',offersTitle:'优惠活动',offersSub:'享受更多美味！',special:'招牌推荐',qrTitle:'扫描即可查看菜单',qrText:'扫描二维码，直接打开 Asia Gourmet 电子菜单。',about:'我们的理念',mission:'使命',vision:'愿景',values:'价值观',contactTitle:'期待您的光临',contactText:'多米尼加共和国圣多明各唐人街 Benito González 街 21 号。',channels:'电话：+1 809-682-2861 · 公布营业时间：周一至周五 9:30–22:00；周六 9:30–22:30；周日 9:30–23:30。',quality:'优质美食',service:'可靠服务',delivery:'送餐到家',scan:'扫描并探索'}
 };
 const copy=t[language];
 const [menuItems,setMenuItems]=useState([
  {id:1,name:'Ramen miso',category:'Platos fuertes',description:'Caldo miso, fideos, vegetales frescos, huevo y cebollín.',price:450,image:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85'},
  {id:2,name:'Roll tempura',category:'Platos fuertes',description:'Roll de sushi crujiente, relleno especial y salsa de la casa.',price:525,image:'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85'},
  {id:3,name:'Pollo teriyaki',category:'Platos fuertes',description:'Pollo glaseado en salsa teriyaki, servido con ajonjolí.',price:575,image:'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=85'},
  {id:4,name:'Arroz jazmín',category:'Platos fuertes',description:'Arroz jazmín aromático, ideal para acompañar tus platos.',price:250,image:'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=85'},
  {id:5,name:'Chofán de pollo',category:'Platos fuertes',description:'Arroz salteado al wok con pollo, huevo y vegetales.',price:395,image:'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=85'},
  {id:6,name:'Rollos primavera',category:'Entradas',description:'Rollitos dorados y crujientes, acompañados de salsa agridulce.',price:275,image:'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85'},
  {id:7,name:'Gyozas de pollo',category:'Entradas',description:'Empanadillas japonesas doradas, con relleno jugoso.',price:325,image:'https://images.unsplash.com/photo-1563241984-6f6f6c6a6f6a?auto=format&fit=crop&w=900&q=85'},
  {id:8,name:'Edamame al vapor',category:'Entradas',description:'Vainas de soya al vapor con un toque de sal.',price:225,image:'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=900&q=85'},
  {id:9,name:'Sushi mixto',category:'Platos fuertes',description:'Selección variada de piezas de sushi para disfrutar y compartir.',price:650,image:'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=900&q=85'},
  {id:10,name:'Limonada natural',category:'Bebidas',description:'Limón fresco, hielo y un balance refrescante.',price:150,image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {id:11,name:'Té frío de jazmín',category:'Bebidas',description:'Infusión de jazmín servida fría, suave y aromática.',price:175,image:'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=85'},
  {id:12,name:'Jugo natural de chinola',category:'Bebidas',description:'Jugo de chinola preparado para acompañar tu comida.',price:180,image:'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=85'},
  {id:13,name:'Mochi de temporada',category:'Postres',description:'Postre japonés suave con relleno dulce.',price:250,image:'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=85'},
  {id:14,name:'Cheesecake de té verde',category:'Postres',description:'Porción cremosa con delicado sabor a té verde.',price:295,image:'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85'},
  {id:15,name:'Combo Asia para compartir',category:'Ofertas',description:'Combinación de sushi, entradas y acompañamiento para compartir.',price:1295,image:'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=900&q=85'},
  {id:16,name:'Combo wok + bebida',category:'Ofertas',description:'Un plato de arroz salteado y una bebida refrescante.',price:525,image:'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=900&q=85'},
  {id:17,name:'Presidente',category:'Cervezas',description:'Cerveza lager dominicana, servida bien fría.',price:210,image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {id:18,name:'Presidente Light',category:'Cervezas',description:'Cerveza ligera dominicana, ideal para acompañar.',price:210,image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {id:19,name:'Corona',category:'Cervezas',description:'Cerveza estilo lager, servida fría.',price:250,image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {id:20,name:'Heineken',category:'Cervezas',description:'Cerveza lager premium, servida fría.',price:275,image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {id:21,name:'Sopa wantán',category:'Sopas',description:'Caldo ligero con wantanes rellenos, vegetales y cebollín.',price:395,image:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85'},
  {id:22,name:'Sopa agripicante',category:'Sopas',description:'Sopa tradicional china con vegetales, tofu y toque agripicante.',price:375,image:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85'},
  {id:23,name:'Sopa de fideos con pollo',category:'Sopas',description:'Fideos en caldo caliente con pollo y vegetales.',price:425,image:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85'},
  {id:24,name:'Sopa de maíz con pollo',category:'Sopas',description:'Crema suave de maíz con pollo y un toque de cebollín.',price:395,image:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85'},
  {id:25,name:'Chow mein de pollo',category:'Comida típica china',description:'Fideos salteados al wok con pollo y vegetales frescos.',price:425,image:'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=85'},
  {id:26,name:'Res con brócoli',category:'Comida típica china',description:'Tiras de res salteadas con brócoli en salsa de la casa.',price:595,image:'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=85'},
  {id:27,name:'Pollo agridulce',category:'Comida típica china',description:'Pollo crujiente con salsa agridulce y vegetales.',price:525,image:'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=85'},
  {id:28,name:'Cerdo asado estilo chino',category:'Comida típica china',description:'Cerdo asado en marinada oriental, servido en porción individual.',price:575,image:'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=85'},
  {id:29,name:'Chofán especial mixto',category:'Comida típica china',description:'Arroz frito al wok con pollo, cerdo, camarones, huevo y vegetales.',price:495,image:'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=85'},
  {id:30,name:'Camarones salteados estilo chino',category:'Comida típica china',description:'Camarones al wok con vegetales y salsa oriental.',price:695,image:'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=85'},
  {id:31,name:'Agua natural',category:'Bebidas',description:'Agua embotellada, servida fría.',price:75,image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {id:32,name:'Refresco',category:'Bebidas',description:'Refresco individual bien frío.',price:100,image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {id:33,name:'Té chino caliente',category:'Bebidas',description:'Té caliente de tradición china, servido en taza.',price:150,image:'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=85'},
  {id:34,name:'Jugo de naranja natural',category:'Bebidas',description:'Jugo de naranja recién preparado.',price:180,image:'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=85'},
  {id:35,name:'Limonada de chinola',category:'Bebidas',description:'Limonada natural mezclada con chinola.',price:195,image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {id:36,name:'Jugo de cereza',category:'Bebidas',description:'Bebida frutal servida bien fría.',price:190,image:'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=85'},
  {id:37,name:'Jugo de piña',category:'Bebidas',description:'Jugo tropical de piña.',price:180,image:'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=85'},
  {id:38,name:'Jugo de mango',category:'Bebidas',description:'Jugo de mango natural.',price:190,image:'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=85'},
  {id:39,name:'Té de durazno frío',category:'Bebidas',description:'Té frío con sabor a durazno.',price:175,image:'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=85'},
  {id:40,name:'Soda de limón',category:'Bebidas',description:'Refresco gasificado de limón.',price:160,image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {id:41,name:'Agua con gas',category:'Bebidas',description:'Agua mineral con gas, servida fría.',price:125,image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {id:42,name:'Coca-Cola',category:'Bebidas',description:'Refresco individual frío.',price:110,image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {id:43,name:'Sprite',category:'Bebidas',description:'Refresco de limón individual.',price:110,image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {id:44,name:'Arroz blanco adicional',category:'Adicionales',description:'Porción adicional de arroz blanco.',price:150,image:'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=85'},
  {id:45,name:'Arroz frito adicional',category:'Adicionales',description:'Porción adicional de arroz frito.',price:195,image:'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=85'},
  {id:46,name:'Vegetales salteados',category:'Adicionales',description:'Vegetales frescos salteados al wok.',price:195,image:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85'},
  {id:47,name:'Porción de papas',category:'Adicionales',description:'Papas fritas doradas y crujientes.',price:175,image:'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85'},
  {id:48,name:'Salsa agridulce extra',category:'Adicionales',description:'Porción adicional de salsa de la casa.',price:50,image:'https://images.unsplash.com/photo-1472476443507-c7a5948772fc?auto=format&fit=crop&w=900&q=85'},
  {id:49,name:'Combo individual',category:'Combos',description:'Un plato fuerte a elegir con una bebida.',price:595,image:'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=900&q=85'},
  {id:50,name:'Combo para dos',category:'Combos',description:'Dos platos principales, dos bebidas y una entrada para compartir.',price:1395,image:'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=900&q=85'},
  {id:51,name:'Combo familiar',category:'Combos',description:'Selección de platos asiáticos, arroz y bebidas para compartir.',price:2295,image:'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=900&q=85'},
  {id:52,name:'Oferta wok + refresco',category:'Ofertas',description:'Plato de wok seleccionado acompañado de refresco.',price:499,image:'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=900&q=85'}
 ]);
 async function updateMenuItem(id,field,value){
  const current=menuItems.find(item=>String(item.id)===String(id));if(!current)return;
  const updated={...current,[field]:field==='price'?Number(value):value,active:true};
  setMenuItems(items=>items.map(item=>String(item.id)===String(id)?updated:item));
  try{const response=await fetch('/api/records',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'upsert',module:'Carta y precios',record:updated})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se pudo guardar el menú.');}
  catch(error){console.error('Menu save failed:',error.message);}
 }
 async function addMenuItem(item){
  const created={id:String(Date.now()),...item,image:item.image||categories.find(cat=>cat.name===item.category)?.image||categories[0].image,active:true};
  try{const response=await fetch('/api/records',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'upsert',module:'Carta y precios',record:created})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se pudo guardar el nuevo producto.');setMenuItems(items=>[...items,created]);}
  catch(error){console.error('Menu create failed:',error.message);throw error;}
 }
 async function deleteMenuItem(id){
  const current=menuItems.find(item=>String(item.id)===String(id));if(!current)return;
  const updated={...current,active:false};
  try{const response=await fetch('/api/records',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'upsert',module:'Carta y precios',record:updated})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'No se pudo retirar el producto.');setMenuItems(items=>items.filter(item=>String(item.id)!==String(id)));}
  catch(error){console.error('Menu removal failed:',error.message);throw error;}
 }
 const categories=[
  {name:'Entradas',desc:'Aperitivos para comenzar',image:'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85'},
  {name:'Platos fuertes',desc:'Sushi, ramen, wok y especialidades asiáticas',image:'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85'},
  {name:'Comida típica china',desc:'Clásicos chinos preparados al wok y al estilo de la casa',image:'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=85'},
  {name:'Sopas',desc:'Sopas orientales, caldos y fideos',image:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85'},
  {name:'Adicionales',desc:'Acompañamientos y extras para completar tu plato',image:'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=85'},
  {name:'Postres',desc:'Un dulce final',image:'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=85'},
  {name:'Bebidas',desc:'Jugos, refrescos, tés y bebidas refrescantes',image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {name:'Cervezas',desc:'Cervezas servidas frías',image:'https://images.unsplash.com/photo-1513558161293-ccadaeab6f4b?auto=format&fit=crop&w=900&q=85'},
  {name:'Ofertas',desc:'Promociones especiales de la casa',image:'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=900&q=85'},
  {name:'Combos',desc:'Combinaciones para una persona o para compartir',image:'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=900&q=85'}
 ];
 const isMenuPage=window.location.pathname.replace(/\/+$/,'')==='/menu';
 if(isMenuPage) return <TranslateTree language={language}><div className="ag-book-page">
  <div className="ag-book-top"><a href="/">← Asia Gourmet</a><span>ASIA GOURMET · CARTA DIGITAL</span><div className="ag-languages"><button className={language==='es'?'selected':''} onClick={()=>setLanguage('es')}>ES</button><button className={language==='en'?'selected':''} onClick={()=>setLanguage('en')}>EN</button><button className={language==='zh'?'selected':''} onClick={()=>setLanguage('zh')}>中文</button></div></div>
  <header className="ag-book-cover"><span className="ag-book-seal">鳥居</span><p>ASIA GOURMET · SANTO DOMINGO</p><h1>Nuestra carta</h1><span>中餐 · SUSHI · SABORES DE ASIA</span><small>Precios de referencia en RD$. Confirmar disponibilidad y precios vigentes al ordenar.</small></header>
  <nav className="ag-book-index" aria-label="Categorías de la carta">{categories.map((cat,index)=><button type="button" key={cat.name} className={menuCategoryIndex===index?'active':''} onClick={()=>setMenuCategoryIndex(index)}>{cat.name}</button>)}</nav>
  <main className="ag-single-page">
   <div className="ag-single-page-head"><span>篇章 {String(menuCategoryIndex+1).padStart(2,'0')} · ASIA GOURMET</span><h2>{categories[menuCategoryIndex].name}</h2><p>{categories[menuCategoryIndex].desc}</p></div>
   <div className="ag-single-page-items">{menuItems.filter(item=>item.category===categories[menuCategoryIndex].name&&item.active!==false).map(item=><article className="ag-page-dish" key={item.id}><img src={item.image} alt={item.name} loading="lazy" onError={handleImageError}/><div className="ag-page-dish-copy"><h3>{item.name}</h3><p>{item.description}</p></div><strong>RD$ {Number(item.price||0).toLocaleString('es-DO')}</strong></article>)}</div>
   {!menuItems.some(item=>item.category===categories[menuCategoryIndex].name&&item.active!==false)&&<p className="ag-book-empty">Próximamente en nuestra carta.</p>}
   <div className="ag-page-turn"><button type="button" disabled={menuCategoryIndex===0} onClick={()=>setMenuCategoryIndex(i=>Math.max(0,i-1))}>← Página anterior</button><span>Página {menuCategoryIndex+1} de {categories.length}</span><button type="button" disabled={menuCategoryIndex===categories.length-1} onClick={()=>setMenuCategoryIndex(i=>Math.min(categories.length-1,i+1))}>Página siguiente →</button></div>
  </main>
  <footer className="ag-book-footer"><b>谢谢 · Gracias por visitarnos</b><a href="/">Volver al inicio ↑</a><small>Asia Gourmet · Santo Domingo</small></footer>
 </div></TranslateTree>;
 if(showAdmin) return <TranslateTree language={language}><><div className="lobby-adminbar"><button onClick={()=>{setShowAdmin(false);setAuthError('');}}>← Volver al lobby público</button></div>{!authChecked?<div className="auth-shell"><section className="auth-card"><h1>ASIA GOURMET</h1><p>Verificando acceso seguro…</p></section></div>:!authUser?<div className="auth-shell"><form className="auth-card" onSubmit={submitLogin}><span className="auth-eyebrow">ACCESO SEGURO</span><h1>Panel administrativo</h1><p>Inicia sesión con tu usuario y contraseña asignados.</p><label>Usuario<input autoComplete="username" value={loginName} onChange={e=>setLoginName(e.target.value)} placeholder="administrador01" required/></label><label>Contraseña<input type="password" autoComplete="current-password" value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} required/></label>{authError&&<div className="auth-error">{authError}</div>}<button className="primary" type="submit" disabled={authLoading}>{authLoading?'Validando…':'Iniciar sesión'}</button></form></div>:authUser.mustChangePassword?<div className="auth-shell"><form className="auth-card" onSubmit={submitPasswordChange}><span className="auth-eyebrow">PRIMER INGRESO</span><h1>Cambia tu contraseña</h1><p>Por seguridad, debes reemplazar la contraseña temporal antes de entrar al sistema.</p><label>Nueva contraseña<input type="password" autoComplete="new-password" minLength={10} value={newPassword} onChange={e=>setNewPassword(e.target.value)} required/></label><label>Confirmar contraseña<input type="password" autoComplete="new-password" minLength={10} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required/></label>{authError&&<div className="auth-error">{authError}</div>}<button className="primary" type="submit" disabled={authLoading}>{authLoading?'Guardando…':'Guardar contraseña y continuar'}</button></form></div>:<Dashboard menuItems={menuItems} updateMenuItem={updateMenuItem} addMenuItem={addMenuItem} deleteMenuItem={deleteMenuItem} categories={categories} language={language} setLanguage={setLanguage} authUser={authUser} onLogout={logout}/>}</></TranslateTree>;
 return <TranslateTree language={language}><div className="public-site ag-lobby">
  <div className="ag-topline"><span>SABOR · CALIDAD · HOSPITALIDAD</span><span>ASIA GOURMET · SANTO DOMINGO</span></div>
  <header className="ag-header">
   <a className="ag-brand" href="#inicio"><span className="ag-logo-mark">鳥居</span><span><b><i>Asia</i> <em>Gourmet</em></b><small>SUSHI · COCINA ASIÁTICA · EXPERIENCIAS ÚNICAS</small></span></a>
   <nav className="ag-nav"><a href="#inicio">{copy.home}</a><a href="/menu">{copy.menu}</a><a href="#ofertas">{copy.offers}</a><a href="#galeria">{copy.gallery}</a><a href="#contacto">{copy.contact}</a></nav>
   <div className="ag-header-actions"><div className="ag-languages" aria-label="Seleccionar idioma"><button className={language==='es'?'selected':''} onClick={()=>setLanguage('es')}>🇪🇸 Español</button><button className={language==='en'?'selected':''} onClick={()=>setLanguage('en')}>🇺🇸 English</button><button className={language==='zh'?'selected':''} onClick={()=>setLanguage('zh')}>🇨🇳 中文</button></div><button className="ag-admin-button" onClick={()=>setShowAdmin(true)}>{copy.admin}</button></div>
  </header>
  <main>
   <section className="ag-hero" id="inicio">
    <div className="ag-hero-copy"><span className="ag-eyebrow">{slides[slide].eyebrow[language]}</span><p className="ag-welcome">{copy.welcome}</p><h1>{slides[slide].title[language]}</h1><p className="ag-hero-description">{slides[slide].desc[language]}</p><a className="ag-gold-button" href="/menu">{copy.seeMenu} <span>→</span></a></div>
    <div className="ag-hero-visual"><img className="ag-hero-photo" src={slides[slide].photo} alt="Especialidades asiáticas de Asia Gourmet" onError={handleImageError} fetchPriority="high"/><div className="ag-hero-photo-shade"></div><div className="ag-hero-photo-caption"><span>ASIA GOURMET</span><b>Una experiencia de sabor</b></div></div>
    <div className="ag-slide-controls"><button aria-label="Imagen anterior" onClick={()=>setSlide((slide+slides.length-1)%slides.length)}>‹</button><div>{slides.map((s,i)=><button key={s.image} aria-label={'Mostrar imagen '+(i+1)} className={slide===i?'active':''} onClick={()=>setSlide(i)}></button>)}</div><button aria-label="Imagen siguiente" onClick={()=>setSlide((slide+1)%slides.length)}>›</button></div>
   </section>
   <section className="ag-category-strip" id="menu">
    {categories.map(cat=><a href={'/menu#'+encodeURIComponent(cat.name)} className="ag-category-card" key={cat.name}><img className="ag-category-image" src={cat.image} alt={cat.name} onError={handleImageError} loading="lazy"/><div className="ag-category-caption"><b>{tr(cat.name,language)}</b><span>{tr(cat.desc,language)}</span></div></a>)}
   </section>
   <section className="ag-offer-banner" id="ofertas"><div className="ag-offer-copy"><span className="ag-eyebrow">ASIA GOURMET</span><h2>{copy.offersTitle}</h2><p>{copy.offersSub}</p><a href="/menu">{copy.seeMenu} →</a></div><div className="ag-sprite ag-offer-photo"></div><div className="ag-special-seal">{copy.special}</div></section>
   <section className="ag-qr-section" id="qr-menu"><div><span className="ag-eyebrow">{copy.scan}</span><h2>{copy.qrTitle}</h2><p>{copy.qrText}</p><a href="/menu" className="ag-gold-button">{copy.seeMenu} →</a></div><div className="ag-qr-card"><img src={'https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=12&data='+encodeURIComponent(window.location.origin+'/menu')} alt="Código QR para abrir el menú digital de Asia Gourmet"/><span>ASIA GOURMET · MENÚ DIGITAL</span></div></section>
   <section className="ag-gallery-section" id="galeria"><span className="ag-eyebrow">{copy.gallery}</span><h2>{copy.categories}</h2><div className="ag-gallery-grid">{categories.map(cat=><div className="ag-gallery-card" key={cat.name}><img className="ag-category-image" src={cat.image} alt={cat.name} loading="lazy"/><b>{tr(cat.name,language)}</b></div>)}</div></section>
   <section className="ag-values-section" id="nosotros"><span className="ag-eyebrow">{copy.about}</span><h2>{copy.welcome}</h2><div className="ag-values-grid"><article><span>01</span><h3>{copy.mission}</h3><p>Ofrecer una experiencia gastronómica asiática de calidad, con un servicio amable, atento y dedicado.</p></article><article><span>02</span><h3>{copy.vision}</h3><p>Ser un referente gastronómico en Santo Domingo, reconocido por el sabor, la calidad y la hospitalidad.</p></article><article><span>03</span><h3>{copy.values}</h3><p>Calidad, higiene, responsabilidad, respeto, honestidad y trabajo en equipo.</p></article></div></section>
   <section className="ag-contact-section" id="contacto"><div><span className="ag-eyebrow">ASIA GOURMET · BARRIO CHINO</span><h2>{copy.contactTitle}</h2><p>{copy.contactText}</p><p className="ag-contact-phone"><a href="tel:+18096822861">☎ (809) 682-2861</a></p><small>{copy.channels}</small><div className="ag-contact-links"><a href="https://www.google.com/maps/search/?api=1&query=Calle+Benito+Gonzalez+21+Santo+Domingo+Republica+Dominicana" target="_blank" rel="noreferrer">Cómo llegar en Google Maps ↗</a><a href="https://www.google.com/search?q=M+Y+Gourmet+Santo+Domingo" target="_blank" rel="noreferrer">Ver ficha pública del restaurante ↗</a></div></div><a href="#inicio" className="ag-gold-button">{copy.home} ↑</a></section>
  </main>
  <footer className="ag-footer"><div><span>♨</span><b>{copy.quality}</b></div><div><span>✧</span><b>{copy.service}</b></div><div><span>➤</span><b>{copy.delivery}</b></div><button onClick={()=>setShowAdmin(true)}>{copy.admin} →</button><small>© {new Date().getFullYear()} Asia Gourmet · Santo Domingo</small></footer>
 </div></TranslateTree>
}
export default App;
