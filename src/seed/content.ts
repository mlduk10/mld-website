import { b, rt } from './helpers'

/**
 * Starting content, taken from the MLD Company Profile 2026 (English and Chinese).
 * Obvious typing errors in the Chinese source have been corrected; everything here
 * can be edited in the admin.
 */

export const images = {
  mark: { file: 'mld-mark.png', alt: b('MLD logo', 'MLD标志') },
  lockup: {
    file: 'mld-lockup.png',
    alt: b(
      'MLD Star Chain Cloud Technology (UK) Co., Ltd logo',
      'MLD星链云科技（英国）有限公司标志',
    ),
  },
  solarHero: {
    file: 'solar-hero.jpg',
    alt: b(
      'Solar panels and a wind turbine under a clear blue sky',
      '蓝天下的太阳能电池板与风力发电机',
    ),
  },
  londonCity: {
    file: 'london-city.jpg',
    alt: b('The City of London skyline at dusk', '黄昏时分的伦敦金融城天际线'),
  },
  shanghai: {
    file: 'shanghai.jpg',
    alt: b('The Shanghai skyline along the Huangpu River', '黄浦江畔的上海天际线'),
  },
  globalNetwork: {
    file: 'global-network.jpg',
    alt: b(
      'The Earth from space with lines of light connecting cities',
      '从太空俯瞰地球，光线连接各大城市',
    ),
  },
  solarCity: {
    file: 'solar-city.jpg',
    alt: b(
      'Solar panels among greenery in front of a modern city',
      '现代城市前绿植环绕的太阳能电池板',
    ),
  },
  offshoreWind: {
    file: 'offshore-wind.jpg',
    alt: b('An offshore wind farm stretching to the horizon', '延伸至海平线的海上风电场'),
  },
  infrastructure: {
    file: 'infrastructure.jpg',
    alt: b(
      'Aerial view of a motorway interchange surrounded by trees',
      '绿树环绕的高速公路立交桥鸟瞰图',
    ),
  },
  cloud: { file: 'cloud.jpg', alt: b('A green leaf on a circuit board', '电路板上的一片绿叶') },
  londonTelecom: {
    file: 'london-telecom.jpg',
    alt: b('A red telephone box in front of Big Ben, London', '伦敦大本钟前的红色电话亭'),
  },
  connectedCity: {
    file: 'connected-city.jpg',
    alt: b('A city at night overlaid with network connections', '夜色中的城市与网络连接示意'),
  },
  wastewater: {
    file: 'wastewater.jpg',
    alt: b('Aerial view of a wastewater treatment plant', '污水处理厂鸟瞰图'),
  },
  ev: {
    file: 'ev-charging.jpg',
    alt: b('An electric car charging at a wall-mounted charger', '正在壁挂式充电桩充电的电动汽车'),
  },
  towerBridge: {
    file: 'tower-bridge.jpg',
    alt: b('Tower Bridge, London, at night', '夜色中的伦敦塔桥'),
  },
  solarPark: {
    file: 'solar-park.jpg',
    alt: b('Rows of solar panels in a park beside city buildings', '城市建筑旁成排的太阳能电池板'),
  },
} as const

export type ImageKey = keyof typeof images

