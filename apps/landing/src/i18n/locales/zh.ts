import type { UiStrings } from '@bonyad/ui/lib/ui-strings'

import type { LandingCopy } from '../types'

const zhUiStrings: UiStrings = {
  breadcrumb: '面包屑导航',
  Close: '关闭',
  'Command Palette': '命令面板',
  'Displays the mobile sidebar.': '显示移动端侧边栏。',
  'Go to next page': '前往下一页',
  'Go to previous page': '前往上一页',
  Loading: '加载中',
  More: '更多',
  'More pages': '更多页面',
  Next: '下一页',
  'Next slide': '下一张',
  pagination: '分页',
  Previous: '上一页',
  'Previous slide': '上一张',
  'Search for a command to run...': '搜索要运行的命令……',
  Sidebar: '侧边栏',
  'Toggle Sidebar': '切换侧边栏',
  Alpha: '不透明度',
  'Bottom edge': '下边缘',
  'Bottom left corner': '左下角',
  'Bottom navigation': '底部导航',
  'Bottom right corner': '右下角',
  Brightness: '明度',
  'Caps Lock is on': '大写锁定已开启',
  'Choose file': '选择文件',
  'Choose the month': '选择月份',
  'Choose the year': '选择年份',
  carousel: '轮播',
  Clear: '清除',
  Collapsed: '已折叠',
  "Couldn't load. Try again.": '加载失败，请重试。',
  Decrease: '减少',
  'Drop a file here': '将文件拖放到此处',
  Expanded: '已展开',
  'Color code': '颜色代码',
  'Crop area': '裁剪区域',
  Empty: '空',
  'Enter a whole date': '请输入完整日期',
  'Enter a whole time': '请输入完整时间',
  Flip: '翻转',
  'Go to next month': '前往下个月',
  'Go to previous month': '前往上个月',
  Hue: '色相',
  Increase: '增加',
  'Left edge': '左边缘',
  'Or choose one with the button below': '或点击下方按钮选择文件',
  'Pick a color from the screen': '从屏幕取色',
  'Pick a date': '选择日期',
  'Pick a date range': '选择日期范围',
  Presets: '预设颜色',
  Remove: '移除',
  Resize: '调整大小',
  Options: '选项',
  'Right edge': '右边缘',
  Rotate: '旋转',
  Saturation: '饱和度',
  'Search options': '搜索选项',
  Selected: '已选中',
  slide: '幻灯片',
  'Show options': '显示选项',
  'Show password': '显示密码',
  'Starts at {start}, lasts {duration}': '开始于 {start}，持续 {duration}',
  Today: '今天',
  Finish: '完成',
  Skip: '跳过',
  '{value} of {max}': '{value} / {max}',
  '{value} of {max} stars': '{value} / {max} 星',
  'Already in the list': '已在列表中',
  Invalid: '无效',
  'No results': '没有结果',
  'No room for more': '已达上限',
  Notifications: '通知',
  of: '/',
  'Press Enter to add it': '按 Enter 键添加',
  Removed: '已移除',
  Results: '结果',
  'This date is not available': '该日期不可用',
  'This time is not available': '该时间不可用',
  'Top edge': '上边缘',
  'Top left corner': '左上角',
  'Top right corner': '右上角',
  Zoom: '缩放',
}

