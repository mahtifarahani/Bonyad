import type { UiStrings } from '@bonyad/ui/lib/ui-strings'

import type { LandingCopy } from '../types'

const zhUiStrings: UiStrings = {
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
  Previous: '上一页',
  'Previous slide': '上一张',
  'Search for a command to run...': '搜索要运行的命令……',
  Sidebar: '侧边栏',
  'Toggle Sidebar': '切换侧边栏',
  'Bottom navigation': '底部导航',
  'Choose file': '选择文件',
  'Choose the month': '选择月份',
  'Choose the year': '选择年份',
  Clear: '清除',
  Decrease: '减少',
  'Drop a file here': '将文件拖放到此处',
  'Go to next month': '前往下个月',
  'Go to previous month': '前往上个月',
  Increase: '增加',
  'Or choose one with the button below': '或点击下方按钮选择文件',
  'Pick a date': '选择日期',
  'Pick a date range': '选择日期范围',
  Remove: '移除',
  Options: '选项',
  'Search options': '搜索选项',
  Selected: '已选中',
  'Show options': '显示选项',
  'Show password': '显示密码',
  Today: '今天',
}

const zh: LandingCopy = {
  meta: {
    title: 'Bonyad · 适用于任意语言（RTL 或 LTR）的 React 管理后台基础架构',
    description:
      '构建支持任意语言、RTL 或 LTR 的 React 管理后台，语言与书写方向独立配置。提供共享设计系统、TanStack 路由、权限、表格、表单与自动化检查。',
    sketchTitle: 'Sketch · 通过对话构建管理后台原型',
    sketchDescription:
      'Sketch 是基于 Bonyad 构建的对话式原型工具。用自然语言描述页面，Agent 会在对话旁实时生成带模拟数据的真实 Ravand 管理后台。',
  },
  brand: 'Bonyad',
  uiStrings: zhUiStrings,
  nav: {
    mainLabel: '主导航',
    showcase: '在线演示',
    workflow: '后台功能',
    agents: 'AI Agent',
    packages: '包说明',
    sketch: 'Sketch',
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
        what: '基于 Base UI 的 shadcn/ui 组件库、主题 Token 与适配任意语言（RTL 或 LTR）的输入控件。',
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
