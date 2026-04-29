import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Bot,
  CircleAlert,
  Layers3,
  RefreshCw,
  Sparkles,
  Wand2,
  CheckCircle2,
  ChevronRight,
  MapPinned,
  Ruler,
  Users,
  TimerReset,
} from "lucide-react";

const SITE_PRESETS = [
  {
    id: "bridge",
    label: "桥下灰空间",
    hint: "净高不均、流线穿越、界面冷硬",
    defaults: "桥下空间,社区停留,文化激活",
  },
  {
    id: "factory",
    label: "废弃厂房",
    hint: "大跨空间、结构暴露、更新弹性",
    defaults: "工业遗存,展览,复合使用",
  },
  {
    id: "cylinder",
    label: "筒仓群",
    hint: "体量强、竖向性、适合叙事分层",
    defaults: "疗愈,分阶段叙事,沉浸体验",
  },
];

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function pick(arr, seed, salt = 0) {
  return arr[(seed + salt) % arr.length];
}

function computeAgents(input) {
  const seed = hashString([
    input.siteType,
    input.keywords,
    input.constraints,
    input.users,
    input.budget,
    input.size,
  ].join("|"));

  const kw = input.keywords
    .split(/[,，\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const moodWords = [
    "渐进",
    "包裹",
    "渗透",
    "转译",
    "回游",
    "叠层",
    "留白",
    "触发",
    "缓冲",
    "收束",
  ];

  const spatialStrategies = [
    "以一条连续主路径统摄全场，串联入口、停留节点与核心体验，减少迷失感。",
    "将功能拆解为多个低强度单元，通过半围合界面形成可停可走的灰度空间。",
    "利用竖向高差与视线穿透建立层级，形成‘观察—进入—停留—回望’的叙事链。",
  ];

  const sitePain = {
    bridge: [
      "桥墩重复导致识别度弱",
      "穿行流线与停留需求冲突",
      "阴影、噪声与风环境不稳定",
    ],
    factory: [
      "大尺度空间容易空旷失焦",
      "原结构与新功能之间缺少过渡",
      "光照与材料质感需要重新组织",
    ],
    cylinder: [
      "竖向空间容易形成单向叙事",
      "体块强但内部体验缺乏差异层次",
      "入口与内部深处的心理落差明显",
    ],
  };

  const concept = {
    title: pick(["场地语义转译", "空间情绪编排", "灰空间激活", "叙事型更新"], seed),
    oneSentence: `将“${kw.slice(0, 3).join(" / ") || input.keywords}”转译为可落地的空间秩序，用 ${pick(moodWords, seed, 2)}、${pick(moodWords, seed, 5)} 与 ${pick(moodWords, seed, 7)} 组织体验节奏。`,
    keywords: kw.length ? kw.slice(0, 4) : [input.keywords],
    painPoints: sitePain[input.siteType] || sitePain.bridge,
    strategies: spatialStrategies,
    parameters: {
      openness: clamp(72 - (seed % 28), 30, 85),
      privacy: clamp(35 + (seed % 36), 20, 85),
      circulation: clamp(58 + (seed % 22), 40, 90),
      lighting: clamp(40 + ((seed >> 3) % 40), 25, 88),
      adaptability: clamp(62 + ((seed >> 5) % 24), 35, 92),
    },
  };

  const sizeLevel = input.size.includes("大") ? 3 : input.size.includes("中") ? 2 : 1;
  const budgetLevel = input.budget.includes("高") ? 3 : input.budget.includes("中") ? 2 : 1;
  const userLevel = input.users.includes("公众") ? 3 : input.users.includes("社区") ? 2 : 1;

  const plans = [
    {
      name: "方案 A · 渗透式",
      scoreBase: 78,
      logic: "通过连续界面与轻分隔，将通行和停留叠合，适合灰空间的弱干预更新。",
      program: ["入口缓冲", "过渡廊道", "核心节点", "停留平台", "可变边界"],
      material: ["穿孔金属", "半透膜", "木饰面", "磨砂玻璃"],
    },
    {
      name: "方案 B · 节点式",
      scoreBase: 82,
      logic: "以 3—5 个强记忆节点组织全场，强化识别度，适合文化叙事类项目。",
      program: ["记忆入口", "展示节点", "互动节点", "休憩岛", "回望装置"],
      material: ["砖石", "旧木", "金属网", "亚光涂层"],
    },
    {
      name: "方案 C · 环路式",
      scoreBase: 76,
      logic: "用回环流线与阶段性场景形成探索感，适合疗愈与沉浸体验。",
      program: ["减压前室", "回游路径", "安静舱", "微光空间", "出口过渡"],
      material: ["吸音织物", "浅色木板", "软性照明", "石材基座"],
    },
  ].map((p, idx) => {
    const complexity = [1, 2, 3][idx];
    const fit = clamp(
      p.scoreBase + sizeLevel * 4 + budgetLevel * 2 + userLevel * 3 - complexity * 2 + ((seed >> idx) % 6),
      58,
      95
    );
    return {
      ...p,
      fit,
      risk:
        idx === 0
          ? "低风险，适合快速落地"
          : idx === 1
          ? "中风险，叙事强但施工需控制"
          : "较高风险，体验佳但细节要求高",
      suggestedUse:
        idx === 0
          ? "预算有限 / 需要快速验证"
          : idx === 1
          ? "毕业设计主方案 / 叙事表达优先"
          : "概念表达 / 体验型设计优先",
    };
  });

  const evaluator = {
    overall: clamp(
      74 + sizeLevel * 2 + budgetLevel * 3 + userLevel * 3 + ((seed >> 2) % 7),
      62,
      94
    ),
    reasons: [
      `场地适配度：${clamp(76 + sizeLevel * 3, 60, 95)} / 100`,
      `语义匹配度：${clamp(72 + kw.length * 2, 60, 96)} / 100`,
      `施工可行性：${clamp(70 + budgetLevel * 4, 58, 93)} / 100`,
    ],
    warnings: [
      "警惕概念词过多但空间秩序不足。",
      "避免只做效果图表达，忽略动线与尺度验证。",
    ],
    improvements: [
      "将‘文化’或‘疗愈’转化为可量化参数，例如开合度、视线层级、停留密度。",
      "把主路径压缩成一条可读线，减少无效绕行。",
      "为每个功能节点设置明确的触发机制，而不是平均铺开。",
    ],
  };

  const process = [
    {
      title: "1. 语义解析",
      desc: `从输入中识别核心意图：${concept.keywords.join("、") || input.keywords}。`,
      tag: "Concept Agent",
    },
    {
      title: "2. 空间生成",
      desc: `输出 ${plans.length} 套差异化策略，分别覆盖渗透、节点和环路逻辑。`,
      tag: "Spatial Agent",
    },
    {
      title: "3. 方案评估",
      desc: `对合理性、可实施性与表达力进行评分，并反馈可执行修改项。`,
      tag: "Evaluation Agent",
    },
  ];

  return { concept, plans, evaluator, process };
}

function ScoreBar({ label, value }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm text-slate-700">
        <span>{label}</span>
        <span className="font-medium">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
        <div className="h-full rounded-full bg-slate-900" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`rounded-3xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export default function SpatialSemanticAgentPrototype() {
  const [siteType, setSiteType] = useState("bridge");
  const [keywords, setKeywords] = useState("海派文化,灰空间激活,社区停留");
  const [constraints, setConstraints] = useState("需要控制造价、保留原结构、提高夜间识别度");
  const [users, setUsers] = useState("社区居民,学生,游客");
  const [budget, setBudget] = useState("中等预算");
  const [size, setSize] = useState("中型场地");
  const [refreshKey, setRefreshKey] = useState(0);

  const input = { siteType, keywords, constraints, users, budget, size };
  const { concept, plans, evaluator, process } = useMemo(
    () => computeAgents(input),
    [siteType, keywords, constraints, users, budget, size, refreshKey]
  );

  const bestPlan = plans.reduce((a, b) => (a.fit > b.fit ? a : b), plans[0]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-7xl p-6 lg:p-10 space-y-8">
        <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white">
              <Sparkles className="h-4 w-4" />
              场地语义转译与空间生成 Agent
            </div>
            <h1 className="text-3xl font-semibold tracking-tight lg:text-5xl">
              从抽象命题到可落地空间方案的完整闭环
            </h1>
            <p className="max-w-3xl text-slate-600">
              输入场地、关键词与约束后，系统会完成语义解析、策略生成、方案评估与反馈迭代，适合毕业设计、概念推演与空间更新研究。
            </p>
          </div>
          <button
            onClick={() => setRefreshKey((k) => k + 1)}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <RefreshCw className="h-4 w-4" />
            重新推演
          </button>
        </header>

        <section className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-4 p-6 space-y-5">
            <div className="flex items-center gap-2 text-lg font-semibold">
              <MapPinned className="h-5 w-5" />
              输入层
            </div>

            <div className="grid gap-3">
              <label className="text-sm font-medium text-slate-700">场地类型</label>
              <div className="grid gap-2">
                {SITE_PRESETS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSiteType(s.id);
                      setKeywords(s.defaults);
                    }}
                    className={`rounded-2xl border px-4 py-3 text-left transition ${
                      siteType === s.id
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 bg-slate-50 hover:bg-white"
                    }`}
                  >
                    <div className="font-medium">{s.label}</div>
                    <div className={`text-sm ${siteType === s.id ? "text-slate-200" : "text-slate-500"}`}>
                      {s.hint}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <InputField label="语义关键词" value={keywords} onChange={setKeywords} placeholder="如：海派文化, 记忆, 过渡, 留白" />
            <InputField label="场地约束" value={constraints} onChange={setConstraints} placeholder="如：保留结构、预算有限、需要夜景" />
            <InputField label="目标人群" value={users} onChange={setUsers} placeholder="如：社区居民, 游客, 青少年" />

            <div className="grid grid-cols-2 gap-3">
              <SelectField label="预算" value={budget} onChange={setBudget} options={["低预算", "中等预算", "高预算"]} />
              <SelectField label="规模" value={size} onChange={setSize} options={["小型场地", "中型场地", "大型场地"]} />
            </div>
          </Card>

          <Card className="lg:col-span-8 p-6 space-y-6">
            <div className="flex items-center gap-2 text-lg font-semibold">
              <Bot className="h-5 w-5" />
              推理层与输出层
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {process.map((step) => (
                <div key={step.title} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-2 inline-flex rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">
                    {step.tag}
                  </div>
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{step.desc}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 font-semibold">
                  <Wand2 className="h-4 w-4" />
                  语义转译结果
                </div>
                <p className="mt-3 text-sm leading-7 text-slate-700">{concept.oneSentence}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {concept.keywords.map((k) => (
                    <span key={k} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {k}
                    </span>
                  ))}
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <ScoreBar label="开放度" value={concept.parameters.openness} />
                  <ScoreBar label="私密性" value={concept.parameters.privacy} />
                  <ScoreBar label="流线组织" value={concept.parameters.circulation} />
                  <ScoreBar label="光环境" value={concept.parameters.lighting} />
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 font-semibold">
                  <Layers3 className="h-4 w-4" />
                  场地核心问题
                </div>
                <div className="mt-4 space-y-3">
                  {concept.painPoints.map((item) => (
                    <div key={item} className="flex items-start gap-2 rounded-2xl bg-slate-50 p-3 text-sm text-slate-700">
                      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 space-y-3">
                  <h4 className="font-medium">空间策略</h4>
                  {concept.strategies.map((s, i) => (
                    <div key={s} className="flex gap-3 rounded-2xl border border-slate-200 p-3 text-sm text-slate-700">
                      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                        {i + 1}
                      </div>
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-3">
              {plans.map((plan) => (
                <div
                  key={plan.name}
                  className={`rounded-3xl border p-5 ${plan.name === bestPlan.name ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white"}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold">{plan.name}</h3>
                      <p className={`mt-1 text-sm leading-6 ${plan.name === bestPlan.name ? "text-slate-300" : "text-slate-600"}`}>
                        {plan.logic}
                      </p>
                    </div>
                    {plan.name === bestPlan.name && <CheckCircle2 className="h-5 w-5 shrink-0" />}
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-sm">
                    <Ruler className="h-4 w-4" />
                    适配度：<span className="font-semibold">{plan.fit}%</span>
                  </div>

                  <div className="mt-4">
                    <div className={`text-xs font-medium ${plan.name === bestPlan.name ? "text-slate-300" : "text-slate-500"}`}>
                      适用场景
                    </div>
                    <div className="mt-1 text-sm">{plan.suggestedUse}</div>
                  </div>

                  <div className="mt-4">
                    <div className={`text-xs font-medium ${plan.name === bestPlan.name ? "text-slate-300" : "text-slate-500"}`}>
                      功能序列
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {plan.program.map((p) => (
                        <span
                          key={p}
                          className={`rounded-full px-3 py-1 text-xs ${plan.name === bestPlan.name ? "bg-white/10 text-white" : "bg-slate-100 text-slate-700"}`}
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className={`text-xs font-medium ${plan.name === bestPlan.name ? "text-slate-300" : "text-slate-500"}`}>
                      材料方向
                    </div>
                    <p className="mt-1 text-sm">{plan.material.join(" / ")}</p>
                  </div>

                  <div className="mt-4 rounded-2xl border border-dashed border-current/20 p-3 text-sm opacity-90">
                    {plan.risk}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-3xl border border-slate-200 p-5 lg:col-span-1">
                <div className="flex items-center gap-2 font-semibold">
                  <TimerReset className="h-4 w-4" />
                  评估结果
                </div>
                <div className="mt-4 flex items-end gap-2">
                  <div className="text-5xl font-semibold tracking-tight">{evaluator.overall}</div>
                  <div className="pb-1 text-sm text-slate-500">/ 100</div>
                </div>
                <div className="mt-4 space-y-3">
                  {evaluator.reasons.map((r) => (
                    <div key={r} className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-700">
                      {r}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 p-5 lg:col-span-2">
                <div className="flex items-center gap-2 font-semibold">
                  <ChevronRight className="h-4 w-4" />
                  优化建议
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {evaluator.improvements.map((item) => (
                    <div key={item} className="rounded-2xl border border-slate-200 p-4 text-sm leading-6 text-slate-700">
                      {item}
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-sm leading-7 text-white">
                  <div className="mb-1 font-semibold">关键判断</div>
                  当前最优方案为 <span className="font-semibold">{bestPlan.name}</span>，其优势在于：
                  {bestPlan.name.includes("B")
                    ? "叙事清晰、节点强、适合表达文化记忆。"
                    : bestPlan.name.includes("A")
                    ? "干预轻、落地快、适合灰空间更新。"
                    : "体验连续、情绪性强、适合疗愈与沉浸。"}
                </div>
              </div>
            </div>
          </Card>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <MiniStat icon={<Users className="h-4 w-4" />} label="目标人群" value={users} />
          <MiniStat icon={<ArrowRight className="h-4 w-4" />} label="推演结果" value={`${plans.length} 套差异化方案`} />
          <MiniStat icon={<Sparkles className="h-4 w-4" />} label="闭环状态" value="语义解析 → 生成 → 评估 → 反馈" />
        </section>
      </div>
    </div>
  );
}

function InputField({ label, value, onChange, placeholder }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:bg-white"
      />
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-900 focus:bg-white"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

function MiniStat({ icon, label, value }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
        {icon}
        {label}
      </div>
      <div className="mt-3 text-base font-semibold leading-7">{value}</div>
    </div>
  );
}
