export interface ModuleInfo {
  name: string;
  aboutTitle?: string;
  slug: string;
  description: string;
  shortDescription: string;
  aboutSummary: string;
  logo: string;
  logoAlt?: string;
  accentColor: string;
  tags: string[];
  status: 'active' | 'coming-soon' | 'beta';
}

export const coreModules: ModuleInfo[] = [
  {
    name: 'CORE',
    aboutTitle: 'CORE — Shipedge',
    slug: 'core',
    description:
      'Full WMS para centros de distribución y 3PLs. Arquitectura multi-tenant con workflows específicos por cliente, automatización de facturación e integración robótica.',
    shortDescription:
      'Full WMS multi-tenant para centros de distribución y 3PLs.',
    aboutSummary:
      'Full WMS para centros de distribución y 3PLs. Multi-tenant, facturación automatizada, integración robótica.',
    logo: '/logos/core.svg',
    logoAlt: 'Shipedge',
    accentColor: '#4FC3F7',
    tags: ['WMS', '3PL', 'Multi-Tenant', 'Robotics'],
    status: 'active',
  },
  {
    name: 'OMNIO',
    aboutTitle: 'OMNIO — OmniOrders',
    slug: 'omnio',
    description:
      'Gestión distribuida de órdenes con sincronización de inventario en tiempo real y enrutamiento inteligente por proximidad. Precisión zero-error en todos los canales.',
    shortDescription:
      'Gestión distribuida de órdenes y sincronización de inventario en tiempo real.',
    aboutSummary:
      'Gestión distribuida de órdenes. Proximity routing, order splitting, sync multi-canal.',
    logo: '/logos/omnio.svg',
    logoAlt: 'OmniOrders',
    accentColor: '#7db4e8',
    tags: ['OMS', 'Proximity Routing', 'Order Splitting', 'Go + Dragonfly'],
    status: 'active',
  },
  {
    name: 'XENVIO',
    slug: 'xenvio',
    description:
      'Rate shopping multi-carrier y generación de etiquetas — 50+ carriers. Rate shopping en tiempo real entre carriers regionales, internacionales y principales.',
    shortDescription:
      'Rate shopping multi-carrier y generación de etiquetas para 50+ carriers.',
    aboutSummary:
      'Multi-carrier rate shopping y labels. 50+ carriers, 100M+ labels generadas.',
    logo: '/logos/xenvio.svg',
    logoAlt: 'Xenvio',
    accentColor: '#ddb897',
    tags: ['Shipping', 'Rate Shopping', 'Labels', '50+ Carriers'],
    status: 'active',
  },
  {
    name: 'ION',
    aboutTitle: 'ION — iond.ai',
    slug: 'ion',
    description:
      'La plataforma de integración AI-native que hace cada conexión inteligente, sin esfuerzo y siempre activa. Powered by ionMind + ionFlow + ionCLI.',
    shortDescription:
      'Plataforma de integración AI-native con ionMind, ionFlow e ionCLI.',
    aboutSummary:
      'Plataforma de integración AI-native. ionMind + ionFlow + ionCLI.',
    logo: '/logos/ion.svg',
    logoAlt: 'iond',
    accentColor: '#b497dd',
    tags: ['iPaaS', 'Visual Flows', 'Headless Daemon', 'Auto-API'],
    status: 'active',
  },
  {
    name: 'EDGE',
    aboutTitle: 'EDGE — BinLogic',
    slug: 'edge',
    description:
      'Ejecución de warehouse y manejo de materiales — armonía entre humanos y robots. Integración nativa con ASRS, AMR y sistemas de automatización.',
    shortDescription:
      'Ejecución de warehouse y manejo de materiales junto a ASRS y AMR.',
    aboutSummary:
      'Ejecución de warehouse y manejo de materiales. Smart putaway, wave picking, labor management.',
    logo: '/logos/edge.svg',
    logoAlt: 'BinLogic',
    accentColor: '#66BB6A',
    tags: ['Warehouse', 'Execution', 'Material Handling', 'Labor Mgmt'],
    status: 'active',
  },
  {
    name: 'AI',
    aboutTitle: 'AI — Novacrest Intelligence',
    slug: 'ai',
    description:
      'Inteligencia centralizada del ecosistema. Dashboards unificados, business intelligence en tiempo real, insights con IA y reportes personalizados — todo en un solo lugar.',
    shortDescription:
      'Dashboards unificados, business intelligence, ML forecasting y Edge AI.',
    aboutSummary:
      'BI centralizado, ML forecasting, Edge AI, ISO 27001.',
    logo: '/logos/novacrest.svg',
    logoAlt: 'Novacrest',
    accentColor: '#97ddd2',
    tags: ['Intelligence', 'Dashboards', 'ML Forecasting', 'Analytics'],
    status: 'active',
  },
];

