import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  Blocks,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Globe2,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useUpbrikStore } from '../store/useUpbrikStore';
import type { UserRole } from '../domain/types';

export function LandingPage() {
  const navigate = useNavigate();
  const switchRole = useUpbrikStore((s) => s.switchRole);

  const launchDemo = (role: UserRole, path = '/app/dashboard') => {
    switchRole(role);
    navigate(path);
  };

  const modules = [
    {
      icon: Building2,
      tag: '模組 01',
      title: '多維組織與原生亞洲多語',
      desc: '獨立管理公司法人、部門、職位、職等與據點。支援繁中/英/簡中/日文與租戶自訂術語熱更新，終結外商機翻災情。',
      path: '/app/org',
    },
    {
      icon: BookOpen,
      tag: '模組 02',
      title: '教育訓練 LMS + ILT 實體課',
      desc: '動態規則自動派訓（新人/合規複訓）、實體課 QR Code 現場簽到、外訓預算補助簽核，以及 L1/L2 互動測驗。',
      path: '/app/learning',
    },
    {
      icon: Blocks,
      tag: '模組 03',
      title: '績木式績效評估與校準會議',
      desc: '積木自由拼組評核表單（目標/職能/跨單位 PM 加權）、HR 救火工具箱（展延/退回重評/共同規劃者）與校準常態分佈。',
      path: '/app/performance',
    },
    {
      icon: Sparkles,
      tag: '模組 04',
      title: '職能落差分析與 IDP 學習閉環',
      desc: '職位職能模型即時視覺化雷達落差，一鍵將不足職能轉化為推薦課程與個人發展計畫，讓學習與考核真正連動。',
      path: '/app/competencies',
    },
    {
      icon: BarChart3,
      tag: '模組 05',
      title: 'TTQS 法定合規報表與 LINE 推播',
      desc: '內建財政年度法定訓時追蹤、證照效期預警、Kirkpatrick L1/L2 成效報表、一鍵 CSV 匯出與 LINE / Teams 催辦整合。',
      path: '/app/analytics',
    },
  ];

  const comparisonRows = [
    {
      dim: '導入上線週期',
      legacy: '3–6 個月（需昂貴外部顧問與 140+ 零散設定頁）',
      upbrik: '最快 14 天開箱上線（情境精靈＋亞洲企業模板庫）',
    },
    {
      dim: '亞洲在地化與術語',
      legacy: '港陸台用語混雜、LTI 等專有名詞機翻錯譯',
      upbrik: '原生台/日/中/英詞庫＋租戶自訂術語表即時熱更新',
    },
    {
      dim: '亞洲高頻 HR 實務',
      legacy: '跨單位矩陣評核、外訓補助、TTQS 佐證需繞路客製',
      upbrik: '原生支援 PM 矩陣加權、校準常態分佈、PIP/晉升、QR 簽到',
    },
    {
      dim: 'HR 評核季維運救火',
      legacy: '深藏多層選單，操作繁瑣易誤觸',
      upbrik: '單頁救火台：一鍵展延期限、安全退回重評、新增共同規劃者',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/90 backdrop-blur-md border-b border-[#E7E5E0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <BrandLogo />
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#modules" className="hover:text-[#D95D39] transition">五大核心模組</a>
            <a href="#compare" className="hover:text-[#D95D39] transition">為何選擇績木</a>
            <a href="#pricing" className="hover:text-[#D95D39] transition">方案定價</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => launchDemo('employee', '/app/learning')}
              className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 rounded-xl border border-[#DCD9D0] bg-white hover:bg-slate-50 transition"
            >
              員工端體驗
            </button>
            <button
              type="button"
              onClick={() => launchDemo('hr_admin', '/app/dashboard')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#D95D39] hover:bg-[#BD4827] rounded-xl shadow-sm transition"
            >
              <span>立即進入產品體驗</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF4F0] border border-[#FBC8B6] text-[#BD4827] text-xs font-bold mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                <span>專為亞洲中大型與跨國企業設計 · 教育訓練 × 績效評估一體化 SaaS</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-slate-900 leading-[1.15]">
                像拼積木一樣，
                <span className="text-[#D95D39]">打造高績效亞洲人才引擎</span>
              </h1>
              <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                告別歐美老牌 HCM 動輒半年的導入成本與錯亂翻譯。<strong>績木 Upbrik</strong> 原生內建跨國多維組織、動態派訓規則、積木式績效評核表單、跨單位 PM 矩陣評核與校準會議，讓 HR 與主管 2 週開箱上線。
              </p>

              {/* Direct Interactive Role Launchers */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => launchDemo('hr_admin', '/app/dashboard')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#D95D39] hover:bg-[#BD4827] text-white font-bold text-sm shadow-lg shadow-orange-900/15 transition"
                >
                  <span>以 HR 管理員體驗完整後台</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => launchDemo('manager', '/app/performance')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm border border-[#DCD9D0] transition"
                >
                  <Users className="w-4 h-4 text-[#0F766E]" />
                  <span>以主管身分體驗評核與校準</span>
                </button>
                <button
                  type="button"
                  onClick={() => launchDemo('employee', '/app/learning')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm border border-[#DCD9D0] transition"
                >
                  <BookOpen className="w-4 h-4 text-amber-600" />
                  <span>以員工身分體驗學員首頁</span>
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 font-medium">
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#0F766E]" /> 無須信用卡，即時互動沙盒</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#0F766E]" /> 支援繁中 / 日 / 簡中 / 英文</span>
                <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#0F766E]" /> 內建 PostgreSQL RLS 多租戶架構</span>
              </div>
            </div>

            {/* Interactive Product Architecture Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#1E293B] text-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-700/80">
                <div className="flex items-center justify-between pb-4 border-b border-slate-700/80">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-amber-400 font-semibold">Live Architecture Preview</p>
                    <h2 className="text-lg font-bold mt-0.5">木森科技集團（台 · 日 · 越）</h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    v1.0 Commercial
                  </span>
                </div>
                <div className="mt-5 space-y-3">
                  {[
                    {
                      color: 'bg-[#D95D39]',
                      title: '績木式評核表單引擎',
                      meta: 'OKR 50% + 職能 25% + 跨單位 PM 25% · 即時校準',
                    },
                    {
                      color: 'bg-amber-500',
                      title: '動態規則自動派訓引擎',
                      meta: '研發新人 <= 30 天自動派發 ISO 27001 認證＋防重複',
                    },
                    {
                      color: 'bg-[#0F766E]',
                      title: '職能落差 → IDP 推薦閉環',
                      meta: 'Skill Gap 雷達自動對應課程與 QR Code 實體課簽到',
                    },
                    {
                      color: 'bg-sky-500',
                      title: '亞洲在地化＋租戶自訂術語',
                      meta: 'UI 與教材語系分離 · 支援 LINE / Teams 催辦整合',
                    },
                  ].map((brick) => (
                    <div
                      key={brick.title}
                      className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/60"
                    >
                      <span className={`w-2.5 h-10 rounded-full shrink-0 ${brick.color}`} />
                      <div>
                        <p className="text-sm font-bold text-white">{brick.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{brick.meta}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => launchDemo('hr_admin', '/app/dashboard')}
                  className="mt-6 w-full py-3 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-bold text-sm inline-flex items-center justify-center gap-2 transition"
                >
                  <span>開啟完整互動工作台</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Core Modules */}
      <section id="modules" className="py-20 bg-white border-y border-[#E7E5E0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D95D39]">
              去蕪存菁五大模組架構
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2 text-balance">
              將龐雜的企業 HCM 收斂為真正好用的 5 塊核心積木
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              每一塊模組皆已完整實作互動流程，點選任意卡片即可直接跳轉至對應模組體驗。
            </p>
          </div>

          <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.title}
                  type="button"
                  onClick={() => launchDemo('hr_admin', m.path)}
                  className="text-left group bg-[#FAF9F6] hover:bg-white rounded-2xl p-6 border border-[#E7E5E0] hover:border-[#D95D39]/50 hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="p-2.5 rounded-xl bg-[#FFF4F0] text-[#D95D39] group-hover:bg-[#D95D39] group-hover:text-white transition">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-slate-400">{m.tag}</span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-[#D95D39] transition">
                      {m.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{m.desc}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#D95D39]">
                    <span>立即體驗此模組</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                  </div>
                </button>
              );
            })}

            {/* Architecture Highlight Card */}
            <div className="rounded-2xl p-6 bg-[#1E293B] text-white flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span>開箱即用 · 雲端多租戶就緒</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-balance">零鎖定 PostgreSQL / Supabase 商業架構</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  內建完整多租戶 SQL Schema 與 Row-Level Security 隔離政策，可先以免費靜態沙盒對外推廣驗證，客戶簽約後無縫接入雲端資料庫。
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2 text-[11px]">
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200">RLS 多租戶</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200">OAuth / Webhook</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200">TDD 驗證核心</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison vs Legacy HCM */}
      <section id="compare" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              Why Upbrik Wins in Asia
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              為什麼亞洲企業從傳統歐美系統轉向「績木 Upbrik」？
            </h2>
          </div>

          <div className="mt-10 bg-white rounded-3xl border border-[#E7E5E0] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF9F6] border-b border-[#E7E5E0] text-xs uppercase tracking-wider text-slate-500">
                    <th className="py-4 px-6 font-bold">評估維度</th>
                    <th className="py-4 px-6 font-bold">傳統歐美大型 HCM（如 CSOD）</th>
                    <th className="py-4 px-6 font-bold text-[#D95D39]">績木 Upbrik（亞洲原生 SaaS）</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6] text-sm">
                  {comparisonRows.map((row) => (
                    <tr key={row.dim} className="hover:bg-[#FAF9F6]/60">
                      <td className="py-4 px-6 font-bold text-slate-900">{row.dim}</td>
                      <td className="py-4 px-6 text-slate-500">{row.legacy}</td>
                      <td className="py-4 px-6 font-semibold text-slate-900">
                        <span className="inline-flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                          <span>{row.upbrik}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Commercial SaaS Pricing */}
      <section id="pricing" className="py-20 bg-white border-t border-[#E7E5E0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D95D39]">
              Transparent SaaS Pricing
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              透明彈性的訂閱方案，無高昂一次性顧問費
            </h2>
          </div>

          <div className="mt-12 grid lg:grid-cols-3 gap-6">
            {[
              {
                name: '成長啟航版 Growth',
                price: 'NT$ 150',
                unit: '/ 人 / 月',
                desc: '適合 50–300 人快速成長團隊，快速建立訓練與績效制度',
                featured: false,
                features: [
                  '教育訓練目錄＋動態規則派訓',
                  'OKR / KPI 目標權重檢核與年度考核',
                  '繁中 / 英文雙語介面',
                  'LINE / Email 到期催辦提醒',
                ],
              },
              {
                name: '企業標準版 Business',
                price: 'NT$ 260',
                unit: '/ 人 / 月',
                desc: '適合 300–2,000 人中大型企業，完整涵蓋矩陣評核與合規稽核',
                featured: true,
                features: [
                  '含成長版全部功能＋積木表單建置器',
                  '跨單位 PM 矩陣評核＋HR 救火工具箱',
                  '校準常態分佈＋職能落差與 IDP 閉環',
                  '實體課 QR 簽到＋外訓補助簽核＋TTQS 報表',
                ],
              },
              {
                name: '跨國集團版 Enterprise',
                price: '客製報價',
                unit: '1,500 人以上',
                desc: '適合跨台/日/東南亞多法人集團與高度合規產業',
                featured: false,
                features: [
                  '多法人權限隔離＋日/越/泰/印尼多語系',
                  'UI 與課程雙語系分離＋租戶術語全自訂',
                  'SSO / Open API / HRIS 雙向同步整合',
                  '專屬客戶成功顧問與獨立資料庫隔離',
                ],
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-3xl p-7 border flex flex-col justify-between ${
                  plan.featured
                    ? 'bg-[#1E293B] text-white border-[#1E293B] shadow-xl'
                    : 'bg-[#FAF9F6] text-slate-900 border-[#E7E5E0]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold">{plan.name}</h3>
                    {plan.featured && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#D95D39] text-white">
                        最多企業選擇
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold tabular-nums">{plan.price}</span>
                    <span className={`text-xs ${plan.featured ? 'text-slate-400' : 'text-slate-500'}`}>
                      {plan.unit}
                    </span>
                  </div>
                  <p className={`mt-2 text-xs leading-relaxed ${plan.featured ? 'text-slate-300' : 'text-slate-600'}`}>
                    {plan.desc}
                  </p>
                  <ul className="mt-6 space-y-3 text-sm">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className={`w-4 h-4 shrink-0 mt-0.5 ${plan.featured ? 'text-amber-400' : 'text-[#0F766E]'}`} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => launchDemo('hr_admin', '/app/dashboard')}
                  className={`mt-8 w-full py-3 rounded-xl font-bold text-sm transition ${
                    plan.featured
                      ? 'bg-[#D95D39] hover:bg-[#BD4827] text-white'
                      : 'bg-white hover:bg-slate-100 text-slate-900 border border-[#DCD9D0]'
                  }`}
                >
                  免費啟動互動沙盒體驗
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1E293B] text-slate-400 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo dark />
          <div className="flex items-center gap-6 text-xs">
            <span className="inline-flex items-center gap-1.5"><Globe2 className="w-3.5 h-3.5" /> Asia-First HCM SaaS</span>
            <span className="inline-flex items-center gap-1.5"><Layers className="w-3.5 h-3.5" /> LMS · ILT · Performance · IDP</span>
            <span className="inline-flex items-center gap-1.5"><Award className="w-3.5 h-3.5" /> TTQS Ready</span>
            <span className="inline-flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> Upbrik © 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
