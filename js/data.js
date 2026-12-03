/* 博客静态数据：文章、动态、歌单、图集、友链 */
window.BLOG_DATA = {
  site: {
    name: '青云',
    author: 'Qy',
    createdDate: '2026-07-15',
    defaultBackdrop: '图片/2.jpg',
    /* B 站个人主页链接 */
    bilibiliUrl: 'https://space.bilibili.com/425576415',
    /* 网站访问人数配置：
       - baseVisitors / baseViews：初始基数（真实去重统计将在此基础上累加）
       - dedupeMode：'ip-page'（同 IP 仅计 1 位访客，同 IP 刷新或重复访问同一页面不重复增加浏览）
                     或 'ip-site'（同 IP 全站仅计 1 次访客和 1 次浏览）
       - apiUrl：可选，填写后端/Cloudflare Worker 统计接口 URL 可开启跨设备全站统一 IP 去重统计
       - ipEndpoints：客户端获取公网 IP 的接口列表（并发竞速，自动回退） */
    visitorStats: {
      baseVisitors: 0,
      baseViews: 0,
      dedupeMode: 'ip-page',
      apiUrl: '',
      ipEndpoints: [
        'https://api.ip.sb/jsonip',
        'https://api64.ipify.org?format=json',
        'https://ipwho.is/',
        'https://api.ipify.org?format=json',
      ],
    },
    heroPhrases: [
      'Amidst Silenced Stars, I Deep Sleep',
      '海风拂过群星，代码写就温柔',
      '在湛蓝的天空下，记录每一次灵感与远行',
      'Stay Curious, Keep Building in Blue',
    ],
  },

  /* 主页中间大图跳转入口（纯视觉入口模式，点击大图直达各栏目或精选笔记） */
  homePortals: [
    {
      id: 'portal-archive',
      variant: 'featured',
      image: '图片/2.jpg',
      position: '50% 24%',
      badge: 'ARCHIVE · 全部文章',
      title: '晴空雪原 · 进入文章归档',
      actionLabel: '浏览归档',
      route: 'archive',
      tone: 'sky',
    },
    {
      id: 'portal-featured-post',
      variant: 'portrait',
      image: '图片/4.jpg',
      position: '50% 42%',
      badge: 'FEATURED · 置顶笔记',
      title: '海边窗台 · Markdown学习',
      actionLabel: '阅读笔记',
      route: 'post',
      slug: 'markdown-study',
      tone: 'azure',
    },
    {
      id: 'portal-moments',
      variant: 'portrait',
      image: '图片/5.jpg',
      position: '50% 58%',
      badge: 'MOMENTS · 最新动态',
      title: '云海幕墙 · 生活碎念',
      actionLabel: '查看动态',
      route: 'moments',
      tone: 'amber',
    },
    {
      id: 'portal-gallery',
      variant: 'portrait',
      image: '图片/3.jpg',
      position: '50% 36%',
      badge: 'GALLERY · 蓝调图集',
      title: '深海提灯 · 壁纸画廊',
      actionLabel: '进入图集',
      route: 'gallery',
      tone: 'violet',
    },
    {
      id: 'portal-about',
      variant: 'portrait',
      image: '图片/6.jpg',
      position: '50% 22%',
      badge: 'ABOUT · 关于青云',
      title: '水下星辰 · 关于我与本站',
      actionLabel: '了解本站',
      route: 'about',
      tone: 'emerald',
    },
    {
      id: 'portal-friends',
      variant: 'wide',
      image: '图片/1.jpg',
      position: '50% 44%',
      badge: 'FRIENDS · 友链大厅',
      title: '微光与小猫 · 友情链接',
      actionLabel: '拜访友链',
      route: 'friends',
      tone: 'rose',
    },
  ],

  /* 博客全部文章（包含参考图1的 Markdown学习 及多篇原创内容，覆盖所有本地图片） */
  posts: [
    {
      slug: 'markdown-study',
      title: 'Markdown学习',
      date: '2026-08-03',
      category: '软件学习',
      tags: ['Markdown', '效率写作'],
      words: 1086,
      readMinutes: 4,
      pinned: true,
      cover: '图片/4.jpg',
      coverPosition: '50% 42%',
      excerpt:
        'Markdown 是一种轻量级标记语言，允许使用易读易写的纯文本格式编写文档，并轻松转换成结构优雅的 HTML 页面。',
      content: `
        <h2 id="markdown">Markdown</h2>
        <p>Markdown 是一种轻量级标记语言，创始人为约翰·格鲁伯（John Gruber）。它允许人们使用易读易写的纯文本格式编写文档，然后转换成有效的 XHTML（或者 HTML）文档。这种语言吸收了很多在电子邮件中已有的纯文本标记的特性。</p>
        <p>由于 Markdown 的轻量化、易读易写特性，并且对于图片、图表、数学公式都有良好支持，目前许多网站都广泛使用 Markdown 来撰写说明文件或是用于博客与技术社区发表文章，例如 GitHub、Stack Exchange、OpenStreetMap 以及各大静态博客框架。</p>
        <p>Markdown 如今已成为世界上最受欢迎的标记语言之一，它的核心优势可以概括为以下三点：</p>
        <ul>
          <li>专注于文字内容，不被复杂的排版工具栏打断思路；</li>
          <li>纯文本存储，易读易写，可以方便地纳入 Git 版本控制；</li>
          <li>语法简单，几乎没有学习成本，轻松在码字的同时做出美观大方的排版。</li>
        </ul>
        <p>Markdown 与 Word 不同，Markdown 不像 Word 是“所见即所得”的富文本编辑方式。如果需要把一段文本加粗，在 Word 中需要选中文字再点击加粗图标；而在 Markdown 中，我们只需要在文本前后添加两个星号（<code>**粗体**</code> → <strong>粗体</strong>）即可达到同样清晰的效果。</p>
        <blockquote>
          <p>小贴士：本站所有笔记均推荐使用 Visual Studio Code 搭配预览插件进行编写，写作体验非常丝滑。</p>
        </blockquote>

        <h2 id="paragraph">段落与标题规范</h2>
        <p>在日常记录博客时，合理的标题层级不仅能让读者一目了然，还能自动生成右侧清晰的文章目录（TOC），大幅提升长文阅读体验。</p>

        <h3 id="common-syntax">常用语法</h3>
        <p>最常使用的 Markdown 标记包括标题、无序列表、代码块、引用和链接。下面是一段可直接复制参考的基础示例：</p>
        <pre><code># 一级标题（文章主标题）
## 二级标题（章节）
### 三级标题（小节）

- 列表项一：**加粗重点**
- 列表项二：\`行内代码\`
- 列表项三：[蓝海博客主页](#home)

&gt; 一段温和安静的引用语。</code></pre>

        <h3 id="optional-syntax">可选语法</h3>
        <p>在 GitHub Flavored Markdown（GFM）扩展中，还支持任务清单、删除线和表格，非常适合用来整理学习路线与对比参数：</p>
        <table>
          <thead>
            <tr>
              <th>语法类型</th>
              <th>纯文本写法</th>
              <th>渲染效果</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>强调加粗</td>
              <td><code>**晴空蓝**</code></td>
              <td><strong>晴空蓝</strong></td>
            </tr>
            <tr>
              <td>倾斜标注</td>
              <td><code>*Azure Breeze*</code></td>
              <td><em>Azure Breeze</em></td>
            </tr>
            <tr>
              <td>删除线</td>
              <td><code>~~旧版本~~</code></td>
              <td><del>旧版本</del></td>
            </tr>
          </tbody>
        </table>

        <h3 id="custom-id">自定义标题 id</h3>
        <p>为了在中文标题下也能拥有简洁稳定的锚点链接，可以在渲染或编写时为标题指定语义化的英文 <code>id</code>（如 <code>{#custom-id}</code>）。配合页面右侧的吸顶目录与平滑滚动，无论文章多长都能一键直达目标小节。</p>
      `,
    },
    {
      slug: 'azure-theme-design',
      title: '用纯 HTML + CSS + JS 打造澄海蓝三栏静态博客',
      date: '2026-08-01',
      category: '博客指南',
      tags: ['HTML5', 'CSS变量', '静态博客'],
      words: 1420,
      readMinutes: 5,
      pinned: false,
      cover: '图片/7.jpg',
      coverPosition: '50% 34%',
      excerpt:
        '无需繁重的构建工具链，借助 CSS Grid、HSL 动态色相变量与原生 JavaScript，就能还原清新精致的三栏卡片博客布局。',
      content: `
        <h2 id="layout-skeleton">三栏布局骨架拆解</h2>
        <p>现代二次元与技术向个人博客非常流行“全屏开屏 + 三栏卡片流”的经典结构：顶部是毛玻璃悬浮导航栏，第一屏用高氛围插画承载欢迎语，向下滚动后平滑衔接左中右三栏内容区。</p>
        <ul>
          <li><strong>左侧栏（268px）</strong>：承载博主名片、简短留言、嵌入式音乐播放器以及分类与标签索引；</li>
          <li><strong>中间主区（自适应）</strong>：顶部为轻量分类胶囊条，下方呈现文章列表或沉浸式正文排版；</li>
          <li><strong>右侧栏（268px）</strong>：展示最新动态、站点统计、站点信息以及阅读时吸顶跟随的文章目录。</li>
        </ul>

        <h2 id="blue-palette">蓝色调色彩系统设计</h2>
        <p>为了让整套蓝色主题既有通透感又不失层次，我们把所有主色、背景底色和胶囊色全部绑定到同一个 CSS 变量 <code>--hue</code>（默认 <code>212</code> 晴空蓝）。</p>
        <h3 id="hsl-tokens">HSL 动态变量</h3>
        <pre><code>:root {
  --hue: 212;
  --primary: hsl(var(--hue), 82%, 55%);
  --page-bg: hsl(var(--hue), 46%, 96%);
  --badge-bg: hsl(var(--hue), 86%, 94%);
  --badge-text: hsl(var(--hue), 72%, 40%);
}</code></pre>
        <h3 id="dark-ocean">深海暗色模式</h3>
        <p>切换到深色模式时，画布底色沉入静谧的深海午夜蓝，卡片以低饱和蓝灰呈现，主色提亮至柔和的天蓝光晕，夜间阅读眼睛毫无负担。</p>

        <h2 id="zero-build">零构建开箱即用</h2>
        <p>整个站点完全由纯静态文件构成，不依赖任何外部 CDN 或打包器，即使双击 <code>index.html</code> 也能在本地浏览器完整体验导航、搜索、换色、暗黑模式与音乐播放。</p>
      `,
    },
    {
      slug: 'window-to-the-clouds',
      title: '在航站楼落地窗前，看一整片夏日积雨云',
      date: '2026-07-26',
      category: '生活随笔',
      tags: ['摄影与画', '蓝天', '旅途'],
      words: 930,
      readMinutes: 3,
      pinned: false,
      cover: '图片/5.jpg',
      coverPosition: '50% 48%',
      excerpt:
        '拖着行李箱坐在候机厅的巨大玻璃幕墙下，阳光穿过层层叠叠的云朵洒在地面上，那一刻突然觉得等待也是一段温柔的风景。',
      content: `
        <h2 id="waiting-room">候机厅里的蓝色时刻</h2>
        <p>每次远行最让人松弛的瞬间，往往不是落地后的第一眼，而是安检之后坐在巨大的落地窗前，戴上耳机看着窗外云海翻涌的半小时。</p>
        <p>巨大的透明玻璃把夏末的蓝天切成规整的网格，高耸的积雨云镶着耀眼的金白亮边，一架银色客机斜斜划过右上角的苍穹，把心里的焦躁一下子拉远。</p>
        <blockquote>
          <p>“所谓远方，大概就是你愿意停下脚步，认真看一朵云变幻形状的地方。”</p>
        </blockquote>

        <h2 id="light-and-shadow">光影与色调记录</h2>
        <h3 id="sky-gradient">天空的层次</h3>
        <p>仔细观察晴朗午后的天空，它从来不是单一的蓝色——靠近天顶是沉静的群青，中段过渡为清澈的钴蓝，而地平线附近则被阳光染出浅浅的冰青与淡金。</p>
        <h3 id="travel-playlist">旅途常听清单</h3>
        <ul>
          <li>轻快的钢琴与弦乐纯音乐，适合起飞与降落时放空；</li>
          <li>带有海浪环境音的 Lo-fi 节拍，适合在候机厅敲一段随笔；</li>
          <li>清透的人声日语抒情曲，陪着窗外的云一路向北。</li>
        </ul>
      `,
    },
    {
      slug: 'css-glassmorphism-notes',
      title: '毛玻璃导航与柔和卡片阴影的实用细节',
      date: '2026-07-21',
      category: '前端笔记',
      tags: ['CSS', 'UI设计', '动效'],
      words: 1245,
      readMinutes: 5,
      pinned: false,
      cover: '图片/9.jpg',
      coverPosition: '50% 32%',
      excerpt:
        '为什么有的毛玻璃导航栏通透克制，有的却发灰显脏？记录我在打磨博客悬浮顶栏、边框高光与卡片微交互时的几个经验。',
      content: `
        <h2 id="backdrop-recipe">通透毛玻璃的三要素</h2>
        <p>想让顶部导航栏在开屏插画与浅蓝底色上都显得清透，单靠 <code>backdrop-filter: blur()</code> 还不够，需要同时控制透明度、饱和度以及 1px 描边。</p>
        <pre><code>.navbar {
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(18px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.65);
  box-shadow: 0 8px 30px rgba(24, 72, 138, 0.08);
}</code></pre>

        <h2 id="shadow-craft">带有环境色的弥散阴影</h2>
        <h3 id="tinted-shadow">避免纯黑阴影</h3>
        <p>在蓝色调界面中，使用纯黑 <code>rgba(0, 0, 0, 0.1)</code> 会让白卡片边缘发脏。把阴影基色改为深海蓝 <code>hsla(212, 55%, 24%, 0.06)</code>，页面立刻显得干净高级。</p>
        <h3 id="micro-motion">克制的悬停反馈</h3>
        <p>卡片与胶囊按钮的过渡时间控制在 <code>0.22s</code> 左右，配合轻微的位移与色相高光，既能带来灵动的手感，又不会在快速浏览时造成视觉眩晕。</p>
      `,
    },
    {
      slug: 'deep-sea-lantern',
      title: '水下星光与琉璃泡：整理我的二次元蓝调壁纸集',
      date: '2026-07-17',
      category: '文章示例',
      tags: ['图集', '蓝调美学', '收藏'],
      words: 860,
      readMinutes: 3,
      pinned: false,
      cover: '图片/8.jpg',
      coverPosition: '50% 36%',
      excerpt:
        '把电脑文件夹里珍藏的九张蓝调与温柔光影插画逐一编排进博客的开屏、主页入口、动态配图与壁纸画廊里。',
      content: `
        <h2 id="wallpaper-curation">九张插画的视觉编排</h2>
        <p>这次整理个人博客时，把本地 <code>图片</code> 文件夹里的 9 张精选插画根据构图比例与色温分配到了不同页面：</p>
        <ul>
          <li><strong>1.jpg（横幅开屏）</strong>：透过窄窗望向小猫的温柔目光，极具故事感，作为第一屏全屏视觉入口；</li>
          <li><strong>2.jpg（雪原苍穹）</strong>：澄澈高饱和蓝天与远行背影，作为主页归档入口与默认背景；</li>
          <li><strong>3.jpg（幽蓝提灯）</strong>：深海蓝与暖金灯火交织，担任主页图集入口；</li>
          <li><strong>4.jpg（海边教室）</strong>：伏案书写与蔚蓝海景，天然契合 Markdown 学习笔记；</li>
          <li><strong>5.jpg（云海幕墙）</strong>：极具空间感的机场积雨云，呼应旅途随笔；</li>
          <li><strong>6.jpg（水下水晶）</strong>：清冽通透的银蓝侧颜，裁剪后担任左侧栏的博主头像；</li>
          <li><strong>7.jpg（晴空道口）</strong>：翻涌的盛夏积雨云与道口信号灯，装点时间归档与动态页；</li>
          <li><strong>8.jpg（暖阳小猫）</strong>：与开屏 1.jpg 呼应的温柔续章，作为「关于我」与动态页插画；</li>
          <li><strong>9.jpg（雾蓝飞羽）</strong>：轻盈白羽与冷调蓝眸，点缀友链大厅与前端笔记。</li>
        </ul>

        <h2 id="visit-gallery">进入高清图集</h2>
        <p>点击顶部导航的 <strong>我的 → 蓝调图集</strong>，可以一览全部 9 张原图并支持点击灯箱大图预览。</p>
      `,
    },
  ],

  /* 右侧与动态页的最新动态（动态全页支持附带配图预览） */
  moments: [
    {
      date: '2026-08-03 21:18:05',
      pinned: true,
      text: '又是美好的一天！终于把个人博客换上了清爽的澄海蓝色调。',
      image: '图片/7.jpg',
      imagePos: '50% 34%',
      galleryIdx: 6,
    },
    {
      date: '2026-07-28 16:45:29',
      pinned: false,
      text: '星海之灯自无梦的长夜亮起，绽放在终竞的明天。',
      image: '图片/9.jpg',
      imagePos: '50% 34%',
      galleryIdx: 8,
    },
    {
      date: '2026-07-22 10:12:40',
      pinned: false,
      text: '给左侧栏换上了坂本龙一的《Merry Christmas, Mr. Lawrence》，写笔记时听着很治愈。',
      image: '图片/8.jpg',
      imagePos: '50% 38%',
      galleryIdx: 7,
    },
    {
      date: '2026-07-15 02:11:27',
      pinned: false,
      text: '个人静态博客正式启航，以后就在这里慢慢积累代码、排版与生活中的蓝天片段。',
    },
  ],

  /* 音乐播放器歌单（支持本地真实 MP3 音频播放；未放音频文件时自动降级为轻柔八音盒预览） */
  playlist: [
    {
      title: 'Merry Christmas, Mr. Lawrence',
      artist: '坂本龙一',
      duration: 288,
      cover: '图片/2.jpg',
      audioSrc: '音乐/坂本龍一 - Merry Christmas Mr. Lawrence.mp3',
      notes: [
        523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 739.99, 880.0, 739.99, 659.25,
        523.25,
      ],
    },
  ],

  /* 图集展示：收录本地图片文件夹的全部 9 张壁纸 */
  gallery: [
    { src: '图片/1.jpg', pos: '50% 44%', title: '窥见微光与小猫', tag: '开屏封面', desc: '温暖又静谧的横幅视角。' },
    {
      src: '图片/2.jpg',
      pos: '50% 28%',
      title: '晴空雪原行者',
      tag: '冬日苍穹',
      desc: '澄净的高原蓝天与并肩远行的剪影。',
    },
    {
      src: '图片/3.jpg',
      pos: '50% 26%',
      title: '深海提灯奇旅',
      tag: '幻想画卷',
      desc: '幽蓝水色、游鱼与提灯交织的幻想画卷。',
    },
    {
      src: '图片/4.jpg',
      pos: '50% 42%',
      title: '靠窗的夏日海岸',
      tag: '笔记配图',
      desc: '在海风吹拂的教室窗边伏案记录灵感。',
    },
    {
      src: '图片/5.jpg',
      pos: '50% 48%',
      title: '航站楼云海幕墙',
      tag: '旅途随笔',
      desc: '抬头望向落地窗外翻涌的盛夏积雨云。',
    },
    {
      src: '图片/6.jpg',
      pos: '50% 20%',
      title: '水下星辰琉璃',
      tag: '博主头像',
      desc: '沉浸在清澈深蓝水波中的银发与星光水晶。',
    },
    {
      src: '图片/7.jpg',
      pos: '50% 34%',
      title: '晴空道口与盛夏云',
      tag: '夏日光影',
      desc: '站在晴朗蓝天与道口信号灯下，仰望翻涌的夏日积雨云。',
    },
    {
      src: '图片/8.jpg',
      pos: '50% 36%',
      title: '暖阳与掌中小猫',
      tag: '温柔续章',
      desc: '与开屏画面遥相呼应，斑驳日光里轻捧着三花小猫的安静瞬间。',
    },
    {
      src: '图片/9.jpg',
      pos: '50% 34%',
      title: '雾蓝飞羽与微风',
      tag: '清冷蓝调',
      desc: '轻盈白羽掠过雾蓝眼眸，带着冬日晴空的清冽气息。',
    },
  ],

  /* 友情链接 */
  friends: [
    {
      name: '星汐笔记',
      desc: '专注前端动效与界面美学的蓝色系小站',
      avatar: '图片/7.jpg',
      pos: '50% 32%',
      tag: '前端设计',
    },
    {
      name: '雪境手记',
      desc: '记录算法、旅行与动漫巡礼的安静角落',
      avatar: '图片/2.jpg',
      pos: '50% 30%',
      tag: '技术生活',
    },
    {
      name: '云端候机室',
      desc: '收集天空摄影与轻音乐的个人空间',
      avatar: '图片/8.jpg',
      pos: '50% 30%',
      tag: '摄影音乐',
    },
    {
      name: '深蓝实验室',
      desc: '折腾纯原生 Web 组件与创意交互',
      avatar: '图片/9.jpg',
      pos: '50% 36%',
      tag: '创意开发',
    },
  ],
};
