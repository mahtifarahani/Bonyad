import type { UiStrings } from '@bonyad/ui/lib/ui-strings'

import type { LandingCopy } from '../types'

const esUiStrings: UiStrings = {
  Close: 'Cerrar',
  'Command Palette': 'Paleta de comandos',
  'Displays the mobile sidebar.': 'Muestra la barra lateral móvil.',
  'Go to next page': 'Ir a la página siguiente',
  'Go to previous page': 'Ir a la página anterior',
  Loading: 'Cargando',
  More: 'Más',
  'More pages': 'Más páginas',
  Next: 'Siguiente',
  'Next slide': 'Diapositiva siguiente',
  Previous: 'Anterior',
  'Previous slide': 'Diapositiva anterior',
  'Search for a command to run...': 'Buscar un comando...',
  Sidebar: 'Barra lateral',
  'Toggle Sidebar': 'Alternar barra lateral',
  'Bottom navigation': 'Navegación inferior',
  'Choose file': 'Elegir archivo',
  'Choose the month': 'Elegir el mes',
  'Choose the year': 'Elegir el año',
  Clear: 'Limpiar',
  Decrease: 'Disminuir',
  'Drop a file here': 'Suelta un archivo aquí',
  'Go to next month': 'Ir al mes siguiente',
  'Go to previous month': 'Ir al mes anterior',
  Increase: 'Aumentar',
  'Or choose one with the button below': 'O elige uno con el botón de abajo',
  'Pick a date': 'Elegir una fecha',
  'Pick a date range': 'Elegir un rango de fechas',
  Remove: 'Quitar',
  Options: 'Opciones',
  'Search options': 'Buscar opciones',
  Selected: 'Seleccionado',
  'Show options': 'Mostrar opciones',
  'Show password': 'Mostrar contraseña',
  Today: 'Hoy',
}

