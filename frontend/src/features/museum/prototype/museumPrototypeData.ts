export type MuseumThemeId = 'ink-mineral' | 'plaster' | 'clay' | 'night';
export type MuseumArtVariant = 'arch' | 'strata' | 'tide' | 'salt' | 'echo' | 'fold' | 'aperture';

export interface MuseumThemeDefinition {
  id: MuseumThemeId;
  label: string;
  note: string;
  dark: boolean;
}

export const DEFAULT_MUSEUM_THEME: MuseumThemeId = 'ink-mineral';

export const MUSEUM_THEMES: MuseumThemeDefinition[] = [
  {
    id: 'ink-mineral',
    label: '墨绿',
    note: '默认主题 · 深墨矿绿与赭石暖光',
    dark: true,
  },
  {
    id: 'plaster',
    label: '石膏',
    note: '暖石膏纸面与陶土刻线，白昼阅读更安静',
    dark: false,
  },
  {
    id: 'clay',
    label: '陶土',
    note: '低饱和陶土棕与暖金，温度更近',
    dark: true,
  },
  {
    id: 'night',
    label: '夜间',
    note: '近黑深墨与冷矿绿微光，克制聚焦',
    dark: true,
  },
];

export function normalizeMuseumTheme(raw: string | null | undefined): MuseumThemeId {
  const match = MUSEUM_THEMES.find((theme) => theme.id === raw);
  return match ? match.id : DEFAULT_MUSEUM_THEME;
}

export interface RealGuidePlate {
  id: string;
  code: string;
  title: string;
  variant: MuseumArtVariant;
  description: string;
  caption: string;
}

export interface RealGuideChapter {
  id: string;
  index: string;
  kicker: string;
  title: string;
  summary: string;
  paragraphs: string[];
  plates: RealGuidePlate[];
}

export const REAL_GUIDE_PROTOTYPE_PATH =
  '/museum/real/venues/prototype-venue/exhibitions/prototype-exhibition';

export const REAL_GUIDE_DISCLOSURE =
  '结构样张：本页不指向任何真实场馆、展览或馆藏，所有图版均为 ATLAS 原创抽象图版，仅用于验证导览、视图切换与退出机制。';

