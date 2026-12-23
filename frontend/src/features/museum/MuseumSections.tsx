import { MuseumSectionPage } from './MuseumSectionPage';
import {
  REAL_GUIDE_PROTOTYPE_PATH,
  VIRTUAL_PROTOTYPE_PATH,
} from './prototype/museumPrototypeData';

export function MuseumRealPage() {
  return (
    <MuseumSectionPage
      eyebrow="MUSEUM · 01 / REAL VENUES"
      plate="real"
      title="真实场馆，先把出处说清楚。"
      lede="真实场馆收录可核验的博物馆、美术馆、展览与馆藏作品。它不是「看起来像博物馆」的图片墙：每一处地点、每一件作品都应带有来源记录与权利说明。"
      badge={{ tone: 'pending', label: '真实场馆数据待接入' }}
      plateCaption="FIG. 03A / Elevation Study"
      statusTone="pending"
      statusLabel="目录与来源待接入"
      emptyIndex="R1"
      emptyTitle="真实场馆目录尚未接入"
      emptyNote="Task 6.1–6.4 接入可核验来源前，不生成示例场馆、示例展览或示例作品；可先查看不指向真实机构的结构原型。"
      prototypeLink={{
        to: REAL_GUIDE_PROTOTYPE_PATH,
        label: '查看真实导览结构原型',
      }}
      emptyBody={
        <>
          <p>
            后续的真实场馆详情会包含：机构名称、所在位置、当前或历史展览、馆藏作品以及来源和授权信息。没有来源或没有展示权利的内容不会进入公开目录。
          </p>
          <p>当前页面只验证路由、分区导航与空态语气，不具备搜索、筛选或收藏功能。</p>
        </>
      }
      principlesLabel="Real / Verified / Attributed"
      principles={[
        {
          index: '01 / SOURCE',
          title: '来源可查',
          body: '机构、地址、展览与作品条目必须记录可追溯的来源。来源缺失时保留空态，而不是用常识或模型记忆补齐。',
        },
        {
          index: '02 / REAL',
          title: '真实机构与真实作品',
          body: '真实场馆只展示可核验的机构与作品，不与用户策展的虚拟展馆混用视觉标识或页面语气。',
        },
        {
          index: '03 / RIGHTS',
          title: '授权优先',
          body: '图片、说明与作品信息只有在权利允许时才会公开。不会抓取未授权图片来「填满版面」。',
        },
      ]}
    />
  );
}

export function MuseumVirtualPage() {
  return (
    <MuseumSectionPage
      eyebrow="MUSEUM · 02 / VIRTUAL PAVILIONS"
      plate="virtual"
      title="虚拟展馆，署名的再创作。"
      lede="虚拟展馆由用户围绕主题自主策展，可以是关于地方记忆、自然标本或某种视觉母题的小型展览。它有明确作者与策展说明，但不会冒充真实博物馆。"
      badge={{ tone: 'curated', label: '用户策展 · 虚拟展馆' }}
      plateCaption="FIG. 03B / Curatorial Grid"
      statusTone="pending"
      statusLabel="公开策展内容待接入"
      emptyIndex="V1"
      emptyTitle="暂无公开虚拟展馆"
      emptyNote="虚拟展馆的创建、编辑与公开访问将随 Task 6.8–6.9 与身份系统一起接入；当前可先查看不指向真实用户的结构样张。"
      prototypeLink={{
        to: VIRTUAL_PROTOTYPE_PATH,
        label: '查看虚拟展馆结构原型',
      }}
      emptyBody={
        <>
          <p>
            虚拟展馆将支持策展主题、封面、策展说明、作品排序与版本记录。公开页面会持续展示「用户策展 · 虚拟展馆」徽标，避免与真实机构的官方展览混淆。
          </p>
          <p>当前没有已发布展馆，也没有可用的创建入口；未登录用户不会被引导到不存在的编辑流程。</p>
        </>
      }
      principlesLabel="Curated / Labeled / Moderated"
      principles={[
        {
          index: '01 / LABEL',
          title: '徽标先行',
          body: '每一个虚拟展馆页面都用文图徽标说明「用户策展 · 虚拟展馆」，并标注策展人署名与版本时间。',
        },
        {
          index: '02 / COPYRIGHT',
          title: '素材权利约束',
          body: '上传与公开展示必须遵守版权和来源要求。权利不清晰的素材不会被推荐或公开展示。',
        },
        {
          index: '03 / MODERATION',
          title: '公开前审核',
          body: '公开虚拟展馆会进入内容审核与版本记录流程；违规内容可被下架，并保留可追溯的处置记录。',
        },
      ]}
    />
  );
}

export function MuseumFilmPage() {
  return (
    <MuseumSectionPage
      eyebrow="MUSEUM · 03 / FILM & TV"
      plate="film"
      title="影视展馆，只从一张诚实的名单开始。"
      lede="影视展馆不由外部热榜、算法推荐或抓取海报驱动，只承接用户自行维护的影视名单。名单没有配置时，这里明确保持空白，而不是自动生成片单。"
      badge={{ tone: 'pending', label: '影视名单待配置' }}
      plateCaption="FIG. 03C / Frame Study"
      statusTone="pending"
      statusLabel="名单为空"
      emptyIndex="F1"
      emptyTitle="尚未配置影视名单"
      emptyNote="不抓取外部热榜，不自动生成影视作品条目，不使用未授权的剧照或海报。"
      emptyBody={
        <>
          <p>
            后续影视展馆将读取由用户维护的名单文件，仅在名单明确包含某部作品时展示条目。没有条目时，只显示这份空态说明。
          </p>
          <p>当前不提供播放、下载、评分或外部链接聚合；也不会用虚构片名测试版面。</p>
        </>
      }
      principlesLabel="User List / No Fabrication / Rights First"
      principles={[
        {
          index: '01 / LIST-DRIVEN',
          title: '名单驱动',
          body: '作品条目只来自用户维护的名单。名单为空就是空态，不用模型生成片单、简介或评分来混淆来源。',
        },
        {
          index: '02 / HONEST EMPTY',
          title: '明确空态',
          body: '未配置名单时直接说明原因与后续路径，不展示骨架卡片伪装成「正在加载」或「推荐给你」。',
        },
        {
          index: '03 / RIGHTS',
          title: '权利优先',
          body: '不抓取未授权剧照、海报或视频片段。后续仅使用有明确授权与来源的静态信息。',
        },
      ]}
    />
  );
}