// ---------- Sectors ----------
// Titles use sentence case, like every other heading on the site.
export const sectors = [
  {
    slug: 'solar-energy',
    order: 1,
    image: 'solarPark' as ImageKey,
    title: b('Solar power and energy storage', '太阳能与储能'),
    tagline: b('Leading the way in solar power', '引领太阳能发展'),
    summary: b(
      'High-efficiency P-type and N-type modules, integrated solar storage and smart charging.',
      '高效P型与N型组件、集成太阳能储能与智能充电系统。',
    ),
    seo: {
      title: b('Solar power and energy storage', '太阳能与储能'),
      description: b(
        'MLD develops solar energy solutions: high-efficiency P-type and N-type modules, integrated battery storage and smart charging that reduce reliance on fossil fuels.',
        'MLD提供太阳能解决方案：高效P型与N型光伏组件、集成电池储能与智能充电系统，减少对化石燃料的依赖。',
      ),
    },
    body: b(
      rt(`We develop advanced solar energy solutions, including high-efficiency P-type and N-type modules, integrated solar storage and smart charging systems.

Our intelligent systems combine solar power with battery storage and charging infrastructure, supporting energy independence and reducing reliance on fossil fuels.`),
      rt(`我们致力于先进的太阳能解决方案，包括高效P型与N型组件、集成太阳能储能系统和智能充电系统。

我们的智能系统将清洁的太阳能与电池储能和充电基础设施相结合，推动能源独立，减少对化石燃料的依赖。`),
    ),
    highlights: [
      {
        title: b('High-efficiency modules', '高效组件'),
        text: b('P-type and N-type photovoltaic modules.', 'P型与N型光伏组件。'),
      },
      {
        title: b('Integrated storage', '集成储能'),
        text: b('Solar generation paired with battery storage.', '太阳能发电与电池储能相结合。'),
      },
      {
        title: b('Smart charging', '智能充电'),
        text: b('Charging infrastructure powered by solar energy.', '由太阳能驱动的充电基础设施。'),
      },
    ],
  },
  {
    slug: 'infrastructure',
    order: 2,
    image: 'infrastructure' as ImageKey,
    gallery: ['offshoreWind'] as ImageKey[],
    title: b('Infrastructure development', '基础设施建设'),
    tagline: b('Investing in a sustainable energy future', '投资可持续能源的未来'),
    summary: b(
      'Building and upgrading national energy grids to integrate renewable energy and deliver reliable power.',
      '建设和升级国家电网，高效整合可再生能源，提供可靠电力。',
    ),
    seo: {
      title: b('Infrastructure development', '基础设施建设'),
      description: b(
        'MLD builds and upgrades national energy grids to integrate renewable energy, and works on healthcare and public infrastructure in Europe, the Americas and Africa.',
        'MLD建设和升级国家电网以整合可再生能源，并在欧洲、美洲和非洲开展医疗卫生及公共基础设施项目。',
      ),
    },
    body: b(
      rt(`Strong infrastructure is essential to a green economy.

MLD builds and upgrades national energy grids so they integrate renewable energy efficiently and provide a reliable, sustainable power supply. We also carry out healthcare and public infrastructure projects across Europe, the Americas and Africa.`),
      rt(`强大的基础设施是绿色经济的关键。

MLD积极参与建设和升级国家电网，高效整合可再生能源，提供可靠、可持续的电力供应。我们还在欧洲、美洲和非洲开展医疗卫生及公共基础设施项目。`),
    ),
    highlights: [
      {
        title: b('National power grids', '国家电网'),
        text: b('Grids that integrate renewable energy.', '整合可再生能源的电网。'),
      },
      {
        title: b('Healthcare', '医疗卫生'),
        text: b('Healthcare infrastructure projects.', '医疗卫生基础设施项目。'),
      },
      {
        title: b('Public infrastructure', '公共基础设施'),
        text: b('Projects in Europe, the Americas and Africa.', '覆盖欧洲、美洲和非洲的项目。'),
      },
    ],
  },
  {
    slug: 'cloud-technology',
    order: 3,
    image: 'cloud' as ImageKey,
    title: b('Cloud technology', '云科技'),
    tagline: b('Empowering green innovation with cloud technology', '以云技术赋能绿色创新'),
    summary: b(
      'Cloud services that support energy data analysis, smart cities and shared research.',
      '以云技术支持能源数据分析、智慧城市与科研共享。',
    ),
    seo: {
      title: b('Cloud technology', '云科技'),
      description: b(
        'MLD uses cloud technology to support green initiatives, from data analysis for energy-efficient buildings and smart cities to a platform for sustainable research.',
        'MLD利用云技术支持绿色项目，涵盖节能建筑与智慧城市的数据分析，以及可持续技术研发共享平台。',
      ),
    },
    body: b(
      rt(`Cloud technology helps optimise resources and fosters collaboration.

We use the cloud to support green initiatives, such as data analysis for energy-efficient buildings and smart cities. We also provide a platform where researchers and developers can share knowledge and accelerate the development of sustainable solutions.`),
      rt(`云技术在优化资源和促进协作方面至关重要。

我们利用云技术支持绿色项目，例如节能建筑和智慧城市的数据分析。我们还为研究人员和开发者提供平台，共享知识，加速可持续解决方案的开发。`),
    ),
    highlights: [
      {
        title: b('Energy data analysis', '能源数据分析'),
        text: b('Data analysis for energy-efficient buildings.', '节能建筑数据分析。'),
      },
      {
        title: b('Smart cities', '智慧城市'),
        text: b('Data analysis for smart cities.', '智慧城市数据分析。'),
      },
      {
        title: b('Shared research', '科研共享'),
        text: b(
          'A platform for researchers and developers to share knowledge.',
          '供研究人员与开发者共享知识的平台。',
        ),
      },
    ],
  },
  {
    slug: 'telecommunications',
    order: 4,
    image: 'londonTelecom' as ImageKey,
    gallery: ['connectedCity'] as ImageKey[],
    title: b('Telecommunications', '网络通讯'),
    tagline: b('MP Express Telecom, founded in 2012', 'MP Express Telecom，创立于2012年'),
    summary: b(
      'Our family-owned international communications company in central London, serving the Chinese community.',
      '我们位于伦敦市中心的家族企业，长期为华人社区提供国际通信服务。',
    ),
    seo: {
      title: b('Telecommunications: MP Express Telecom', '网络通讯：MP Express Telecom'),
      description: b(
        'MP Express Telecom Limited, founded in 2012, provides international communications for Chinese professionals and students in the UK, with branches in central London.',
        'MP Express Telecom Limited创立于2012年，在伦敦市中心设有分支，为在英中国商务人士和学生提供国际通信服务。',
      ),
    },
    body: b(
      rt(`**MP EXPRESS TELECOM LIMITED** (MPET) is our family-owned international communications (IC) network company. With branches in central London, it has served the Chinese community for many years.

Mr Zhang Min founded the company on 3 April 2012 and serves as its Chairman and Chief Executive Officer. MP began as a joint venture with Jewish partners, creating our international IP card brand. As a long-standing Chinese telecom company in London, it has evolved with the digital age.

## Operations

MPET partners with major operators worldwide, including Vodafone, O2, EE, 3G, Lebara, Lyca, Giffgaff, China Telecom, China Unicom and China Mobile. It provides convenient, language-friendly international communication services for Chinese business professionals and students in the UK.`),
      rt(`**MP EXPRESS TELECOM LIMITED**（MPET）是我们的家族企业，是一家历史悠久的国际通信网络公司，在伦敦市中心设有分支，长期为华人社区服务。

公司由张敏先生于2012年4月3日创立，张先生现任公司董事长兼首席执行官（CEO）。MP初期是与犹太合作伙伴合资创建的国际IP卡品牌。作为伦敦一家历史悠久的华人电信公司，MP与全球数字化时代共同发展。

## 业务概述

MPET与全球主要运营商建立了合作伙伴关系，包括Vodafone、O2、EE、3G、Lebara、Lyca、Giffgaff、中国电信、中国联通和中国移动，为在英国的中国商务人士和学生提供便捷、语言友好的国际通信服务。`),
    ),
  },
  {
    slug: 'wastewater-ecosystems',
    order: 5,
    image: 'wastewater' as ImageKey,
    title: b('Wastewater treatment and ecosystem restoration', '废水处理与生态修复'),
    tagline: b('Protecting our planet', '守护我们的星球'),
    summary: b(
      'Wastewater treatment for cleaner water, and restoration projects that protect biodiversity.',
      '以废水处理守护清洁水源，以生态修复保护生物多样性。',
    ),
    seo: {
      title: b('Wastewater treatment and ecosystem restoration', '废水处理与生态修复'),
      description: b(
        'MLD works on wastewater treatment technology to keep water clean and prevent pollution, and on ecosystem restoration projects that promote biodiversity.',
        'MLD致力于废水处理技术，保障水资源清洁、防止污染，并开展促进生物多样性的生态修复项目。',
      ),
    },
    body: b(
      rt(`A healthy environment is the foundation of a sustainable future.

MLD is at the forefront of wastewater treatment technology, helping to keep water resources clean and prevent pollution. We are also committed to ecosystem restoration projects that promote biodiversity and a harmonious relationship between human development and nature.`),
      rt(`健康的环境是可持续未来的基础。

MLD在废水处理技术领域处于前沿，致力于保障水资源清洁、防止污染。我们还积极开展生态系统修复项目，促进生物多样性，推动人类发展与自然和谐共存。`),
    ),
    highlights: [
      {
        title: b('Wastewater treatment', '废水处理'),
        text: b('Cleaner water and less pollution.', '更清洁的水源，更少的污染。'),
      },
      {
        title: b('Ecosystem restoration', '生态修复'),
        text: b('Projects that promote biodiversity.', '促进生物多样性的修复项目。'),
      },
    ],
  },
  {
    slug: 'electric-vehicles',
    order: 6,
    image: 'ev' as ImageKey,
    title: b('Electric vehicles and smart mobility', '电动汽车与智能出行'),
    tagline: b('Driving a cleaner future', '驱动更清洁的未来'),
    summary: b(
      'Charging infrastructure and smart mobility that work hand in hand with renewable energy.',
      '与可再生能源相融合的充电基础设施与智能出行。',
    ),
    seo: {
      title: b('Electric vehicles and smart mobility', '电动汽车与智能出行'),
      description: b(
        'MLD promotes electric vehicles by developing charging infrastructure and smart mobility that integrate with renewable energy for cleaner cities.',
        'MLD通过建设充电基础设施、发展与可再生能源融合的智能出行，推动电动汽车普及，打造更清洁的城市。',
      ),
    },
    body: b(
      rt(`Transport is a major source of greenhouse gas emissions.

MLD promotes electric vehicles (EVs) by developing supporting infrastructure and raising awareness. Our aim is smart mobility that integrates seamlessly with renewable energy, reducing carbon emissions and creating cleaner cities.`),
      rt(`交通是温室气体排放的主要来源。

MLD积极推动电动汽车（EV）发展，建设配套基础设施并提升公众意识。我们的目标是实现智能出行与可再生能源的无缝融合，减少碳排放，打造更清洁的城市。`),
    ),
    highlights: [
      {
        title: b('Charging infrastructure', '充电基础设施'),
        text: b('The infrastructure electric vehicles need.', '电动汽车所需的配套设施。'),
      },
      {
        title: b('Smart mobility', '智能出行'),
        text: b('Transport integrated with renewable energy.', '与可再生能源融合的出行方式。'),
      },
    ],
  },
]