export const REAL_GUIDE_CHAPTERS: RealGuideChapter[] = [
  {
    id: 'threshold',
    index: '01',
    kicker: 'CHAPTER 01 / THRESHOLD',
    title: '入口：先看见来源。',
    summary: '真实展览导览的第一件展品不是作品，而是清楚的来路：机构、展览、作品与许可各自放在哪里。',
    paragraphs: [
      '真实场馆的沉浸导览从一条可追溯的路径开始。馆名与展览名使用大号衬线，地址、年代、材质、机构与许可退到等宽小标签；视觉让作品成为主角，但来源始终留在画面里。',
      '导览默认保持平视与留白，不做持续移动的背景、Ken Burns 循环或电影化调色。图版切换与淡入控制在 300ms 以内，让注意力停留在内容本身。',
    ],
    plates: [
      {
        id: 'r-01',
        code: 'R-01',
        title: '轴线与入口',
        variant: 'arch',
        description: '用细线拱廊与一条中轴示意真实展馆的进入顺序：外立面、入口、前厅与第一道展墙。',
        caption: '空间结构样张 · 作者、年代、材质、机构与许可：待 Task 6.1 接入真实数据',
      },
      {
        id: 'r-02',
        code: 'R-02',
        title: '档案纸的边距',
        variant: 'strata',
        description: '层叠的纸面与刻线示意图录式排版：标题、图版与来源块各自保持可读的边距。',
        caption: '版式结构样张 · 非真实馆藏 · 不构成机构或作品信息',
      },
    ],
  },
  {
    id: 'gallery',
    index: '02',
    kicker: 'CHAPTER 02 / GALLERY',
    title: '展厅：让作品之间留出距离。',
    summary: '画廊视图负责看，文字视图负责读；两种视图保留同一顺序、同一题注与同一来源入口。',
    paragraphs: [
      '画廊视图以单列大图版和完整题注呈现章节，不做自动轮播。点击图版展开说明，读者始终知道当前作品位于第几章、第几件，以及它的来源是否已经接入。',
      '文字视图移除大幅图像，把章节正文、图版说明与来源字段排成可连续阅读的文本。它不是在无 WebGL 时的临时补丁，而是与画廊并列的等价阅读方式。',
    ],
    plates: [
      {
        id: 'r-03',
        code: 'R-03',
        title: '展厅剖线',
        variant: 'aperture',
        description: '用两束静止光线与一面展墙示意真实展厅的柔和侧光，避免舞台化追光。',
        caption: '空间结构样张 · 图片色温保持中性 · 不添加电影感滤镜',
      },
      {
        id: 'r-04',
        code: 'R-04',
        title: '作品与题注',
        variant: 'fold',
        description: '折线与留白示意作品图版、题注和来源链接之间的层级关系。',
        caption: '排版结构样张 · 题注字段保留作者、年代、材质、机构与许可位置',
      },
    ],
  },
  {
    id: 'departure',
    index: '03',
    kicker: 'CHAPTER 03 / DEPARTURE',
    title: '离场：退出也是导览的一部分。',
    summary: '沉浸导览必须随时可退出、可切换文字与画廊视图，并在退出后把焦点还给触发按钮。',
    paragraphs: [
      '进入沉浸模式后，顶部始终保留退出入口、章节进度与视图切换。Escape 与退出按钮执行同一动作：关闭沉浸层、恢复页面滚动，并将键盘焦点送回「进入沉浸导览」。',
      '离场不是中断体验，而是把读者安全地送回展览目录。来源与权利区块留在目录页底部，供读者继续核对；没有来源的内容继续保持空态。',
    ],
    plates: [
      {
        id: 'r-05',
        code: 'R-05',
        title: '来源索引页',
        variant: 'salt',
        description: '细密点阵与边栏编号示意展后来源索引：每条作品都可回到采集时间与许可记录。',
        caption: '来源结构样张 · 真实来源、采集时间与署名将在 Task 6.1 接入',
      },
      {
        id: 'r-06',
        code: 'R-06',
        title: '出口与回望',
        variant: 'echo',
        description: '同心拱线示意从展厅回到目录的路径，保持方向清楚而不制造迷宫感。',
        caption: '导览结构样张 · 退出目录常驻 · 不劫持原生滚动',
      },
    ],
  },
];

export interface VirtualPavilionWork {
  id: string;
  order: number;
  title: string;
  medium: string;
  description: string;
  detailedDescription: string;
  uploader: string;
  rights: string;
  rightsSummary: string;
  variant: MuseumArtVariant;
}

export interface VirtualPavilionPrototype {
  slug: string;
  title: string;
  subtitle: string;
  curator: string;
  statement: string;
  disclosure: string;
  works: VirtualPavilionWork[];
}

export const VIRTUAL_PROTOTYPE_SLUG = 'prototype-pavilion';
export const VIRTUAL_PROTOTYPE_PATH = `/museum/virtual/${VIRTUAL_PROTOTYPE_SLUG}`;

const PROTOTYPE_UPLOADER = 'ATLAS 原型策展组（非真实用户）';
const PROTOTYPE_RIGHTS =
  '权利声明：原创抽象样张，仅用于 ATLAS 界面与空间原型验证；不宣称真实作者、馆藏、机构授权或商业使用权。';
const PROTOTYPE_RIGHTS_SUMMARY = '原创样张 · 仅用于界面原型 · 不宣称真实馆藏';