const es: LandingCopy = {
  meta: {
    title:
      'Bonyad · Paneles de administración React para cualquier idioma, RTL o LTR',
    description:
      'Construye paneles de administración React en cualquier idioma, RTL o LTR, con idioma y dirección configurados por separado. Sistema de diseño compartido, enrutamiento TanStack, permisos, tablas, formularios y comprobaciones automáticas.',
    sketchTitle: 'Sketch · Prototipa paneles de administración por chat',
    sketchDescription:
      'Sketch es una herramienta de prototipado por chat sobre Bonyad. Describe una página en lenguaje sencillo; un agente construye un panel Ravand real con datos de prueba junto al chat.',
  },
  brand: 'Bonyad',
  uiStrings: esUiStrings,
  nav: {
    mainLabel: 'Navegación principal',
    showcase: 'Demo en vivo',
    workflow: 'Funciones',
    agents: 'Agentes IA',
    packages: 'Paquetes',
    sketch: 'Sketch',
    docs: 'Docs',
    quickstart: 'Instalar',
    github: 'GitHub',
    getStarted: 'Empezar',
    languageLabel: 'Cambiar idioma',
    lightMode: 'Cambiar a modo claro',
    darkMode: 'Cambiar a modo oscuro',
  },
  common: {
    copied: 'Copiado',
    copyManual: 'Selecciona y copia manualmente',
    pauseAnimation: 'Pausar animación',
    playAnimation: 'Reanudar animación',
    pauseWaves: 'Pausar ondas',
    resumeWaves: 'Reanudar ondas',
  },
  hero: {
    badge: 'Código abierto para React',
    titleMain: 'Una sola base para',
    titleAccent: 'cada panel de control.',
    subtitle:
      'Empieza con rutas, permisos, formularios y tablas listos. Funciona en cualquier idioma, RTL o LTR, con idioma y dirección independientes. Incluye textos en inglés y persa, además de comprobaciones automáticas para equipos y agentes IA.',
    demoCta: 'Abrir el panel demo',
    secondaryCta: 'Ver reglas de IA',
    preview: 'Vista previa',
    example: 'Ejemplo',
    code: 'Código',
    order: 'Formulario',
    design: 'Sistema de diseño',
    mcp: 'Reglas IA',
    copyCode: 'Copiar código',
    stats: {
      components: 'Componentes UI',
      fields: 'Campos TanStack Form',
      recipes: 'Recetas de panel',
      servers: 'Servidores MCP',
    },
    playgroundControls: {
      language: 'Idioma de la vista',
      direction: 'Dirección de la vista',
    },
  },
  playground: {
    orderForm: {
      title: 'Nuevo pedido',
      saved: 'Guardado',
      draft: 'Borrador',
      customerLabel: 'Cliente',
      customerDefault: 'Sara Mohammadi',
      totalLabel: 'Importe total',
      deliveryLabel: 'Fecha de entrega',
      expressLabel: 'Envío exprés',
      submit: 'Crear pedido',
    },
    design: {
      title: 'Un botón en todo el panel',
      add: 'Añadir',
      remove: 'Quitar',
      qty: 'Cant.',
      size: 'Tamaño',
    },
    mcp: {
      title: 'Ejemplo de revisión de IA',
      uiNote:
        'Un agente importó un botón local. La revisión UI lo dirige de nuevo al sistema de diseño compartido.',
      ravandNote:
        'Un agente puso una llamada API en la página de lista. Ravand la señala y muestra dónde van las peticiones.',
      connect: 'Conecta tu agente',
    },
  },
  agents: {
    kicker: 'Agentes IA y CLI',
    title: 'Tu equipo y los agentes IA siguen las mismas reglas',
    p1: 'Tu equipo creó Pedidos. Ahora un agente debe crear Clientes. Mediante MCP encuentra los mismos componentes, lee sus props y sigue ejemplos reales del panel de demostración.',
    p2BeforeRavand:
      'Un solo comando CLI de @bonyad/ravand-mcp genera 18 archivos para cada módulo. Antes de fusionar, ejecuta ',
    p2Between: ' para detectar archivos o llamadas API fuera de sitio y ',
    p2AfterUi: ' para encontrar copias locales de componentes compartidos.',
    mcpPointer:
      'Para un panel, añade @bonyad/ui-mcp y @bonyad/ravand-mcp en la configuración MCP de tu asistente. Tu aplicación funciona sin ellos.',
    connect: 'Conecta tu agente',
    prototype: 'Prototipa con Sketch',
    moduleStructure: 'Estructura del módulo',
    copyScaffold: 'Copiar comando',
    footnote:
      'Muestra de los archivos generados. Instala @bonyad/ravand-mcp como dependencia de desarrollo para usar la CLI.',
  },
  workflow: {
    title: 'Lo que necesita cada panel',
    subtitle:
      'Ravand une TanStack Router, Query, Table y Form. Conservas las API que ya conoces y evitas repetir el cableado en cada pantalla.',
    viewImplementation: 'Ver implementación',
    steps: [
      {
        num: '01',
        title: 'Comparte la vista exacta',
        description:
          'Filtros, búsqueda, orden y paginación viajan en la URL. Filtra los pedidos para ver cómo cambia el enlace.',
        tag: '@bonyad/ravand/table',
      },
      {
        num: '02',
        title: 'Deja el formato fuera de tu API',
        description:
          'Los campos siguen la configuración regional: fechas jalali y dígitos persas en fa-IR; calendario gregoriano y separadores locales en otros idiomas. Tu API siempre recibe un número y una fecha ISO.',
        tag: '@bonyad/ui',
      },
      {
        num: '03',
        title: 'Reutiliza un formulario en un diálogo',
        description:
          'Usa el mismo formulario para la página completa y la edición rápida. Cambia una regla de validación una vez y aplica en ambos sitios.',
        tag: '@bonyad/ravand/form',
      },
      {
        num: '04',
        title: 'Define el acceso en la ruta',
        description:
          'Declara un permiso una sola vez. La barra lateral oculta las páginas restringidas y el guardia bloquea enlaces directos. Prueba a cambiar de rol.',
        tag: '@bonyad/ravand/router',
      },
    ],
    orders: {
      searchLabel: 'Buscar pedidos',
      searchPlaceholder: 'Buscar pedidos…',
      statuses: {
        all: 'Todos',
        paid: 'Pagado',
        pending: 'Pendiente',
        cancelled: 'Cancelado',
      },
      columns: {
        id: 'ID',
        customer: 'Cliente',
        total: 'Total',
        status: 'Estado',
      },
      customers: [
        'ParsTech Systems',
        'Negarestan Digital',
        'Ava Commerce',
        'Raha Studio',
      ],
      empty: 'No hay pedidos coincidentes',
    },
    inputs: {
      title: 'Campos adaptados al idioma',
      subtitle: 'Fechas e importes listos para tu API',
      dateLabel: 'Fecha de entrega',
      amountLabel: 'Importe de factura',
    },
    sharedForm: {
      title: 'Editar pedido',
      subtitle: 'Abre este formulario en un diálogo.',
      quickEdit: 'Edición rápida',
      dialogTitle: 'Edición rápida del pedido',
      dialogDescription: 'Guarda para actualizar el pedido en la página.',
      orderTitleLabel: 'Título del pedido',
      orderTitleDefault: 'Plan anual de equipo',
      amountLabel: 'Importe',
      saved: 'Guardado',
      saveChanges: 'Guardar cambios',
    },
    permissions: {
      userRole: 'Rol de usuario',
      viewer: 'Lector',
      admin: 'Admin',
      menu: 'Menú',
      orders: 'Pedidos',
      customers: 'Clientes',
      reports: 'Informes',
      available: 'Página de informes disponible',
      denied: 'Acceso a informes denegado',
    },
  },
  stack: {
    title: '¿Qué paquetes necesito?',
    subtitle:
      'Dos paquetes van en tu aplicación y dos son herramientas para tu asistente IA y la CLI. @bonyad/ravand completa a @bonyad/ui al construir un panel.',
    rolloutLink: 'Adoptar Bonyad en varios equipos',
    versionNote:
      'Los cuatro paquetes comparten el mismo número de versión; mantenlos sincronizados.',
    chooserLabel: 'Elige qué vas a construir',
    paths: {
      app: {
        label: 'Un sitio o app',
        summary:
          'Usa @bonyad/ui para componentes y tema, más @bonyad/ui-mcp si programas con un asistente IA.',
        appNote:
          'Dependencias de ejecución para cualquier app con React 19 y Tailwind CSS v4.',
        mcpNote:
          'Añade @bonyad/ui-mcp a la configuración MCP de tu asistente para que conozca los componentes y ejecute ui_doctor.',
      },
      panel: {
        label: 'Un panel de control',
        summary:
          'Añade @bonyad/ravand sobre @bonyad/ui y configura ambos servidores MCP para tu asistente IA.',
        appNote:
          '@bonyad/ravand necesita @bonyad/ui y sus dependencias pares de TanStack.',
        cliLabel:
          'Dependencia de desarrollo opcional para la CLI ravand (ravand add, ravand check):',
        mcpNote:
          'Un panel usa ui y ravand, así que tu asistente necesita ambos servidores. @bonyad/ravand-mcp no incluye los componentes UI.',
      },
    },
    groups: {
      inApp: 'En tu aplicación',
      forAssistant: 'Para tu asistente IA',
      claudeCode: 'Claude Code',
      otherAssistants: 'Otros asistentes (Cursor, Codex, .mcp.json)',
      mcpDisclaimer:
        'Instalar un paquete MCP por sí solo no hace nada hasta añadirlo a la configuración MCP del asistente. Tu app funciona sin ellos; añádelos también si programas con un asistente IA.',
    },
    pairsTitle: 'Cómo se emparejan los cuatro paquetes',
    pairs: {
      ui: 'Componentes y tema',
      panel: 'Capa de panel de control',
    },
    whenLabel: 'Cuándo',
    goesWithLabel: 'Va con',
    copyAppCommand: 'Copiar comando de instalación',
    copyCliCommand: 'Copiar comando CLI',
    copyClaudeCommand: 'Copiar comando de Claude Code',
    copyMcpJson: 'Copiar JSON mcpServers',
    packages: {
      '@bonyad/ui': {
        role: 'Dependencia app',
        what: 'Componentes shadcn/ui sobre Base UI, tokens de tema y campos adaptados a cualquier idioma, RTL o LTR.',
        when: 'Siempre — empieza aquí.',
        goesWith: 'Añade @bonyad/ui-mcp si usas un asistente IA.',
      },
      '@bonyad/ui-mcp': {
        role: 'Asistente IA · MCP',
        what: 'Enseña @bonyad/ui a tu asistente (componentes, props y ejemplos) y ejecuta comprobaciones ui_doctor.',
        when: 'Cuando programas con un asistente IA (nunca se importa en la app).',
        goesWith:
          'Junto a @bonyad/ui; en paneles añade también @bonyad/ravand-mcp.',
      },
      '@bonyad/ravand': {
        role: 'Dependencia app',
        what: 'Completa @bonyad/ui para paneles: rutas, tablas con estado en URL, formularios, diseños y diálogos en TanStack.',
        when: 'Cuando construyes un panel de administración.',
        goesWith: 'Necesita @bonyad/ui.',
      },
      '@bonyad/ravand-mcp': {
        role: 'MCP y CLI',
        what: 'Enseña @bonyad/ravand a tu asistente con recetas probadas e incluye la CLI ravand (ravand add, ravand check).',
        when: 'Con @bonyad/ravand — como MCP para IA o devDependency para la CLI sin IA.',
        goesWith: 'Junto a @bonyad/ravand y @bonyad/ui-mcp.',
      },
    },
  },
  sketch: {
    kicker: 'Sketch',
    title: 'Prototipa paneles por chat',
    subtitle:
      'Describe una pantalla con palabras claras, mira cómo se construye un panel Ravand real en vivo, haz clic en cualquier elemento para comentar y ejecútalo en local con tu propia clave IA.',
    seeSketch: 'Ver Sketch',
    runLocally: 'Ejecutar en local',
    terminalTitle: 'Ejecuta Sketch en tu equipo',
    copyLabel: 'Copiar comandos de Sketch',
    steps: [
      'Clona el repositorio y compila los paquetes del workspace.',
      'Copia el archivo de entorno y añade tu clave API en apps/sketch/.env.local.',
      'Inicia Sketch con pnpm --filter @bonyad/sketch dev.',
      'Abre http://localhost:6010 en tu navegador.',
    ],
  },
  sketchPage: {
    badge: 'Sketch',
    titleMain: 'Describe una pantalla.',
    titleAccent: 'Obtén un panel funcional.',
    subtitle:
      'Sketch es una herramienta de prototipado por chat basada en Bonyad. Describe una página en lenguaje sencillo; un agente crea un panel Ravand real con datos de ejemplo junto al chat.',
    open: 'Abrir Sketch',
    runLocally: 'Ejecutar Sketch',
    guide: 'Leer la guía',
    stepsTitle: 'De una frase a una pantalla aprobada',
    steps: [
      {
        title: 'Describe',
        body: 'Explica qué debe hacer la página; adjunta un archivo Swagger, una hoja o una captura.',
      },
      {
        title: 'Construye',
        body: 'El agente lee las recetas y componentes de Bonyad vía MCP y escribe un módulo Ravand real.',
      },
      {
        title: 'Refina',
        body: 'Señala cualquier elemento, comenta, edita el texto al vuelo y retrocede entre versiones.',
      },
      {
        title: 'Aprueba',
        body: 'Al aprobar se genera un resumen claro de lo acordado, listo para el equipo.',
      },
    ],
    featuresTitle: 'Construido sobre la misma base que tu panel',
    features: [
      {
        title: 'Paneles Ravand reales',
        body: 'Cada demo es una app TanStack Router con menús, permisos, listas y formularios: el código que envía tu equipo.',
      },
      {
        title: 'Comprobado en cada cambio',
        body: 'Importaciones, iconos, tokens de tema, clases lógicas, idioma y ravand check se validan antes de actualizar la vista.',
      },
      {
        title: 'Tu propia clave IA',
        body: 'Conecta cualquier endpoint compatible con Anthropic. La clave se queda en tu navegador; el servidor nunca la guarda.',
      },
      {
        title: 'Claro, oscuro y móvil',
        body: 'La vista previa incluye paleta de comandos, selector de tema y barra inferior móvil de un panel Bonyad real.',
      },
    ],
    runTitle: 'Ejecútalo tú mismo',
    runSubtitle:
      'Sketch necesita Node y Chromium. Clona el repositorio, configura tu endpoint en .env.local o en la app y arráncalo.',
    credit: 'Basado en Sketch de Vigen y Mahdi (47vigen.com)',
    demo: {
      caption:
        'Recorrido animado de Sketch: un mensaje pide una lista de pedidos, el agente construye un panel Ravand con barra lateral, barra de herramientas y tabla, un clic en el botón Crear añade un comentario para hacerlo primario y llamarlo Nuevo pedido, el agente actualiza el botón y la pantalla queda aprobada.',
      appName: 'Sketch',
      threadTitle: 'Panel de pedidos',
      route: '/orders',
      stages: ['Prompt', 'Build', 'Comentario', 'Aprobado'],
      prompt:
        'Una lista de pedidos con búsqueda, filtro de estado y botón crear',
      composerPlaceholder: 'Describe una página o pide un cambio…',
      waitingTitle: 'Vista previa',
      waitingBody: 'Tu panel Ravand aparecerá aquí',
      buildSteps: [
        'Leyendo recetas de Bonyad',
        'Escribiendo módulo Pedidos',
        'Comprobando vista previa',
      ],
      buildDone: 'El panel de pedidos está listo.',
      selectHint: 'Haz clic en cualquier elemento para comentar',
      selectActive: '1 elemento seleccionado',
      pinChip: '#1 · Botón Crear',
      comment: 'Haz este botón primario y llámalo Nuevo pedido',
      fixStep: 'Actualizando botón de la barra',
      fixDone: 'Estilo y etiqueta del botón actualizados.',
      approved: 'Aprobado',
      approvedNote: 'Resumen guardado para el equipo',
      panel: {
        brand: 'Bonyad',
        nav: ['Inicio', 'Pedidos', 'Clientes'],
        heading: 'Pedidos',
        search: 'Buscar pedidos…',
        filter: 'Estado: Todos',
        ctaBefore: 'Crear',
        ctaAfter: 'Nuevo pedido',
        columns: ['Pedido', 'Cliente', 'Estado'],
        rows: [
          {
            id: '#1042',
            customer: 'Sara Rahimi',
            status: 'Pagado',
            variant: 'default',
          },
          {
            id: '#1041',
            customer: 'Ali Moradi',
            status: 'Pendiente',
            variant: 'secondary',
          },
          {
            id: '#1040',
            customer: 'Neda Karimi',
            status: 'Cancelado',
            variant: 'destructive',
          },
        ],
      },
    },
  },
  cta: {
    title: 'Construye tu primer panel',
    subtitle:
      'Instala @bonyad/ui y @bonyad/ravand con sus dependencias pares y sigue la guía para conectar tus rutas y crear un formulario.',
    primary: 'Leer la guía',
    secondary: 'Ver en npm',
    cardTitle: 'Instalar paquetes del panel',
    packageManager: 'Gestor de paquetes',
    copyInstall: 'Copiar comando de instalación',
    mcpHint:
      '¿Programas con un asistente IA? Añade también @bonyad/ui-mcp y @bonyad/ravand-mcp a su configuración MCP.',
    mcpLink: 'Ver configuración MCP',
    footnote:
      'Para proyectos con React 19 y Tailwind CSS v4. ¿Solo un sitio sin panel? Empieza solo con @bonyad/ui.',
  },
  footer: {
    license: 'Licencia MIT',
    builtWith: 'Hecho con @bonyad/ui',
  },
}

export default es
