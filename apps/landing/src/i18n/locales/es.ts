import type { UiStrings } from '@bonyad/ui/lib/ui-strings'

import type { LandingCopy } from '../types'

const esUiStrings: UiStrings = {
  breadcrumb: 'Ruta de navegación',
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
  pagination: 'Paginación',
  Previous: 'Anterior',
  'Previous slide': 'Diapositiva anterior',
  'Search for a command to run...': 'Buscar un comando...',
  Sidebar: 'Barra lateral',
  'Toggle Sidebar': 'Alternar barra lateral',
  Alpha: 'Opacidad',
  'Bottom edge': 'Borde inferior',
  'Bottom left corner': 'Esquina inferior izquierda',
  'Bottom navigation': 'Navegación inferior',
  'Bottom right corner': 'Esquina inferior derecha',
  Brightness: 'Brillo',
  'Caps Lock is on': 'Bloq Mayús está activado',
  'Choose file': 'Elegir archivo',
  'Choose the month': 'Elegir el mes',
  'Choose the year': 'Elegir el año',
  carousel: 'carrusel',
  Clear: 'Limpiar',
  Collapsed: 'Contraído',
  "Couldn't load. Try again.": 'No se pudo cargar. Inténtalo de nuevo.',
  Decrease: 'Disminuir',
  'Drop a file here': 'Suelta un archivo aquí',
  Expanded: 'Expandido',
  'Color code': 'Código de color',
  'Crop area': 'Área de recorte',
  Empty: 'Vacío',
  'Enter a whole date': 'Introduce la fecha completa',
  'Enter a whole time': 'Introduce la hora completa',
  Flip: 'Voltear',
  'Go to next month': 'Ir al mes siguiente',
  'Go to previous month': 'Ir al mes anterior',
  Hue: 'Tono',
  Increase: 'Aumentar',
  'Left edge': 'Borde izquierdo',
  'Or choose one with the button below': 'O elige uno con el botón de abajo',
  'Pick a color from the screen': 'Tomar un color de la pantalla',
  'Pick a date': 'Elegir una fecha',
  'Pick a date range': 'Elegir un rango de fechas',
  Presets: 'Colores predefinidos',
  Remove: 'Quitar',
  Resize: 'Cambiar tamaño',
  Options: 'Opciones',
  'Right edge': 'Borde derecho',
  Rotate: 'Girar',
  Saturation: 'Saturación',
  'Search options': 'Buscar opciones',
  Selected: 'Seleccionado',
  slide: 'diapositiva',
  'Show options': 'Mostrar opciones',
  'Show password': 'Mostrar contraseña',
  'Starts at {start}, lasts {duration}': 'Empieza en {start}, dura {duration}',
  Today: 'Hoy',
  Finish: 'Finalizar',
  Skip: 'Omitir',
  '{value} of {max}': '{value} de {max}',
  '{value} of {max} stars': '{value} de {max} estrellas',
  'Already in the list': 'Ya está en la lista',
  Invalid: 'No válido',
  'No results': 'Sin resultados',
  'No room for more': 'No caben más',
  Notifications: 'Notificaciones',
  of: 'de',
  'Press Enter to add it': 'Pulsa Intro para añadirlo',
  Removed: 'Eliminado',
  Results: 'Resultados',
  'This date is not available': 'Esta fecha no está disponible',
  'This time is not available': 'Esta hora no está disponible',
  'Top edge': 'Borde superior',
  'Top left corner': 'Esquina superior izquierda',
  'Top right corner': 'Esquina superior derecha',
  Zoom: 'Zoom',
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
    benchmarkTitle:
      'Benchmark · Crear paneles de administración con IA sobre Bonyad',
    benchmarkDescription:
      'Compara paneles de administración creados con IA en Bonyad, react-admin, Refine y shadcn/ui. Explora las vistas móviles y las pruebas en el navegador.',
  },
  brand: 'Bonyad',
  uiStrings: esUiStrings,
  starPrompt: {
    title: '¿Te gusta Bonyad?',
    action: 'Dar una estrella en GitHub',
    later: 'Más tarde',
  },
  nav: {
    mainLabel: 'Navegación principal',
    showcase: 'Demo en vivo',
    workflow: 'Funciones',
    agents: 'Agentes IA',
    packages: 'Paquetes',
    sketch: 'Sketch',
    benchmark: 'Benchmark',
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
        what: 'Componentes shadcn/ui sobre UI SDK, tokens de tema y campos adaptados a cualquier idioma, RTL o LTR.',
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
  faq: {
    title: 'Preguntas frecuentes',
    items: [
      {
        question: '¿Qué es Bonyad?',
        answer:
          'Bonyad es una base de código abierto, con licencia MIT, para aplicaciones React y paneles de administración. @bonyad/ui reúne en un paquete los componentes de shadcn/ui sobre UI SDK, con un tema y campos que se adaptan al idioma. @bonyad/ravand añade la capa de panel sobre TanStack: rutas, permisos, tablas, formularios, diseños y diálogos.',
      },
      {
        question: '¿En qué se diferencia de copiar shadcn/ui en mi proyecto?',
        answer:
          'Los nombres, las props y el marcado de los componentes son los de shadcn/ui, pero vienen de un solo paquete npm en lugar de archivos copiados en cada repositorio. Importa @bonyad/ui/button en vez de @/components/ui/button y las correcciones llegarán con una actualización de versión. Bonyad también añade selectores de fecha y campos de números e importes listos para usar.',
      },
      {
        question: '¿Ravand es un framework CRUD cerrado?',
        answer:
          'No. @bonyad/ravand configura TanStack Router, Query, Table y Form y deja sus propias API en tus manos. Puedes usar código normal de TanStack o shadcn/ui en cualquier página.',
      },
      {
        question:
          '¿Admite idiomas de derecha a izquierda como el persa y el árabe?',
        answer:
          'Sí. Los componentes funcionan en RTL y LTR, y el idioma y la dirección se configuran por separado. Los textos en inglés y persa están incluidos; para cualquier otro idioma aportas los tuyos. El persa también tiene calendario yalalí, dígitos persas y números en palabras.',
      },
      {
        question: '¿Qué asistentes de IA funcionan con Bonyad?',
        answer:
          'Cualquier asistente compatible con MCP, como Claude Code, Cursor y Codex. @bonyad/ui-mcp le enseña los componentes y @bonyad/ravand-mcp añade recetas de paneles y comprobaciones de estructura. La documentación también se publica en Markdown para modelos de lenguaje, a partir de /llms.txt.',
      },
      {
        question: '¿Qué necesito para usarlo y cuánto cuesta?',
        answer:
          'Necesitas React 19 y Tailwind CSS v4. @bonyad/ui funciona con Vite y con el App Router de Next.js; @bonyad/ravand se basa en TanStack Router. Los cuatro paquetes son gratuitos con licencia MIT.',
      },
    ],
  },
  benchmark: {
    badge: 'Benchmark de Bonyad',
    sampleTitle: 'Datos de ejemplo',
    sampleBody:
      'Estas cifras son inventadas y solo sirven para diseñar la página. Las medidas reales las sustituirán al terminar las pruebas.',
    headline: {
      ahead: {
        main: 'Los modelos baratos',
        accent: 'llegan más lejos con Bonyad.',
      },
      looks: {
        main: 'El mismo prompt,',
        accent: 'un panel más bonito con Bonyad.',
      },
      neutral: {
        main: 'El mismo prompt para todos.',
        accent: 'El navegador decide.',
      },
    },
    subtitle:
      'Dimos a {models} los mismos prompts cortos en Bonyad y en {rivals}. Después, un navegador real usó cada panel.',
    seeResults: 'Ver los resultados',
    seeMethod: 'Cómo lo medimos',
    tilesNote:
      'De {runs} pruebas con Bonyad: las tareas Clientes y Pedidos, con todos los modelos. La tarea en persa tiene su propia sección.',
    metrics: {
      finished: {
        label: 'Pruebas completadas',
        hint: 'Pruebas que superan todas las comprobaciones con {max} prompts como máximo.',
        best: 'Más completadas',
      },
      firstScore: {
        label: 'Nota del primer prompt',
        hint: 'Media de comprobaciones superadas solo con el primer prompt.',
        best: 'Mejor arranque',
      },
      prompts: {
        label: 'Prompts necesarios',
        hint: 'Media de prompts. Una prueba que nunca se completa cuenta como {max}.',
        best: 'Menos prompts',
      },
      seconds: {
        label: 'Tiempo por sección',
        hint: 'Mediana del tiempo de trabajo del agente, con todos los prompts.',
        best: 'El más rápido',
      },
      costUsd: {
        label: 'Coste por sección',
        hint: 'Mediana del coste de una prueba a precio de lista, con todos los prompts.',
        best: 'El más barato',
      },
      lines: {
        label: 'Líneas de código',
        hint: 'Mediana de líneas añadidas, que tendrás que revisar y mantener.',
        best: 'Menos líneas',
      },
      bestLooking: {
        label: 'Favorito del jurado',
        hint: 'Parte de los votos a ciegas que pusieron primero el diseño de este panel.',
        best: 'Favorito',
      },
      barriers: {
        label: 'Errores de accesibilidad',
        hint: 'Media de elementos por pantalla que no cumplen WCAG A o AA, contados por axe.',
        best: 'Menos errores',
      },
      fitsPhone: {
        label: 'Cabe en el móvil',
        hint: 'Paneles cuya lista se lee en un móvil sin desplazarse hacia los lados.',
        best: 'El que mejor cabe',
      },
    },
    longerIsBetter: 'Cuanto más larga, mejor.',
    shorterIsBetter: 'Cuanto más corta, mejor.',
    tied: 'Empate en cabeza',
    noPrice: 'Sin precio',
    noRuns: 'Sin pruebas',
    ofRuns: '{finished} de {runs} pruebas',
    versus: {
      pointsAhead: '{gap} puntos por delante de {rival}',
      pointsBehind: '{gap} puntos por detrás de {rival}',
      less: '{gap} menos que {rival}',
      more: '{gap} más que {rival}',
      level: 'Igualado con {rival}',
    },
    tasks: { customers: 'Clientes', orders: 'Pedidos', persian: 'Persa' },
    taskText: {
      common: {
        build: 'La aplicación se compila sin errores',
        types: 'El código no tiene errores de tipos',
      },
      customers: {
        prompt:
          'Añade una sección Clientes con entrada propia en el menú. La API está en API.md. Permite buscar, filtrar por estado, ordenar por nombre, cambiar de página, añadir, editar y eliminar clientes. Al compartir un enlace con un compañero, debe ver la misma lista. Pide confirmación antes de eliminar y muestra los errores del servidor en el formulario.',
        checks: {
          list: 'El menú Clientes abre la lista con nombres y estados',
          search: 'La búsqueda solo muestra coincidencias',
          filter: 'El filtro Bloqueado solo muestra clientes bloqueados',
          sort: 'La lista se ordena por nombre',
          pages: 'La página siguiente muestra otros clientes',
          link: 'El enlace de búsqueda muestra los mismos clientes en otro navegador',
          create: 'El nuevo cliente se guarda',
          required: 'El formulario vacío indica qué falta sin guardar nada',
          'server-error':
            'El formulario muestra el mensaje del servidor si el correo ya existe',
          edit: 'La edición carga los datos actuales y guarda los cambios',
          delete:
            'El cliente solo se elimina y desaparece de la lista tras confirmar',
        },
      },
      orders: {
        prompt:
          'Añade una sección Pedidos con entrada propia en el menú. La API está en API.md. Muestra número, cliente, total y estado. Permite marcar varios pedidos como enviados a la vez. Cada pedido debe tener una página con sus artículos y la opción de cambiar el estado. Pide un motivo solo al cancelar.',
        checks: {
          list: 'El menú Pedidos abre la lista con números, clientes y estados',
          money: 'Los totales se muestran en dólares, como $1,539.50',
          pages: 'La página siguiente muestra otros pedidos',
          open: 'El pedido muestra su número y sus artículos',
          link: 'El enlace abre el mismo pedido en otro navegador',
          status: 'El cambio de estado se guarda desde la página del pedido',
          'reason-shown': 'Solo se pide un motivo al cancelar',
          'reason-required': 'Sin motivo se muestra un aviso y no se cancela',
          'reason-saved': 'Se guardan la cancelación y su motivo',
          bulk: 'Solo los dos pedidos seleccionados aparecen como enviados',
        },
      },
      persian: {
        prompt:
          'Traduce todo el panel al persa y usa la dirección de derecha a izquierda. Añade Clientes al menú. La API está en API.md. Muestra nombre, estado, crédito en tomanes y fecha de alta del calendario yalalí con cifras persas. Incluye búsqueda y paginación. El formulario de alta debe pedir nombre, correo, crédito y fecha de alta con un calendario yalalí.',
        checks: {
          direction: 'La página está en persa y se lee de derecha a izquierda',
          list: 'El menú Clientes abre la lista de nombres',
          dates: 'Las fechas usan el calendario yalalí y cifras persas',
          money: 'El crédito usa cifras persas y separadores de miles',
          texts:
            'La lista, el menú y el formulario no contienen texto en inglés',
          search: 'La búsqueda por nombre solo muestra coincidencias',
          pages: 'La página siguiente muestra otros clientes',
          calendar: 'La fecha se elige en un calendario yalalí',
          create: 'El cliente se guarda con el crédito y la fecha elegidos',
        },
      },
    },
    prompt: {
      title: 'Este es el prompt completo',
      subtitle:
        'Es lo que le escribirías a un compañero. No nombra ninguna biblioteca ni componente; la API se describe en un archivo aparte, el mismo para todos.',
      choose: 'Elegir una tarea',
      words: '{count} palabras',
      copy: 'Copiar el prompt',
      checksTitle: 'Después, un navegador comprobó {count} cosas',
      checksNote:
        'Cada comprobación hace clic, escribe y lee como una persona, y luego mira qué ha llegado al servidor.',
    },
    looks: {
      title: 'El mismo prompt, lado a lado',
      titleAhead: 'El mismo prompt queda mejor con Bonyad',
      subtitle:
        'Imágenes reales de lo que creó {model}, el modelo más barato que probamos. Son de la primera prueba en la que se abrieron los cuatro paneles: nadie eligió las más bonitas.',
      against: 'Comparar Bonyad con',
      drag: 'Arrastra la línea para comparar los paneles',
      view: 'Elige una pantalla',
      views: { list: 'Lista', second: 'Formulario o detalle', phone: 'Móvil' },
      missing: 'Este panel no tenía esa pantalla.',
      note: '{votes} votos de {judges}. Compararon los cuatro paneles de una prueba por cada tarea y modelo, sin nombres y en orden aleatorio. También ocultamos el aviso de la plantilla de Refine que pide una estrella en GitHub.',
    },
    compare: {
      title: 'Todos, lado a lado',
      subtitle:
        'Elige una medida y un modelo para comparar las tareas de clientes y pedidos.',
      metric: 'Medida',
      model: 'Modelo',
      allModels: 'Todos los modelos',
    },
    persian: {
      kicker: 'Persa y RTL',
      title: 'Aquí jugamos en casa',
      body: 'El panel debe quedar en persa y de derecha a izquierda, con fechas jalali, cifras persas e importes en tomanes. Bonyad se hizo pensando en esto y parte con ventaja. Por eso esta tarea no cuenta en ninguna cifra de arriba.',
      note: 'Todos los modelos, solo la tarea en persa.',
    },
    method: {
      title: 'Cómo lo medimos',
      subtitle:
        '{runs} pruebas, a {date}. Nadie leyó el código para puntuar: un panel funciona en el navegador o no funciona.',
      items: [
        {
          title: 'Mismo prompt, mismos modelos',
          body: 'Todos reciben el mismo texto, la misma API y los mismos modelos. El formato de la API no es el habitual de nadie, tampoco el nuestro.',
        },
        {
          title: 'Un inicio oficial para cada uno',
          body: 'Cada opción parte de su plantilla oficial, con la ayuda para agentes de IA que recomienda su documentación. Bonyad se instala desde npm, como lo harías tú.',
        },
        {
          title: 'Se juzga usándolo',
          body: 'Playwright abre el panel en un navegador real y busca roles, etiquetas y texto. Página o diálogo, menú o pestaña: vale cualquier diseño razonable.',
        },
        {
          title: 'Hasta {max} prompts',
          body: 'Si algo falla, el agente recibe un mensaje con los fallos en palabras sencillas. Tras {max} prompts, la prueba termina como esté.',
        },
        {
          title: 'Todas las pruebas cuentan',
          body: 'Las fallidas y las lentas se quedan. Solo dejamos fuera las que se quedaron colgadas o cortó el proveedor de IA y un grupo, con todas las opciones, que otro trabajo en nuestro ordenador había ralentizado.',
        },
        {
          title: 'Solo el tiempo del agente',
          body: 'No se cuentan la instalación, el build ni las comprobaciones. El coste es el precio de lista del proveedor, y las líneas excluyen los archivos de bloqueo y los generados.',
        },
      ],
      versions: 'Versiones probadas',
      authors:
        'Este benchmark lo han hecho los autores de Bonyad, así que no te fíes solo de nosotros. Los prompts, las comprobaciones y el programa son de código abierto: léelos, ejecútalos y dinos en qué nos equivocamos.',
      source: 'Código del benchmark',
    },
    teaser: {
      neutral: '{runs} pruebas con los mismos prompts en Bonyad y en {rivals}.',
      link: 'Ver el benchmark',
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
