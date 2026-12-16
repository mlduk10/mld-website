import { aboutIntro, africaText, ceoQuote, homeIntro } from './content'
import { b, rt } from './helpers'

/** A link to another CMS document, resolved to an id by the seed script. */
export const ref = (collection: 'pages' | 'sectors', slug: string) => ({
  __ref: { collection, slug },
})
export const img = (key: string) => ({ __img: key })

const link = (
  label: ReturnType<typeof b>,
  collection: 'pages' | 'sectors',
  slug: string,
  appearance = 'link',
) => ({
  label,
  type: 'internal',
  reference: ref(collection, slug),
  appearance,
})

export const pages = [
  // ---------------------------------------------------------------- Home
  {
    slug: 'home',
    title: b('Home', '首页'),
    seo: {
      title: b(
        'MLD Star Chain Cloud Technology (UK) | Sustainable technology',
        'MLD星链云科技（英国）有限公司 | 可持续技术解决方案',
      ),
      description: b(
        'London-based sustainable technology company connecting the UK, China and global partners in solar, energy grids, cloud, telecoms, water and electric vehicles.',
        '总部位于伦敦的可持续技术公司，连接英国、中国与全球合作伙伴，业务涵盖太阳能、电网、云科技、网络通讯、水处理与电动汽车。',
      ),
    },
    layout: [
      {
        blockType: 'hero',
        layout: 'cover',
        eyebrow: b('MLD Star Chain Cloud Technology (UK)', 'MLD星链云科技（英国）'),
        heading: b('Powering a greener future.', '推动绿色未来。'),
        subheading: b(
          'Sustainable technology connecting the UK, China and partners worldwide.',
          '以可持续技术，连接英国、中国与全球合作伙伴。',
        ),
        links: [
          link(b('Explore what we do', '了解业务领域'), 'pages', 'what-we-do', 'button'),
          link(b('About MLD', '关于MLD'), 'pages', 'about'),
        ],
        image: img('solarHero'),
        tone: 'default',
      },
      {
        blockType: 'richText',
        eyebrow: b('About us', '关于我们'),
        heading: b('Integrity and pragmatism. Unity of purpose.', '诚信务实，方向一致。'),
        content: homeIntro,
        width: 'narrow',
        tone: 'default',
      },
      {
        blockType: 'tiles',
        columns: '2',
        tiles: [
          {
            eyebrow: b('Solar and storage', '太阳能与储能'),
            title: b('Clean power, stored and ready.', '清洁电力，储备就绪。'),
            text: b(
              'High-efficiency modules, integrated storage and smart charging.',
              '高效组件、集成储能与智能充电。',
            ),
            image: img('solarCity'),
            textColour: 'light',
            links: [
              link(b('Explore solar and storage', '了解太阳能与储能'), 'sectors', 'solar-energy'),
            ],
          },
          {
            eyebrow: b('Infrastructure', '基础设施'),
            title: b('Grids built for renewables.', '为可再生能源而建的电网。'),
            text: b('Building and upgrading national energy grids.', '建设和升级国家电网。'),
            image: img('offshoreWind'),
            textColour: 'light',
            links: [
              link(b('Explore infrastructure', '了解基础设施建设'), 'sectors', 'infrastructure'),
            ],
          },
        ],
      },
      {
        blockType: 'sectors',
        eyebrow: b('What we do', '业务领域'),
        heading: b('Six sectors. One direction.', '六大领域，方向一致。'),
        intro: b(
          'Every area of our work focuses on technology that reduces emissions and protects the environment.',
          '我们的每一项业务都聚焦于减少排放、保护环境的技术。',
        ),
        style: 'tiles',
        tone: 'default',
      },
      {
        blockType: 'stats',
        heading: b('MLD at a glance', 'MLD概览'),
        items: [
          { value: b('2022', '2022'), label: b('Year MLD was founded', 'MLD成立年份') },
          { value: b('6', '6'), label: b('Sectors of activity', '业务领域') },
          {
            value: b('3', '3'),
            label: b(
              'Regions of focus: Europe, the Americas and Africa',
              '重点地区：欧洲、美洲、非洲',
            ),
          },
          {
            value: b('2012', '2012'),
            label: b('Year MP Express Telecom was founded', 'MP Express Telecom创立年份'),
          },
        ],
        tone: 'muted',
      },
      {
        blockType: 'split',
        eyebrow: b('Projects', '项目'),
        heading: b(
          'Energy and infrastructure partnerships in Africa.',
          '携手非洲，共建能源与基础设施。',
        ),
        body: b(rt(africaText.en), rt(africaText.zh)),
        links: [link(b('View our projects', '查看项目'), 'pages', 'projects')],
        image: img('globalNetwork'),
        imagePosition: 'left',
        tone: 'default',
      },
      {
        blockType: 'cta',
        heading: b('Let’s build a greener future together.', '携手共建绿色未来。'),
        intro: b(
          'Governments, investors and technology partners: we would be glad to hear from you.',
          '无论您是政府机构、投资方还是技术合作伙伴，我们都期待与您交流。',
        ),
        links: [link(b('Contact us', '联系我们'), 'pages', 'contact', 'button')],
        tone: 'muted',
      },
    ],
  },

  // ---------------------------------------------------------------- About
  {
    slug: 'about',
    title: b('About', '关于我们'),
    seo: {
      title: b('About us', '关于我们'),
      description: b(
        'Founded in 2022 by Mrs Xue Haiping and Mr Zhang Min, MLD is a UK-based sustainable technology company connecting the UK, China and global partners.',
        'MLD由薛海平女士与张敏先生于2022年创立，是一家总部位于英国的可持续技术公司，连接英国、中国与全球合作伙伴。',
      ),
    },
    layout: [
      {
        blockType: 'hero',
        layout: 'stacked',
        eyebrow: b('About MLD', '关于MLD'),
        heading: b('Connecting the UK, China and the world.', '连接英国、中国与世界。'),
        subheading: b(
          'A UK-based company dedicated to sustainable technology solutions.',
          '一家总部位于英国、致力于可持续技术解决方案的公司。',
        ),
        image: img('londonCity'),
        tone: 'default',
      },
      {
        blockType: 'richText',
        eyebrow: b('Who we are', '公司简介'),
        heading: b('Based in the UK. Working with the world.', '立足英国，携手全球。'),
        content: aboutIntro,
        width: 'narrow',
        tone: 'default',
      },
      {
        blockType: 'split',
        anchor: 'our-story',
        eyebrow: b('Our story', '发展历程'),
        heading: b('Founded on 9 September 2022.', '成立于2022年9月9日。'),
        body: b(
          rt(`MLD Star Chain Cloud Technology (UK) Co., Ltd was founded by Mrs Xue Haiping (Managing Director) and Mr Zhang Min (Chief Executive Officer). The company is built on an expert UK international telecommunications network team and integrates advanced technology resources from world-renowned educational institutions.

We use these resources to strengthen partnerships and carry out infrastructure projects across Europe, the Americas and Africa, particularly in national power grids, healthcare and public infrastructure.`),
          rt(`MLD星链云科技（英国）有限公司由薛海平女士（董事总经理）和张敏先生（首席执行官）共同创办。公司依托英国国际电信网络专家团队，整合世界知名教育机构的先进技术资源。

我们以这些资源加强合作伙伴关系，在欧洲、美洲和非洲开展基础设施项目，尤其是国家电网、医疗卫生和公共基础设施领域。`),
        ),
        image: img('shanghai'),
        imagePosition: 'right',
        tone: 'muted',
      },
      {
        blockType: 'split',
        eyebrow: b('UK–China cooperation', '中英合作'),
        heading: b('Mutual benefit, in both directions.', '双向互利，合作共赢。'),
        body: b(
          rt(`The Belt and Road Initiative has created new opportunities for overseas Chinese. MLD introduces advanced British technology to China and helps Chinese companies to “go global”, for mutual benefit. We actively promote cooperation between China and the UK in environmental technology.

Our Chief Executive believes overseas Chinese businesspeople should make full use of their networks and business experience to contribute to the Belt and Road Initiative.`),
          rt(`“一带一路”倡议为海外华人带来了新的机遇。MLD致力于将英国先进技术引入中国，同时帮助中国企业“走出去”，实现互利共赢，积极推动中英两国在环保技术领域的合作。

公司首席执行官认为，海外侨商应充分发挥人脉优势和商业经验，为“一带一路”建设贡献力量。`),
        ),
        image: img('globalNetwork'),
        imagePosition: 'left',
        tone: 'default',
      },
      ceoQuote,
      {
        blockType: 'tiles',
        columns: '2',
        tiles: [
          {
            eyebrow: b('Vision', '愿景'),
            title: b('Powering a greener future.', '推动绿色未来。'),
            text: b(
              'Innovation in renewable energy, sustainable infrastructure and clean technology, for a world in harmony with nature: a future powered by progress, not pollution.',
              '在可再生能源、可持续基础设施和清洁技术领域推动创新，创造人与自然和谐共存的世界，构建由进步而非污染驱动的未来。',
            ),
            image: img('solarCity'),
            textColour: 'light',
          },
          {
            eyebrow: b('Mission', '使命'),
            title: b('Leading the way in solar power.', '引领太阳能发展。'),
            text: b(
              'Solar solutions that combine clean power with battery storage and charging infrastructure, promoting energy independence and reducing reliance on fossil fuels.',
              '将清洁太阳能与电池储能和充电基础设施相结合，推动能源独立，减少对化石燃料的依赖。',
            ),
            image: img('offshoreWind'),
            textColour: 'light',
            links: [
              link(b('Explore solar and storage', '了解太阳能与储能'), 'sectors', 'solar-energy'),
            ],
          },
        ],
      },
      {
        blockType: 'cta',
        heading: b('Meet the people behind MLD.', '认识MLD团队。'),
        links: [
          link(b('Our team', '我们的团队'), 'pages', 'team', 'button'),
          link(b('Contact us', '联系我们'), 'pages', 'contact'),
        ],
        tone: 'default',
      },
    ],
  },

  // ---------------------------------------------------------------- What we do
  {
    slug: 'what-we-do',
    title: b('What we do', '业务领域'),
    seo: {
      title: b('What we do', '业务领域'),
      description: b(
        'MLD works in six sectors: solar power and storage, infrastructure, cloud technology, telecommunications, wastewater treatment and electric vehicles.',
        'MLD业务涵盖六大领域：太阳能与储能、基础设施建设、云科技、网络通讯、废水处理与生态修复、电动汽车与智能出行。',
      ),
    },
    layout: [
      {
        blockType: 'hero',
        layout: 'text',
        eyebrow: b('What we do', '业务领域'),
        heading: b('Technology for a cleaner world.', '以科技守护更清洁的世界。'),
        subheading: b(
          'Six sectors, each focused on reducing emissions and protecting the environment.',
          '六大业务领域，聚焦减少排放与保护环境。',
        ),
        tone: 'default',
      },
      { blockType: 'sectors', style: 'tiles', tone: 'default' },
      {
        blockType: 'cta',
        heading: b('Have a project in mind?', '有合作项目？'),
        intro: b(
          'Tell us about it and we will be glad to discuss how we can work together.',
          '欢迎与我们联系，共同探讨合作方式。',
        ),
        links: [link(b('Contact us', '联系我们'), 'pages', 'contact', 'button')],
        tone: 'muted',
      },
    ],
  },

  // ---------------------------------------------------------------- Projects
  {
    slug: 'projects',
    title: b('Projects', '项目'),
    seo: {
      title: b('Projects', '项目案例'),
      description: b(
        'MLD’s energy and infrastructure projects, including cooperation projects with several African countries, some of which have been completed.',
        'MLD的能源与基础设施项目，包括与非洲多国开展的合作项目，部分项目已圆满完成。',
      ),
    },
    layout: [
      {
        blockType: 'hero',
        layout: 'text',
        eyebrow: b('Projects', '项目'),
        heading: b('Energy and infrastructure projects.', '能源与基础设施项目。'),
        subheading: africaText,
        tone: 'default',
      },
      { blockType: 'projects', limit: 48, showFilters: true, tone: 'default' },
      {
        blockType: 'cta',
        heading: b('Partner with us.', '与我们合作。'),
        links: [link(b('Contact us', '联系我们'), 'pages', 'contact', 'button')],
        tone: 'muted',
      },
    ],
  },

  // ---------------------------------------------------------------- Team
  {
    slug: 'team',
    title: b('Our team', '我们的团队'),
    seo: {
      title: b('Our team', '我们的团队'),
      description: b(
        'The team behind MLD Star Chain Cloud Technology (UK) Co., Ltd, built on an expert UK international telecommunications network team.',
        'MLD星链云科技（英国）有限公司的团队，依托英国国际电信网络专家团队。',
      ),
    },
    layout: [
      {
        blockType: 'hero',
        layout: 'text',
        eyebrow: b('Our team', '我们的团队'),
        heading: b('The people behind MLD.', 'MLD团队。'),
        subheading: b(
          'Built on an expert UK international telecommunications network team, with technology resources from world-renowned educational institutions.',
          '依托英国国际电信网络专家团队，整合世界知名教育机构的技术资源。',
        ),
        tone: 'default',
      },
      {
        blockType: 'team',
        group: 'leadership',
        heading: b('Leadership', '管理层'),
        tone: 'default',
      },
      { blockType: 'team', group: 'team', heading: b('Team', '团队成员'), tone: 'default' },
      { blockType: 'team', group: 'advisers', heading: b('Advisers', '顾问'), tone: 'default' },
      {
        blockType: 'cta',
        heading: b('Work with us.', '与我们合作。'),
        links: [link(b('Contact us', '联系我们'), 'pages', 'contact', 'button')],
        tone: 'muted',
      },
    ],
  },

  // ---------------------------------------------------------------- News
  {
    slug: 'news',
    title: b('News', '新闻'),
    seo: {
      title: b('News', '新闻动态'),
      description: b(
        'News and updates from MLD Star Chain Cloud Technology (UK) Co., Ltd.',
        'MLD星链云科技（英国）有限公司的新闻与最新动态。',
      ),
    },
    layout: [
      {
        blockType: 'hero',
        layout: 'text',
        eyebrow: b('News', '新闻'),
        heading: b('Latest from MLD.', 'MLD最新动态。'),
        tone: 'default',
      },
      { blockType: 'newsList', limit: 24, tone: 'default' },
    ],
  },

  // ---------------------------------------------------------------- Contact
  {
    slug: 'contact',
    title: b('Contact', '联系我们'),
    seo: {
      title: b('Contact us', '联系我们'),
      description: b(
        'Contact MLD Star Chain Cloud Technology at 11 Little Newport Street, London WC2H 7JJ, or send an enquiry about partnerships and projects.',
        '联系MLD星链云科技：英国伦敦11 Little Newport Street，邮编WC2H 7JJ。欢迎垂询合作与项目事宜。',
      ),
    },
    layout: [
      {
        blockType: 'hero',
        layout: 'text',
        eyebrow: b('Contact us', '联系我们'),
        heading: b('Let’s talk.', '期待与您交流。'),
        subheading: b(
          'Questions, partnerships or project enquiries. Write to us in English or Chinese.',
          '欢迎垂询、洽谈合作或项目，中英文均可。',
        ),
        tone: 'default',
      },
      {
        blockType: 'contact',
        showForm: true,
        formIntro: b(
          'Send us a message and the right person will reply.',
          '请留下您的信息，我们会安排相关负责人回复。',
        ),
        tone: 'default',
      },
    ],
  },

  // ---------------------------------------------------------------- Legal
  {
    slug: 'privacy',
    title: b('Privacy notice', '隐私声明'),
    seo: {
      description: b(
        'How MLD Star Chain Cloud Technology (UK) Co., Ltd uses personal data collected through this website, and your rights under UK GDPR.',
        'MLD星链云科技（英国）有限公司如何使用通过本网站收集的个人数据，以及您依据英国GDPR享有的权利。',
      ),
    },
    layout: [
      {
        blockType: 'hero',
        layout: 'text',
        heading: b('Privacy notice', '隐私声明'),
        tone: 'default',
      },
      {
        blockType: 'richText',
        width: 'narrow',
        tone: 'default',
        content: b(
          rt(`This notice explains how MLD Star Chain Cloud Technology (UK) Co., Ltd (“MLD”, “we”) uses personal data collected through this website. We are the controller of that data under the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.

## What we collect

- **Enquiries:** when you use the contact form we collect your name, email address and message, and, if you choose to give them, your organisation, telephone number and subject.
- **Preferences:** your language and appearance (light or dark) choices, stored on your device.
- **Technical data:** our hosting provider keeps short-term server logs (such as IP address and browser type) to keep the site secure.

We do not use advertising or tracking cookies.

## Why we use it

- To reply to your enquiry and to discuss any resulting business relationship. Our lawful basis is our legitimate interest in responding to people who contact us, or taking steps at your request before entering into a contract.
- To keep the website secure and working. Our lawful basis is our legitimate interest in protecting our systems.

## Who we share it with

Only with service providers who host and operate this website and our email, under contracts that require them to protect your data. Some providers may process data outside the UK; where they do, appropriate safeguards (such as the UK International Data Transfer Agreement) are used. We do not sell personal data.

## How long we keep it

Enquiries are kept for up to 24 months after our last contact with you, unless they lead to a business relationship, in which case our normal business records retention applies.

## Your rights

You have the right to access, correct or delete your personal data, to restrict or object to its use, and to data portability. To exercise these rights, contact us using the details on our contact page.

You also have the right to complain to the Information Commissioner’s Office (ICO) at ico.org.uk or on 0303 123 1113.

## Changes

We may update this notice from time to time. The current version is always published on this page.`),
          rt(`本声明说明MLD星链云科技（英国）有限公司（“MLD”或“我们”）如何使用通过本网站收集的个人数据。根据《英国通用数据保护条例》（UK GDPR）及《2018年数据保护法》，我们是上述数据的控制者。

## 我们收集的信息

- **咨询信息：** 当您使用联系表单时，我们会收集您的姓名、电子邮箱和留言内容，以及您自愿提供的单位、电话号码和主题。
- **偏好设置：** 您选择的语言和外观（浅色或深色）将保存在您的设备上。
- **技术数据：** 我们的托管服务商会短期保存服务器日志（如IP地址和浏览器类型），以保障网站安全。

我们不使用广告或追踪类Cookie。

## 使用目的

- 回复您的咨询，并洽谈可能由此产生的业务合作。法律依据为我们回复联系人的正当利益，或应您的要求在签订合同前采取相应步骤。
- 保障网站安全和正常运行。法律依据为我们保护自身系统的正当利益。

## 信息共享

我们仅与托管和运营本网站及电子邮件的服务商共享数据，并以合同要求其保护您的数据。部分服务商可能在英国境外处理数据；如有此情况，我们将采取适当保障措施（如英国《国际数据传输协议》）。我们不会出售个人数据。

## 保存期限

咨询信息自最后一次联系起最多保存24个月；如由此建立业务关系，则按我们的常规业务记录保存期限处理。

## 您的权利

您有权查阅、更正或删除您的个人数据，有权限制或反对数据的使用，并享有数据可携带权。如需行使上述权利，请通过联系页面上的方式与我们联系。

您也有权向英国信息专员办公室（ICO）投诉：ico.org.uk，电话 0303 123 1113。

## 声明更新

我们可能不时更新本声明，最新版本将始终在本页面发布。`),
        ),
      },
    ],
  },
  {
    slug: 'cookies',
    title: b('Cookie notice', 'Cookie声明'),
    seo: {
      description: b(
        'The strictly necessary cookies and local storage used by this website. No analytics, advertising or tracking cookies.',
        '本网站使用的必要Cookie及本地存储说明。本网站不使用分析、广告或追踪类Cookie。',
      ),
    },
    layout: [
      {
        blockType: 'hero',
        layout: 'text',
        heading: b('Cookie notice', 'Cookie声明'),
        tone: 'default',
      },
      {
        blockType: 'richText',
        width: 'narrow',
        tone: 'default',
        content: b(
          rt(`This website uses only cookies and similar storage that are strictly necessary for it to work, so no consent banner is shown.

- **mld-locale** (cookie, 12 months): remembers whether you chose English or Chinese.
- **mld-theme** (local storage, until cleared): remembers your light or dark appearance choice.
- **payload-token** (cookie, up to 8 hours): used only when signing in to the content management system.

People who edit the website may also receive a few other strictly necessary cookies while signed in (for example, to preview unpublished pages). Visitors who do not sign in never receive them.

We do not use analytics, advertising or social media tracking cookies. If this changes, we will update this notice and ask for your consent first.`),
          rt(`本网站仅使用网站正常运行所必需的Cookie及类似存储技术，因此不显示同意提示。

- **mld-locale**（Cookie，12个月）：记住您选择的中文或英文。
- **mld-theme**（本地存储，直至清除）：记住您选择的浅色或深色外观。
- **payload-token**（Cookie，最长8小时）：仅在登录内容管理系统时使用。

网站编辑人员登录后，还可能收到少量其他必要Cookie（例如用于预览未发布的页面）。未登录的访客不会收到这些Cookie。

我们不使用分析、广告或社交媒体追踪类Cookie。如有变化，我们将更新本声明并事先征得您的同意。`),
        ),
      },
    ],
  },
  {
    slug: 'terms',
    title: b('Terms of use', '使用条款'),
    seo: {
      description: b(
        'Terms governing the use of the MLD Star Chain Cloud Technology (UK) Co., Ltd website, under the law of England and Wales.',
        'MLD星链云科技（英国）有限公司网站的使用条款，受英格兰及威尔士法律管辖。',
      ),
    },
    layout: [
      {
        blockType: 'hero',
        layout: 'text',
        heading: b('Terms of use', '使用条款'),
        tone: 'default',
      },
      {
        blockType: 'richText',
        width: 'narrow',
        tone: 'default',
        content: b(
          rt(`This website is operated by MLD Star Chain Cloud Technology (UK) Co., Ltd. Our company registration details are shown at the foot of every page.

## Use of this website

The content of this website is provided for general information only. While we take care to keep it accurate and up to date, it does not constitute professional advice or an offer to enter into any contract.

## Intellectual property

Unless stated otherwise, the text, images, logos and design of this website belong to MLD or are used under licence. You may view and print pages for your own reference, but you may not reproduce them for commercial purposes without our written permission. Third-party names and trade marks belong to their respective owners.

## Links

Links to other websites are provided for convenience. We are not responsible for their content.

## Liability

Nothing in these terms limits liability that cannot be limited under the law of England and Wales. Otherwise, we are not liable for any loss arising from use of, or reliance on, this website.

## Governing law

These terms are governed by the law of England and Wales, and the courts of England and Wales have exclusive jurisdiction. If there is any difference between the English and Chinese versions of these terms, the English version prevails.`),
          rt(`本网站由MLD星链云科技（英国）有限公司运营。公司注册信息显示于每个页面底部。

## 网站使用

本网站内容仅供一般参考。我们努力确保内容准确、及时，但其不构成专业建议，也不构成订立任何合同的要约。

## 知识产权

除另有说明外，本网站的文字、图片、标志及设计均归MLD所有或经授权使用。您可浏览和打印页面供个人参考，但未经我们书面许可，不得用于商业复制。第三方名称和商标归其各自所有者所有。

## 外部链接

本网站提供的外部链接仅为方便访问，我们不对其内容负责。

## 责任

本条款不限制依据英格兰及威尔士法律不得限制的责任。除此之外，我们不对因使用或依赖本网站而产生的任何损失承担责任。

## 适用法律

本条款受英格兰及威尔士法律管辖，英格兰及威尔士法院拥有专属管辖权。本条款中英文版本如有差异，以英文版本为准。`),
        ),
      },
    ],
  },
]