// ---------- Reusable copy ----------
export const ceoQuote = {
  blockType: 'quote',
  quote: b(
    'With the UK’s advanced high-tech industry, overseas Chinese businesspeople should seize the opportunity of China’s current industrial upgrading and development, leveraging their unique role to promote cooperation between China and the UK in the high-tech sector.',
    '英国高新技术产业发达，侨商应抓住中国当前产业升级发展的机遇，发挥侨商作用，推动中英两国在高新技术领域的对接合作。',
  ),
  author: b('Zhang Min', '张敏'),
  role: b('Co-founder and Chief Executive Officer', '联合创始人、首席执行官'),
  tone: 'default',
}

export const aboutIntro = b(
  rt(`MLD Star Chain Cloud Technology (UK) Co., Ltd is a UK-based company dedicated to sustainable technology solutions. Founded in 2022, we connect the UK, China and global partners to tackle climate change and environmental challenges, with particular emphasis on cooperation with developing countries and regions.

As overseas Chinese entrepreneurs, we showcase Chinese technological innovation and products on the global stage, helping them gain recognition and success in international markets.`),
  rt(`MLD星链云科技（英国）有限公司是一家总部位于英国的公司，致力于可持续技术解决方案。公司成立于2022年，连接英国、中国及全球合作伙伴，共同应对气候变化和环境问题，尤其重视与发展中国家和地区的合作。

作为海外华商，我们致力于在全球舞台上展示中国的技术创新和产品，助力其在国际市场上获得认可与成功。`),
)

/** Short version for the home page. */
export const homeIntro = b(
  rt(
    `Founded in 2022, MLD Star Chain Cloud Technology (UK) Co., Ltd is a UK-based company dedicated to sustainable technology. We connect the UK, China and global partners to tackle climate change and environmental challenges, with particular emphasis on cooperation with developing countries and regions.`,
  ),
  rt(
    `MLD星链云科技（英国）有限公司成立于2022年，总部位于英国，致力于可持续技术解决方案。我们连接英国、中国及全球合作伙伴，共同应对气候变化和环境问题，尤其重视与发展中国家和地区的合作。`,
  ),
)

export const africaText = b(
  'We are carrying out energy and infrastructure cooperation projects with several African countries, and some have already been completed.',
  '我们正与非洲多国开展能源及基础设施合作项目，部分项目已圆满完成。',
)