const zh: LandingCopy = {
  meta: {
    title: 'Bonyad · 适用于任意语言（RTL 或 LTR）的 React 管理后台基础架构',
    description:
      '构建支持任意语言、RTL 或 LTR 的 React 管理后台，语言与书写方向独立配置。提供共享设计系统、TanStack 路由、权限、表格、表单与自动化检查。',
    sketchTitle: 'Sketch · 通过对话构建管理后台原型',
    sketchDescription:
      'Sketch 是基于 Bonyad 构建的对话式原型工具。用自然语言描述页面，Agent 会在对话旁实时生成带模拟数据的真实 Ravand 管理后台。',
    benchmarkTitle: '基准测试 · 用 AI 在 Bonyad 上构建管理后台',
    benchmarkDescription:
      '对比 AI 使用 Bonyad、react-admin、Refine 和 shadcn/ui 构建的管理后台，查看移动端布局、设计投票和浏览器测试结果。',
  },
  brand: 'Bonyad',
  uiStrings: zhUiStrings,
  starPrompt: {
    title: '喜欢 Bonyad 吗？',
    action: '在 GitHub 上给星',
    later: '稍后再说',
  },
  nav: {
    mainLabel: '主导航',
    showcase: '在线演示',
    workflow: '后台功能',
    agents: 'AI Agent',
    packages: '包说明',
    sketch: 'Sketch',
    benchmark: '基准测试',
    docs: '文档',
    quickstart: '安装',
    github: 'GitHub',
    getStarted: '开始使用',
    languageLabel: '切换语言',
    lightMode: '切换到浅色模式',
    darkMode: '切换到深色模式',
  },
  common: {
    copied: '已复制',
    copyManual: '请手动选择并复制',
    pauseAnimation: '暂停动画',
    playAnimation: '播放动画',
    pauseWaves: '暂停波浪动画',
    resumeWaves: '继续波浪动画',
  },
  hero: {
    badge: '面向 React 的开源基础架构',
    titleMain: '一套统一底座，',
    titleAccent: '支撑每个管理后台。',
    subtitle:
      '路由、权限、表单与表格开箱即用。支持任意语言、RTL 或 LTR，语言与方向独立设置；内置英语与波斯语文案，并为团队与 AI 助手提供自动化校验。',
    demoCta: '打开演示后台',
    secondaryCta: '了解 AI 规范检查',
    preview: '实时预览',
    example: '示例',
    code: '代码',
    order: '订单表单',
    design: '设计系统',
    mcp: 'AI 规范',
    copyCode: '复制代码',
    stats: {
      components: 'UI 组件',
      fields: 'TanStack 表单字段',
      recipes: '完整后台示例',
      servers: 'MCP 服务',
    },
    playgroundControls: {
      language: '预览语言',
      direction: '预览方向',
    },
  },
  playground: {
    orderForm: {
      title: '新建订单',
      saved: '已保存',
      draft: '草稿',
      customerLabel: '客户',
      customerDefault: 'Sara Mohammadi',
      totalLabel: '订单总额',
      deliveryLabel: '交付日期',
      expressLabel: '加急配送',
      submit: '创建订单',
    },
    design: {
      title: '全后台统一的按钮组件',
      add: '增加',
      remove: '减少',
      qty: '数量',
      size: '尺寸',
    },
    mcp: {
      title: 'AI 代码检查示例',
      uiNote:
        'Agent 导入了本地按钮组件。UI 检查会引导它改用团队共享设计系统中的组件。',
      ravandNote:
        'Agent 将 API 请求写在了列表页中。Ravand 会标出问题并指出请求应放置的位置。',
      connect: '接入你的 Agent',
    },
  },
  agents: {
    kicker: 'AI Agent 与 CLI',
    title: '让团队与 AI Agent 遵循同一套规则',
    p1: '团队已经完成了订单模块，现在交由 Agent 构建客户模块。通过 MCP，它能查找同一套组件、读取属性，并参照演示后台中的真实代码实现。',
    p2BeforeRavand:
      '通过 @bonyad/ravand-mcp 的一条 CLI 命令即可为模块生成 18 个结构一致的文件。合并前运行 ',
    p2Between: ' 检查文件位置与 API 调用，使用 ',
    p2AfterUi: ' 发现共享组件的本地副本。',
    mcpPointer:
      '开发管理后台时，请将 @bonyad/ui-mcp 和 @bonyad/ravand-mcp 一并加入 AI 助手的 MCP 配置。应用本身不依赖它们运行。',
    connect: '接入你的 Agent',
    prototype: '使用 Sketch 构建原型',
    moduleStructure: '模块目录结构',
    copyScaffold: '复制生成命令',
    footnote:
      '以上为生成模块的部分文件。将 @bonyad/ravand-mcp 安装为开发依赖即可使用 CLI。',
  },
  workflow: {
    title: '每个管理后台都需要的能力',
    subtitle:
      'Ravand 将 TanStack Router、Query、Table 与 Form 衔接在一起。保留你熟悉的原生 API，省去每个新页面的重复样板代码。',
    viewImplementation: '查看实现代码',
    steps: [
      {
        num: '01',
        title: '用链接分享精确视图',
        description:
          '筛选、搜索、排序和分页状态全部保留在 URL 中。试着筛选订单，观察地址栏如何变化。',
        tag: '@bonyad/ravand/table',
      },
      {
        num: '02',
        title: '让格式细节远离 API',
        description:
          '输入控件自动适配地区格式：fa-IR 使用波斯历与波斯数字，其他语言使用公历与本地分隔符。后端 API 始终收到纯数字和 ISO 日期。',
        tag: '@bonyad/ui',
      },
      {
        num: '03',
        title: '同一表单复用于页面与弹窗',
        description:
          '完整编辑页与快速弹窗共用同一个表单组件。只需修改一次校验规则，两处同步生效。',
        tag: '@bonyad/ravand/form',
      },
      {
        num: '04',
        title: '在路由上声明访问权限',
        description:
          '权限只需声明一次：侧边栏自动隐藏无权页面，路由守卫拦截直接访问。试着切换用户角色。',
        tag: '@bonyad/ravand/router',
      },
    ],
    orders: {
      searchLabel: '搜索订单',
      searchPlaceholder: '搜索订单……',
      statuses: {
        all: '全部',
        paid: '已支付',
        pending: '待处理',
        cancelled: '已取消',
      },
      columns: {
        id: '编号',
        customer: '客户',
        total: '金额',
        status: '状态',
      },
      customers: [
        'ParsTech Systems',
        'Negarestan Digital',
        'Ava Commerce',
        'Raha Studio',
      ],
      empty: '没有匹配的订单',
    },
    inputs: {
      title: '适配语言的输入控件',
      subtitle: '直接输出可供 API 使用的日期与数值',
      dateLabel: '交付日期',
      amountLabel: '发票金额',
    },
    sharedForm: {
      title: '编辑订单',
      subtitle: '在弹窗中打开同一个表单。',
      quickEdit: '快速编辑',
      dialogTitle: '快速编辑订单',
      dialogDescription: '保存后将同步更新页面中的订单数据。',
      orderTitleLabel: '订单名称',
      orderTitleDefault: '团队年度套餐',
      amountLabel: '金额',
      saved: '已保存',
      saveChanges: '保存修改',
    },
    permissions: {
      userRole: '用户角色',
      viewer: '访客',
      admin: '管理员',
      menu: '菜单',
      orders: '订单',
      customers: '客户',
      reports: '报表',
      available: '可以访问报表页面',
      denied: '无权访问报表页面',
    },
  },
  stack: {
    title: '我需要安装哪些包？',
    subtitle:
      '两个包用于你的应用运行时，两个包用于 AI 助手与命令行工具。构建管理后台时，@bonyad/ravand 补全了 @bonyad/ui 所需的后台层能力。',
    rolloutLink: '在多团队中推广 Bonyad',
    versionNote: '四个包共享同一个版本号，请始终保持版本一致。',
    chooserLabel: '选择你要构建的项目类型',
    paths: {
      app: {
        label: '网站或应用',
        summary:
          '安装 @bonyad/ui 获取组件与主题；如果使用 AI 编程助手，建议同时接入 @bonyad/ui-mcp。',
        appNote: '适用于任意 React 19 + Tailwind CSS v4 应用的运行时依赖。',
        mcpNote:
          '将 @bonyad/ui-mcp 添加到助手的 MCP 配置中，让它查询组件并运行 ui_doctor 检查。',
      },
      panel: {
        label: '管理后台',
        summary:
          '在 @bonyad/ui 之上加入 @bonyad/ravand，并为 AI 助手同时配置两个 MCP 服务。',
        appNote: '@bonyad/ravand 依赖 @bonyad/ui 以及对应的 TanStack 生态包。',
        cliLabel: '可选开发依赖，用于 ravand CLI（ravand add、ravand check）：',
        mcpNote:
          '管理后台同时使用 ui 和 ravand，因此助手需要两个 MCP 服务。@bonyad/ravand-mcp 不包含 UI 组件目录。',
      },
    },
    groups: {
      inApp: '应用内安装',
      forAssistant: '为 AI 助手配置',
      claudeCode: 'Claude Code',
      otherAssistants: '其他助手（Cursor、Codex、.mcp.json）',
      mcpDisclaimer:
        '仅安装 MCP 包本身不会生效，必须将其加入助手的 MCP 配置中。你的应用不依赖它们运行——如果你使用 AI 助手编写代码，强烈建议一并配置。',
    },
    pairsTitle: '四个包的对应关系',
    pairs: {
      ui: '组件与主题',
      panel: '管理后台层',
    },
    whenLabel: '使用场景',
    goesWithLabel: '搭配说明',
    copyAppCommand: '复制应用安装命令',
    copyCliCommand: '复制 CLI 安装命令',
    copyClaudeCommand: '复制 Claude Code 命令',
    copyMcpJson: '复制 mcpServers JSON',
    packages: {
      '@bonyad/ui': {
        role: '应用依赖',
        what: '基于 UI SDK 的 shadcn/ui 组件库、主题 Token 与适配任意语言（RTL 或 LTR）的输入控件。',
        when: '始终需要——从这里开始。',
        goesWith: '使用 AI 助手时，同时配置 @bonyad/ui-mcp。',
      },
      '@bonyad/ui-mcp': {
        role: 'AI 助手 · MCP',
        what: '让 AI 助手掌握 @bonyad/ui 的组件、属性与示例，并提供 ui_doctor 自动检查。',
        when: '使用 AI 助手开发时配置（不会被应用代码导入）。',
        goesWith:
          '搭配 @bonyad/ui；若是管理后台，请同时加入 @bonyad/ravand-mcp。',
      },
      '@bonyad/ravand': {
        role: '应用依赖',
        what: '基于 TanStack 补全 @bonyad/ui 的后台能力：路由、URL 驱动表格、表单、布局与弹窗。',
        when: '构建管理后台时使用。',
        goesWith: '依赖 @bonyad/ui。',
      },
      '@bonyad/ravand-mcp': {
        role: 'MCP 与 CLI',
        what: '为 AI 助手提供经过测试的 @bonyad/ravand 实战示例，并附带 ravand CLI（ravand add、ravand check）。',
        when: '与 @bonyad/ravand 一起使用——作为 AI 的 MCP，或无 AI 时作为开发依赖运行 CLI。',
        goesWith: '搭配 @bonyad/ravand 与 @bonyad/ui-mcp。',
      },
    },
  },
  sketch: {
    kicker: 'Sketch',
    title: '通过对话构建后台原型',
    subtitle:
      '用自然语言描述页面，实时观看真实 Ravand 管理后台生成，点击任意元素留下批注，并可用你自己的 AI 密钥在本地运行。',
    seeSketch: '了解 Sketch',
    runLocally: '本地运行',
    terminalTitle: '在你的电脑上运行 Sketch',
    copyLabel: '复制 Sketch 运行命令',
    steps: [
      '克隆仓库并构建工作区中的包。',
      '复制环境变量模板，并在 apps/sketch/.env.local 中填写你的 API 密钥。',
      '运行 pnpm --filter @bonyad/sketch dev 启动 Sketch。',
      '在浏览器中打开 http://localhost:6010。',
    ],
  },
  sketchPage: {
    badge: 'Sketch',
    titleMain: '描述一个页面，',
    titleAccent: '得到可用后台。',
    subtitle:
      'Sketch 是基于 Bonyad 构建的对话式原型工具。用自然语言描述需求，Agent 会构建带模拟数据的真实 Ravand 后台，并在对话旁实时预览。',
    open: '打开 Sketch',
    runLocally: '运行 Sketch',
    guide: '阅读指南',
    stepsTitle: '从一句话到团队确认的页面',
    steps: [
      {
        title: '描述',
        body: '写下页面要完成的功能，也可以附上 Swagger 文件、表格或截图。',
      },
      {
        title: '构建',
        body: 'Agent 通过 MCP 读取 Bonyad 的示例与组件，编写出真实的 Ravand 模块。',
      },
      {
        title: '微调',
        body: '点选任意元素发表评论、原地修改文案，并可随时回退版本。',
      },
      {
        title: '确认',
        body: '点击确认后自动生成清晰的共识摘要，方便交付团队开发。',
      },
    ],
    featuresTitle: '与你的正式后台共用同一套底座',
    features: [
      {
        title: '真实的 Ravand 后台',
        body: '每个原型都是包含菜单、权限、列表与表单的 TanStack Router 应用，与团队上线代码结构一致。',
      },
      {
        title: '每次写入自动校验',
        body: '每次更新预览前都会检查导入路径、图标、主题变量、逻辑样式类、语言配置以及 ravand check。',
      },
      {
        title: '使用你自己的 AI 密钥',
        body: '支持任意兼容 Anthropic 的接口。密钥仅保存在浏览器中，服务端永不存储。',
      },
      {
        title: '浅色、深色与移动端',
        body: '预览内置命令面板、主题切换与移动端底部导航，还原真实的 Bonyad 后台体验。',
      },
    ],
    runTitle: '自己动手运行',
    runSubtitle:
      'Sketch 需要 Node 与 Chromium。克隆仓库后，在 .env.local 或应用内配置接口即可启动。',
    credit: '基于 Vigen 与 Mahdi 的 Sketch（47vigen.com）',
    demo: {
      caption:
        'Sketch 动画演示：用户输入订单列表需求，Agent 生成包含侧边栏、工具栏与表格的真实 Ravand 后台；点击创建按钮后添加评论要求改为主按钮并更名为新建订单，Agent 原地更新按钮并完成页面确认。',
      appName: 'Sketch',
      threadTitle: '订单后台',
      route: '/orders',
      stages: ['描述', '构建', '评论', '已确认'],
      prompt: '一个带搜索、状态筛选和创建按钮的订单列表',
      composerPlaceholder: '描述页面需求或提出修改……',
      waitingTitle: '实时预览',
      waitingBody: '你的 Ravand 后台将显示在这里',
      buildSteps: ['读取 Bonyad 示例', '编写订单模块', '校验预览结果'],
      buildDone: '订单后台已就绪。',
      selectHint: '点击任意元素添加评论',
      selectActive: '已选中 1 个元素',
      pinChip: '#1 · 创建按钮',
      comment: '把这个按钮改为主样式，文字改为新建订单',
      fixStep: '正在更新工具栏按钮',
      fixDone: '已更新按钮样式与文案。',
      approved: '已确认',
      approvedNote: '已为团队保存方案摘要',
      panel: {
        brand: 'Bonyad',
        nav: ['仪表盘', '订单', '客户'],
        heading: '订单',
        search: '搜索订单……',
        filter: '状态：全部',
        ctaBefore: '创建',
        ctaAfter: '新建订单',
        columns: ['订单', '客户', '状态'],
        rows: [
          {
            id: '#1042',
            customer: 'Sara Rahimi',
            status: '已支付',
            variant: 'default',
          },
          {
            id: '#1041',
            customer: 'Ali Moradi',
            status: '待处理',
            variant: 'secondary',
          },
          {
            id: '#1040',
            customer: 'Neda Karimi',
            status: '已取消',
            variant: 'destructive',
          },
        ],
      },
    },
  },
  faq: {
    title: '常见问题',
    items: [
      {
        question: 'Bonyad 是什么？',
        answer:
          'Bonyad 是面向 React 应用和管理后台的开源基础，采用 MIT 许可证。@bonyad/ui 将基于 UI SDK 的 shadcn/ui 组件、主题以及跟随语言环境的输入控件打包在一起。@bonyad/ravand 在 TanStack 之上提供后台层：路由、权限、表格、表单、布局和对话框。',
      },
      {
        question: '它和把 shadcn/ui 复制到项目里有什么不同？',
        answer:
          '组件的名称、属性和标记都与 shadcn/ui 相同，但它们来自一个 npm 包，而不是复制到每个仓库的文件。只需导入 @bonyad/ui/button 而不是 @/components/ui/button，修复就会随版本更新送达。Bonyad 还提供现成的日期选择器以及数字和金额输入控件。',
      },
      {
        question: 'Ravand 是封闭的 CRUD 框架吗？',
        answer:
          '不是。@bonyad/ravand 负责配置 TanStack Router、Query、Table 和 Form，并把它们原有的 API 完整交给你。任何页面都可以直接编写普通的 TanStack 或 shadcn/ui 代码。',
      },
      {
        question: '它支持波斯语、阿拉伯语等从右到左的语言吗？',
        answer:
          '支持。组件同时适用于 RTL 和 LTR，语言和方向可以分别设置。英语和波斯语文本已内置，其他语言由你传入文本。波斯语还提供波斯历、波斯数字以及数字转文字。',
      },
      {
        question: '哪些 AI 助手可以配合 Bonyad 使用？',
        answer:
          '任何支持 MCP 的助手都可以，包括 Claude Code、Cursor 和 Codex。@bonyad/ui-mcp 让助手了解组件，@bonyad/ravand-mcp 则提供后台示例和结构检查。文档也以 Markdown 形式提供给语言模型，入口是 /llms.txt。',
      },
      {
        question: '使用它需要什么，费用是多少？',
        answer:
          '需要 React 19 和 Tailwind CSS v4。@bonyad/ui 可用于 Vite 和 Next.js App Router；@bonyad/ravand 基于 TanStack Router。四个包均采用 MIT 许可证，免费使用。',
      },
    ],
  },
  benchmark: {
    badge: 'Bonyad 基准测试',
    sampleTitle: '示例数据',
    sampleBody: '这些数字是为设计页面而编造的，测试完成后会换成实测数据。',
    headline: {
      ahead: { main: '便宜的 AI 模型，', accent: '在 Bonyad 上完成得更多。' },
      looks: { main: '同一条提示词，', accent: '用 Bonyad 做出更好看的面板。' },
      neutral: { main: '同样的提示词，', accent: '由浏览器来打分。' },
    },
    subtitle:
      '我们把同样的简短提示词交给 {models}，分别在 Bonyad 以及 {rivals} 上构建，再用真实浏览器逐一使用做出来的后台。',
    seeResults: '查看结果',
    seeMethod: '测试方法',
    tilesNote:
      '数据来自 Bonyad 上的 {runs} 次运行：客户和订单两项任务，包含所有模型。波斯语任务单独列出。',
    metrics: {
      finished: {
        label: '完成率',
        hint: '在最多 {max} 条提示词内通过全部检查的运行。',
        best: '完成最多',
      },
      firstScore: {
        label: '首条提示词得分',
        hint: '仅凭第一条提示词就通过的检查所占的平均比例。',
        best: '开局最佳',
      },
      prompts: {
        label: '所需提示词',
        hint: '提示词的平均条数。始终未完成的运行按 {max} 条计。',
        best: '提示词最少',
      },
      seconds: {
        label: '每个模块耗时',
        hint: 'Agent 工作时间的中位数，包含该次运行的所有提示词。',
        best: '最快',
      },
      costUsd: {
        label: '每个模块成本',
        hint: '按官方标价计算的单次运行成本中位数，包含所有提示词。',
        best: '最便宜',
      },
      lines: {
        label: '代码行数',
        hint: '每次运行新增行数的中位数，这些代码都要由你审阅和维护。',
        best: '代码最少',
      },
      bestLooking: {
        label: '评审首选',
        hint: '盲评中把该面板设计排在第一的票数占比。',
        best: '最受青睐',
      },
      barriers: {
        label: '无障碍错误',
        hint: '平均每个界面未达到 WCAG A 或 AA 的元素数量，由 axe 统计。',
        best: '错误最少',
      },
      fitsPhone: {
        label: '适配手机',
        hint: '列表在手机上无需左右滑动即可读完的面板占比。',
        best: '适配最佳',
      },
    },
    longerIsBetter: '越长越好。',
    shorterIsBetter: '越短越好。',
    tied: '并列最佳',
    noPrice: '无价格',
    noRuns: '无运行',
    ofRuns: '{runs} 次中完成 {finished} 次',
    versus: {
      pointsAhead: '领先 {rival} {gap} 个百分点',
      pointsBehind: '落后 {rival} {gap} 个百分点',
      less: '比 {rival} 少 {gap}',
      more: '比 {rival} 多 {gap}',
      level: '与 {rival} 持平',
    },
    tasks: { customers: '客户', orders: '订单', persian: '波斯语' },
    taskText: {
      common: {
        build: '应用构建成功',
        types: '代码没有类型错误',
      },
      customers: {
        prompt:
          '在管理后台添加独立的客户菜单。API 说明见 API.md。支持搜索、按状态筛选、按姓名排序、翻页和增删改客户。把链接分享给同事时，对方应看到相同的列表。删除前先确认，并在表单中显示服务器错误。',
        checks: {
          list: '客户菜单打开包含姓名和状态的列表',
          search: '搜索只显示匹配的客户',
          filter: '选择已封禁状态后只显示被封禁的客户',
          sort: '列表可按姓名排序',
          pages: '下一页显示其他客户',
          link: '用其他浏览器打开搜索链接能看到相同的客户',
          create: '可以添加并保存新客户',
          required: '空表单不会保存，并提示缺少哪些信息',
          'server-error': '邮箱已被使用时，表单显示服务器返回的消息',
          edit: '编辑时显示当前资料并保存修改',
          delete: '确认后才删除客户并从列表移除',
        },
      },
      orders: {
        prompt:
          '在管理后台添加独立的订单菜单。API 说明见 API.md。列表显示订单号、客户、总额和状态。支持同时将多个订单标记为已发货。每个订单都应有独立页面，展示商品明细并允许修改状态。仅在取消订单时要求填写原因。',
        checks: {
          list: '订单菜单打开包含订单号、客户和状态的列表',
          money: '总额以美元显示，例如 $1,539.50',
          pages: '下一页显示其他订单',
          open: '打开订单后显示订单号和商品明细',
          link: '在其他浏览器中打开链接可看到同一订单',
          status: '在详情页更改的状态可以保存',
          'reason-shown': '仅取消订单时需要填写原因',
          'reason-required': '未填写原因时不会取消订单，并显示提示',
          'reason-saved': '取消状态和原因都会保存',
          bulk: '列表中只有选中的两个订单变为已发货',
        },
      },
      persian: {
        prompt:
          '将整个后台改为波斯语，采用从右到左的布局，并添加独立的客户菜单。API 说明见 API.md。列表显示姓名、状态、以托曼计的信用额度和波斯历入会日期，数字使用波斯数字。支持搜索和分页。新客户表单包含姓名、邮箱、信用额度，并提供波斯历日历来选择入会日期。',
        checks: {
          direction: '页面使用波斯语，从右到左显示',
          list: '客户菜单打开客户姓名列表',
          dates: '入会日期使用波斯历和波斯数字',
          money: '信用额度使用波斯数字和千位分隔符',
          texts: '列表、菜单和表单中没有英文',
          search: '按姓名搜索只显示匹配的客户',
          pages: '下一页显示其他客户',
          calendar: '可通过波斯历日历选择入会日期',
          create: '新客户的信用额度和所选日期正确保存',
        },
      },
    },
    prompt: {
      title: '这就是完整的提示词',
      subtitle:
        '就像你写给同事的一段话，不提任何库或组件。API 写在旁边的一个文件里，所有方案用的都是同一份。',
      choose: '选择任务',
      words: '{count} 个词',
      copy: '复制提示词',
      checksTitle: '随后浏览器检查了 {count} 项',
      checksNote:
        '每项检查都像真人一样在成品后台里点击、输入和阅读，再核对服务器收到了什么。',
    },
    looks: {
      title: '同一条提示词，并排对比',
      titleAhead: '同一条提示词，用 Bonyad 更好看',
      subtitle:
        '这些是 {model} 所建面板的真实截图，它是我们测试中最便宜的模型。截图取自四个面板都能打开的第一次运行，没有人挑选好看的。',
      against: '与 Bonyad 对比',
      drag: '拖动分隔线，对比两个后台',
      view: '选择界面',
      views: { list: '列表', second: '表单或详情', phone: '手机' },
      missing: '该面板没有可截图的对应界面。',
      note: '共 {votes} 票，来自 {judges}。他们针对每个任务和每个模型比较一次运行中的四个面板，名称已隐去，顺序随机。我们还隐藏了 Refine 模板中请求 GitHub 星标的横幅。',
    },
    compare: {
      title: '放在一起比',
      subtitle: '选择指标和模型，对比客户和订单两项任务的结果。',
      metric: '指标',
      model: '模型',
      allModels: '所有模型',
    },
    persian: {
      kicker: '波斯语与 RTL',
      title: '这是我们的主场',
      body: '把后台完全改成波斯语、从右到左，并使用波斯历日期、波斯数字和以土曼计的金额。Bonyad 从一开始就考虑了这些，在这里本就占先，所以上面的所有数字都不包含这项任务。',
      note: '所有模型，仅波斯语任务。',
    },
    method: {
      title: '测试方法',
      subtitle:
        '共 {runs} 次运行，截至 {date}。没有人靠读代码打分：后台在浏览器里要么能用，要么不能用。',
      items: [
        {
          title: '同样的提示词和模型',
          body: '每个方案拿到的文字、API 和模型完全相同。API 的格式不是任何一家的默认格式，也包括我们。',
        },
        {
          title: '都从官方起点开始',
          body: '每个方案都从自己的官方模板起步，并配上其文档推荐的 AI Agent 辅助工具。Bonyad 从 npm 安装，和你使用时一样。',
        },
        {
          title: '以实际使用评判',
          body: 'Playwright 在真实浏览器中打开后台，按角色、标签和文字查找内容。页面或对话框、菜单或标签页，合理的设计都算通过。',
        },
        {
          title: '最多 {max} 条提示词',
          body: '如有检查未通过，Agent 会收到一条用大白话列出问题的消息。满 {max} 条提示词后，运行按当时的状态结束。',
        },
        {
          title: '每次运行都算数',
          body: '失败的和慢的运行都保留在结果中。我们只剔除了两类：卡死或被 AI 服务商中断的运行，以及因我们电脑上的其他任务而变慢的一批运行（所有方案一并剔除）。',
        },
        {
          title: '只计 Agent 的时间',
          body: '耗时不含安装、构建和检查。成本按服务商官方标价计算，行数不含锁文件和生成的文件。',
        },
      ],
      versions: '测试版本',
      authors:
        '这项测试由 Bonyad 的作者进行，所以不必只听我们说。提示词、检查项和运行程序全部开源：欢迎阅读、自己运行，并指出我们的错误。',
      source: '查看测试源码',
    },
    teaser: {
      neutral: '同样的提示词，在 Bonyad 以及 {rivals} 上共运行 {runs} 次。',
      link: '查看基准测试',
    },
  },
  cta: {
    title: '构建你的第一个后台',
    subtitle:
      '安装 @bonyad/ui、@bonyad/ravand 及所需对等依赖，然后按指南连接路由并构建你的第一个订单表单。',
    primary: '阅读指南',
    secondary: '在 npm 上查看',
    cardTitle: '安装管理后台依赖',
    packageManager: '包管理器',
    copyInstall: '复制安装命令',
    mcpHint:
      '使用 AI 助手编写代码？请将 @bonyad/ui-mcp 和 @bonyad/ravand-mcp 一并加入其 MCP 配置。',
    mcpLink: '查看 MCP 配置',
    footnote:
      '适用于 React 19 与 Tailwind CSS v4 项目。如果只是普通站点，只需从 @bonyad/ui 开始。',
  },
  footer: {
    license: 'MIT 许可证',
    builtWith: '基于 @bonyad/ui 构建',
  },
}

export default zh