export const extendedModules: ModuleInfo[] = [
  {
    name: 'SHELFTER',
    slug: 'shelfter',
    description:
      'App móvil de control de inventario y gestión de stock en tiempo real. Escaneo de barcodes desde smartphones o quioscos, cycle counting en vivo y AI Catalog Builder.',
    shortDescription:
      'App móvil y de quiosco para control de inventario en tiempo real con escaneo de barcodes y AI Catalog Builder.',
    aboutSummary:
      'App móvil y de quiosco para control de inventario en tiempo real. Escaneo de barcodes, cycle counting en vivo y AI Catalog Builder.',
    logo: '/logos/shelfter.svg',
    accentColor: '#15DEF9',
    tags: ['Mobile Inventory', 'Barcode', 'AI Catalog', 'Cycle Counting'],
    status: 'active',
  },
  {
    name: 'TEMPLATEMAKR',
    slug: 'templatemakr',
    description:
      'Generación automatizada de documentos y etiquetas conformes a estándar a gran escala. Emisión instantánea de labels SSCC, GS1 y LTL sin añadir latencia operativa.',
    shortDescription:
      'Generación automatizada de etiquetas SSCC, GS1 y LTL conformes a estándar sin añadir latencia operativa.',
    aboutSummary:
      'Generación automatizada de documentos y etiquetas conformes a estándar. Emisión instantánea de labels SSCC, GS1 y LTL sin latencia adicional.',
    logo: '/logos/templatemakr.svg',
    accentColor: '#15DEF9',
    tags: ['Templates', 'GS1 / SSCC', 'LTL Labels', 'Compliance'],
    status: 'active',
  },
  {
    name: 'ENDZONE',
    slug: 'endzone',
    description:
      'Orquestación de entregas last-mile y red hub-to-truck. Transforma espacios retail, smart lockers y nodos asociados en puntos PUDO y BOPIS unificados.',
    shortDescription:
      'Orquestación last-mile y red hub-to-truck que unifica espacios retail y smart lockers en puntos PUDO y BOPIS.',
    aboutSummary:
      'Orquestación de entregas last-mile y red hub-to-truck. Puntos PUDO y BOPIS unificados sobre espacios retail y smart lockers.',
    logo: '/logos/endzone.svg',
    accentColor: '#05D3FE',
    tags: ['Last-Mile', 'PUDO Hubs', 'BOPIS', 'Delivery Network'],
    status: 'active',
  },
  {
    name: 'OMNIVENDE',
    slug: 'omnivende',
    description:
      'Plataforma de marketplace multi-vendor para lanzar centros comerciales online con tiendas independientes, checkout single-cart y gestión integrada de comisiones.',
    shortDescription:
      'Marketplace multi-vendor para lanzar centros comerciales online con tiendas independientes y checkout single-cart.',
    aboutSummary:
      'Plataforma de marketplace multi-vendor. Storefronts independientes, checkout single-cart, comisiones y fulfillment integrado.',
    logo: '/logos/omnivende.svg',
    accentColor: '#DD97B4',
    tags: ['Marketplace', 'Multi-Vendor', 'Single-Cart', 'Commissions'],
    status: 'active',
  },
  {
    name: 'FLUACY',
    slug: 'fluacy',
    description:
      'Motor de demand forecasting con machine learning y posicionamiento predictivo de stock. Anticipa quiebres de inventario, sugiere purchase orders y acerca stock al consumidor.',
    shortDescription:
      'Demand forecasting con machine learning para posicionamiento predictivo de stock y prevención de stockouts.',
    aboutSummary:
      'Motor de demand forecasting con machine learning. Posicionamiento predictivo de stock, prevención de stockouts y purchase orders.',
    logo: '/logos/fluacy.svg',
    accentColor: '#97DDD2',
    tags: ['ML Forecasting', 'Demand Planning', 'Stock Positioning', 'Predictive AI'],
    status: 'active',
  },
  {
    name: 'PROXIMITY',
    slug: 'proximity',
    description:
      'Enrutamiento inteligente por geolocalización y selección óptima de nodos de fulfillment. Calcula la ruta más corta en toda la red para reducir costos y tiempos de envío.',
    shortDescription:
      'Enrutamiento inteligente por geolocalización hacia el nodo de fulfillment más cercano para reducir costos y tránsito.',
    aboutSummary:
      'Inteligencia de enrutamiento por proximidad y geolocalización. Selección óptima de nodos de fulfillment para reducir costos y tránsito.',
    logo: '/logos/proximity.svg',
    accentColor: '#12F2F2',
    tags: ['Proximity Routing', 'Geolocation', 'Fulfillment Nodes', 'OMS'],
    status: 'active',
  },
];

export const modules: ModuleInfo[] = [...coreModules, ...extendedModules];