export const VIRTUAL_PAVILION_PROTOTYPE: VirtualPavilionPrototype = {
  slug: VIRTUAL_PROTOTYPE_SLUG,
  title: '潮线之间',
  subtitle: '一个关于水、沉积与记忆的结构样张',
  curator: '策展人 · ATLAS 原型策展组（非真实用户）',
  statement:
    '这是一个结构样张：用五件原创抽象图版验证虚拟展馆的空间、主题与浏览方式。它不是真实机构展览，也不代表任何真实创作者或馆藏。',
  disclosure: '结构样张 · 非公开虚拟展馆 · 当前不接入任何业务数据、上传或用户账户',
  works: [
    {
      id: 'work-01',
      order: 1,
      title: '潮线',
      medium: '原创矢量图版 · 结构样张',
      description: '一条反复回到同一高度的线，记录水退去之后留在墙面上的边界。',
      detailedDescription:
        '第一件样张用同心弧线与一条横向刻度建立展厅的起点。它只验证大图版、题注与空间热点的对应关系，不代表任何真实作品。',
      uploader: PROTOTYPE_UPLOADER,
      rights: PROTOTYPE_RIGHTS,
      rightsSummary: PROTOTYPE_RIGHTS_SUMMARY,
      variant: 'tide',
    },
    {
      id: 'work-02',
      order: 2,
      title: '盐霜',
      medium: '原创矢量图版 · 结构样张',
      description: '细小的结晶点阵沿着低处聚集，像一次缓慢而克制的沉积。',
      detailedDescription:
        '第二件样张以点阵与斜向网格验证后墙中央的阅读距离。图版内不包含文字或可识别符号，避免被误认为真实展品影像。',
      uploader: PROTOTYPE_UPLOADER,
      rights: PROTOTYPE_RIGHTS,
      rightsSummary: PROTOTYPE_RIGHTS_SUMMARY,
      variant: 'salt',
    },
    {
      id: 'work-03',
      order: 3,
      title: '沉积页',
      medium: '原创矢量图版 · 结构样张',
      description: '一层压着一层的纸面纹理，把时间写成可以翻阅的厚度。',
      detailedDescription:
        '第三件样张位于后墙右侧，用水平层理验证三件后墙作品之间的间距与节奏；画廊主样张始终是第一件作品“潮线”。',
      uploader: PROTOTYPE_UPLOADER,
      rights: PROTOTYPE_RIGHTS,
      rightsSummary: PROTOTYPE_RIGHTS_SUMMARY,
      variant: 'strata',
    },
    {
      id: 'work-04',
      order: 4,
      title: '回声井',
      medium: '原创矢量图版 · 结构样张',
      description: '向内收缩的拱形像一口井，让观看在重复中逐渐安静。',
      detailedDescription:
        '第四件样张位于左侧展墙，用于验证侧墙作品在空间视图中的转向、热点投影与选中反馈。',
      uploader: PROTOTYPE_UPLOADER,
      rights: PROTOTYPE_RIGHTS,
      rightsSummary: PROTOTYPE_RIGHTS_SUMMARY,
      variant: 'echo',
    },
    {
      id: 'work-05',
      order: 5,
      title: '退潮之后',
      medium: '原创矢量图版 · 结构样张',
      description: '斜向折线把水面分成明暗两面，留下刚刚退去的方向。',
      detailedDescription:
        '第五件样张位于右侧展墙，与第四件形成入口两翼。它用于验证作品排序、上一件/下一件切换与视线返回入口的路径。',
      uploader: PROTOTYPE_UPLOADER,
      rights: PROTOTYPE_RIGHTS,
      rightsSummary: PROTOTYPE_RIGHTS_SUMMARY,
      variant: 'fold',
    },
  ],
};

export function getVirtualWork(workId: string | null | undefined): VirtualPavilionWork | undefined {
  return VIRTUAL_PAVILION_PROTOTYPE.works.find((work) => work.id === workId);
}

export type RealGuideViewMode = 'gallery' | 'text';
export type VirtualPavilionViewMode = 'gallery' | 'text' | 'space';

export function normalizeRealGuideView(raw: string | null | undefined): RealGuideViewMode {
  return raw === 'text' ? 'text' : 'gallery';
}

export function normalizeVirtualView(raw: string | null | undefined): VirtualPavilionViewMode {
  if (raw === 'text' || raw === 'space') return raw;
  return 'gallery';
}

export function normalizeChapterIndex(raw: string | null | undefined): number {
  const parsed = Number.parseInt(raw ?? '', 10);
  if (!Number.isFinite(parsed)) return 0;
  return Math.min(Math.max(parsed - 1, 0), REAL_GUIDE_CHAPTERS.length - 1);
}