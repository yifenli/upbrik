import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useUpbrikStore } from '../store/useUpbrikStore';
import type { UserRole } from '../domain/types';

export function LandingPage() {
  const navigate = useNavigate();
  const switchRole = useUpbrikStore((s) => s.switchRole);
  const [previewTab, setPreviewTab] = useState<'review' | 'training'>('review');

  const launchDemo = (role: UserRole, path = '/app/dashboard') => {
    switchRole(role);
    navigate(path);
  };

  const modules = [
    {
      num: '01',
      label: 'Org & Localization',
      title: '多維組織與原生亞洲多語',
      desc: '將公司法人、部門、職位、職等與據點獨立建樹。介面語系與教材語系完全分離，並支援企業自訂內部術語（例如「年度考績」「課長」），全站即時套用。',
      path: '/app/org',
      highlights: ['台 / 日 / 中 / 英原生詞庫', '五維度組織繼承', '租戶術語表熱更新'],
    },
    {
      num: '02',
      label: 'Learning & ILT',
      title: '教育訓練、實體課與自動派訓',
      desc: '設定一次條件規則（例如到職 30 天內的研發新人），系統自動派發法定合規與新人訓，並內建防重複檢查、實體課 QR 現場簽到與外訓補助簽核。',
      path: '/app/learning',
      highlights: ['動態派訓規則引擎', '現場 QR Code 報到', 'L1 問卷與 L2 測驗'],
    },
    {
      num: '03',
      label: 'Performance & Calibration',
      title: '積木式績效評核與校準會議',
      desc: '依週期自由組裝目標評級、職能評量與跨單位 PM 加權區塊。評核季內建 HR 維運工具（展延期限、退回重評、新增共同規劃者）與常態分佈校準表。',
      path: '/app/performance',
      highlights: ['版本化表單建置器', '跨單位矩陣加權', 'HR 展延與退關稽核'],
    },
    {
      num: '04',
      label: 'Skills & IDP',
      title: '職能落差分析與發展計畫閉環',
      desc: '比對職位要求與實際評等，標記出負向落差職能並直接對應內部課程，讓個人發展計畫（IDP）不再只是考核結束後的靜態文書。',
      path: '/app/competencies',
      highlights: ['職能雷達落差檢視', '落差直接派課入 IDP', '團隊技能熱力矩陣'],
    },
    {
      num: '05',
      label: 'Compliance & Channels',
      title: '法定訓時稽核報表與日常推播',
      desc: '按財政年度彙整全員訓時與 30 天證照到期預警，隨時匯出 TTQS 稽核用 CSV；待辦與逾期提醒直接送進團隊每天都在用的 LINE 與 Microsoft Teams。',
      path: '/app/analytics',
      highlights: ['TTQS 訓時合規匯出', 'LINE / Teams 提醒', 'Open API 與 RLS 資料隔離'],
    },
  ];

  const comparisonRows = [
    {
      dim: '導入週期與人力',
      legacy: '3–6 個月，需外聘顧問調整超過 140 個零散參數頁',
      upbrik: '2 週完成基礎上線，內建亞洲企業常用評核與合規範本',
    },
    {
      dim: '中文與亞洲在地化',
      legacy: '港陸台用語混雜，專有名詞常見誤譯（如將 LTI 譯為獎勵計劃）',
      upbrik: '原生台灣／日本／跨區詞庫，企業可自行修改系統慣用稱謂',
    },
    {
      dim: '亞洲組織管理實務',
      legacy: '跨單位矩陣評核、外訓補助與法定訓時需額外客製或繞路操作',
      upbrik: '原生支援 PM 雙線加權、校準常態分佈、PIP 與晉升審議流程',
    },
    {
      dim: '評核季 HR 維運成本',
      legacy: '展延截止日或退回重評深藏多層設定，高壓期容易誤操作',
      upbrik: '單一維運控制台處理展延、退關與共評指派，全程留存稽核紀錄',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#18181B]">
      {/* Architectural Navbar */}
      <header className="sticky top-0 z-40 bg-[#F7F6F2]/92 backdrop-blur-md border-b border-[#E4E0D8]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <BrandLogo />
          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#57534E]">
            <a href="#modules" className="hover:text-[#18181B] transition-colors">產品架構</a>
            <a href="#compare" className="hover:text-[#18181B] transition-colors">為何替換舊系統</a>
            <a href="#pricing" className="hover:text-[#18181B] transition-colors">訂閱方案</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => launchDemo('employee', '/app/learning')}
              className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-[#57534E] hover:text-[#18181B] transition-colors"
            >
              員工視角
            </button>
            <button
              type="button"
              onClick={() => launchDemo('hr_admin', '/app/dashboard')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#18181B] hover:bg-[#C84B28] rounded-lg transition-colors"
            >
              <span>開啟互動工作台</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Hero Section */}
      <section className="pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#78716C] mb-5">
              <span className="w-2 h-2 rounded-full bg-[#C84B28]" />
              <span>專為台灣、日本與東南亞跨國企業打造 · 教育訓練與績效評估平台</span>
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-[#18181B] leading-[1.18] text-balance">
              把訓練與考核，
              <br />
              拼成<span className="text-[#C84B28]">看得見的成長</span>。
            </h1>
            <p className="mt-6 text-[15px] sm:text-base text-[#57534E] leading-[1.8] max-w-2xl">
              多數亞洲企業在導入歐美大型 HCM 時，都困在漫長的顧問建置期與水土不服的評核流程。
              <strong>績木 Upbrik</strong> 將多維組織、動態派訓、積木式績效評核、校準會議與法定訓時收斂在同一個俐落工作台——兩週就能實際上線運作。
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => launchDemo('hr_admin', '/app/dashboard')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C84B28] hover:bg-[#AE3D1E] text-white font-semibold text-sm transition-colors"
              >
                <span>進入 HR 管理工作台</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => launchDemo('manager', '/app/performance')}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg bg-white hover:bg-[#EFECE6]/70 text-[#18181B] font-semibold text-sm border border-[#DCD7CE] transition-colors"
              >
                <span>體驗主管評核與校準</span>
              </button>
              <button
                type="button"
                onClick={() => launchDemo('employee', '/app/learning')}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg bg-white hover:bg-[#EFECE6]/70 text-[#18181B] font-semibold text-sm border border-[#DCD7CE] transition-colors"
              >
                <span>檢視學員訓時護照</span>
              </button>
            </div>
          </div>

          {/* Interactive Authentic Product Browser Window */}
          <div className="mt-14 bg-white rounded-xl border border-[#DFDBD2] shadow-[0_20px_50px_-24px_rgba(24,24,27,0.18)] overflow-hidden">
            {/* Browser Chrome Bar */}
            <div className="px-4 py-2.5 bg-[#EFECE6] border-b border-[#E2DFD7] flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
                <span className="ml-3 text-[11px] font-mono text-[#78716C] hidden sm:inline">
                  app.upbrik.io / woodsen-tech / 2026-h2
                </span>
              </div>
              <div className="inline-flex bg-[#E4E0D8]/70 p-0.5 rounded-md text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setPreviewTab('review')}
                  className={`px-2.5 py-1 rounded transition ${
                    previewTab === 'review' ? 'bg-white text-[#18181B] shadow-2xs' : 'text-[#57534E]'
                  }`}
                >
                  績效評核與校準實況
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('training')}
                  className={`px-2.5 py-1 rounded transition ${
                    previewTab === 'training' ? 'bg-white text-[#18181B] shadow-2xs' : 'text-[#57534E]'
                  }`}
                >
                  動態派訓與法定合規
                </button>
              </div>
            </div>

            {/* Interactive Preview Body */}
            <div className="grid lg:grid-cols-12">
              {/* Mini Warm Stone Rail */}
              <div className="hidden lg:block lg:col-span-3 bg-[#F4F2EC] border-r border-[#EAE6DF] p-4 space-y-4">
                <div className="pb-3 border-b border-[#E4E0D8]">
                  <p className="text-[10px] uppercase tracking-wider text-[#78716C] font-semibold">示範集團</p>
                  <p className="text-xs font-bold text-[#18181B] mt-0.5">木森科技 Woodsen Tech</p>
                  <p className="text-[11px] text-[#78716C]">台北 · 台中 · 東京 · 胡志明</p>
                </div>
                <div className="space-y-1 text-xs">
                  {['營運總覽', '教育訓練', '績效評估', '職能與發展', '組織與多語設定', '報表與整合'].map(
                    (item, idx) => {
                      const active =
                        (previewTab === 'review' && idx === 2) ||
                        (previewTab === 'training' && idx === 1);
                      return (
                        <div
                          key={item}
                          className={`px-2.5 py-1.5 rounded-md flex items-center justify-between ${
                            active
                              ? 'bg-white font-semibold text-[#18181B] border-l-2 border-[#C84B28] shadow-2xs'
                              : 'text-[#57534E]'
                          }`}
                        >
                          <span>{item}</span>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Main Preview Canvas */}
              <div className="lg:col-span-9 p-5 sm:p-6 bg-white">
                {previewTab === 'review' ? (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EFECE6]">
                      <div>
                        <p className="text-[11px] font-semibold text-[#78716C]">
                          2026 H2 年度考核 · 跨單位 PM 矩陣評核
                        </p>
                        <h2 className="text-sm font-bold text-[#18181B] mt-0.5">
                          評核關卡進度與 HR 維運控制台
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => launchDemo('hr_admin', '/app/performance')}
                        className="text-xs font-semibold text-[#C84B28] hover:underline inline-flex items-center gap-1"
                      >
                        <span>親自操作此畫面</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-[#EAE6DF] text-[#78716C]">
                            <th className="py-2 font-semibold">員工</th>
                            <th className="py-2 font-semibold">評核組合</th>
                            <th className="py-2 font-semibold">關卡</th>
                            <th className="py-2 font-semibold text-right">加權得分</th>
                            <th className="py-2 font-semibold text-right">校準等第</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F2EFE9]">
                          {[
                            { name: '陳柏翰', role: '前端工程部 · 含 PM 矩陣', step: '直屬主管初評', score: '4.45', grade: 'A' },
                            { name: '佐藤健太', role: '東京商務 · 含跨區協作', step: '校準會議審議', score: '4.72', grade: 'S' },
                            { name: 'Nguyễn Minh Anh', role: '胡志明雲端架構部', step: '跨單位 PM 評核', score: '3.89', grade: 'B' },
                            { name: '林怡君', role: '產品研發處工程經理', step: '已完成簽署', score: '4.49', grade: 'A' },
                          ].map((row) => (
                            <tr key={row.name}>
                              <td className="py-2.5 font-semibold text-[#18181B]">{row.name}</td>
                              <td className="py-2.5 text-[#57534E]">{row.role}</td>
                              <td className="py-2.5">
                                <span className="inline-flex items-center gap-1.5 text-[#18181B]">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#C84B28]" />
                                  {row.step}
                                </span>
                              </td>
                              <td className="py-2.5 text-right font-bold tabular-nums">{row.score}</td>
                              <td className="py-2.5 text-right font-bold text-[#16695C]">{row.grade} 等</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EFECE6]">
                      <div>
                        <p className="text-[11px] font-semibold text-[#78716C]">
                          FY 2026 法定合規 · 動態規則自動派訓
                        </p>
                        <h2 className="text-sm font-bold text-[#18181B] mt-0.5">
                          組織條件觸發派訓與 Kirkpatrick L1/L2 成效追蹤
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => launchDemo('hr_admin', '/app/learning')}
                        className="text-xs font-semibold text-[#C84B28] hover:underline inline-flex items-center gap-1"
                      >
                        <span>親自操作此畫面</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="mt-4 grid sm:grid-cols-3 gap-4">
                      {[
                        { label: '研發新人 30 天資安認證', meta: '自動遞迴研發處子部門 · 冪等防重複', stat: '動態監聽中' },
                        { label: '台灣據點年度法定職安衛', meta: '台北＋台中據點 · TTQS 佐證適用', stat: '已派發 5 人' },
                        { label: '高併發架構實體工作坊', meta: 'ILT-2026-089 · 現場 QR 簽到', stat: 'L1 4.9 ★' },
                      ].map((item) => (
                        <div key={item.label} className="p-3.5 rounded-lg bg-[#FAF9F6] border border-[#EAE6DF]">
                          <p className="text-xs font-bold text-[#18181B]">{item.label}</p>
                          <p className="text-[11px] text-[#78716C] mt-1 leading-relaxed">{item.meta}</p>
                          <p className="text-[11px] font-semibold text-[#16695C] mt-3">{item.stat}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Numbered Modules Index (No 3-col AI Icon-Box Soup) */}
      <section id="modules" className="py-20 bg-white border-y border-[#E4E0D8]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-12 gap-8 pb-10 border-b border-[#E6E3DC]">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#C84B28]">
                Product Architecture
              </p>
              <h2 className="font-editorial text-3xl font-bold text-[#18181B] mt-2 text-balance leading-snug">
                去掉冗餘套件，只留下 HR 與主管每週真正在用的五個核心模組
              </h2>
            </div>
            <div className="lg:col-span-7 flex items-end">
              <p className="text-sm text-[#57534E] leading-[1.8]">
                傳統大型 HCM 動輒拆出十多個命名混亂的後台分頁。我們實際拆解企業導入現場後，將所有教育訓練與績效評估流程重新收斂為 5 塊彼此連動的積木模組。點選任一列皆可直接進入該模組實機操作。
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#EAE6DF]">
            {modules.map((m) => (
              <div
                key={m.num}
                className="py-7 grid lg:grid-cols-12 gap-6 items-start group"
              >
                <div className="lg:col-span-2 flex items-baseline gap-3">
                  <span className="font-mono text-sm font-bold text-[#C84B28]">{m.num}</span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                    {m.label}
                  </span>
                </div>
                <div className="lg:col-span-6">
                  <h3 className="text-lg font-bold text-[#18181B]">{m.title}</h3>
                  <p className="mt-2 text-sm text-[#57534E] leading-[1.75]">{m.desc}</p>
                </div>
                <div className="lg:col-span-4 flex flex-col lg:items-end justify-between gap-4">
                  <div className="flex flex-wrap lg:justify-end gap-1.5">
                    {m.highlights.map((h) => (
                      <span
                        key={h}
                        className="px-2.5 py-1 rounded-md bg-[#F7F6F2] border border-[#E6E3DC] text-[11px] font-medium text-[#57534E]"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => launchDemo('hr_admin', m.path)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#18181B] group-hover:text-[#C84B28] transition-colors"
                  >
                    <span>進入模組實機體驗</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Credible Enterprise Comparison Table */}
      <section id="compare" className="py-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#16695C]">
              Built for Asia
            </p>
            <h2 className="font-editorial text-3xl font-bold text-[#18181B] mt-2 text-balance">
              對比傳統歐美大型系統，差別落在每天的導入與維運細節
            </h2>
          </div>

          <div className="bg-white rounded-xl border border-[#E4E0D8] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF9F6] border-b border-[#E4E0D8] text-xs text-[#78716C]">
                    <th className="py-3.5 px-6 font-semibold w-44">關鍵維度</th>
                    <th className="py-3.5 px-6 font-semibold">歐美老牌 HCM（如 Cornerstone）</th>
                    <th className="py-3.5 px-6 font-semibold text-[#C84B28]">績木 Upbrik</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6] text-sm">
                  {comparisonRows.map((row) => (
                    <tr key={row.dim}>
                      <td className="py-4 px-6 font-semibold text-[#18181B]">{row.dim}</td>
                      <td className="py-4 px-6 text-[#78716C]">{row.legacy}</td>
                      <td className="py-4 px-6 font-medium text-[#18181B]">{row.upbrik}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Pricing */}
      <section id="pricing" className="py-20 bg-white border-t border-[#E4E0D8]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#C84B28]">
              Pricing
            </p>
            <h2 className="font-editorial text-3xl font-bold text-[#18181B] mt-2">
              按在職人數計費，沒有綁約顧問黑箱
            </h2>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {[
              {
                name: '成長版 Growth',
                price: 'NT$ 150',
                unit: '/ 人 / 月',
                desc: '50–300 人成長型企業，快速建立標準化訓練與年度考核制度。',
                featured: false,
                features: [
                  '課程目錄與動態條件自動派訓',
                  'OKR / KPI 目標權重 100% 檢核',
                  '繁體中文與英文雙語介面',
                  'LINE 與電子郵件到期提醒',
                ],
              },
              {
                name: '企業標準版 Business',
                price: 'NT$ 260',
                unit: '/ 人 / 月',
                desc: '300–2,000 人中大型企業，涵蓋矩陣評核、校準與法定合規稽核。',
                featured: true,
                features: [
                  '積木式績效表單建置器（含版本控管）',
                  '跨單位 PM 加權評核與 HR 展延退關工具',
                  '校準常態分佈檢視與職能落差 IDP',
                  '實體課 QR 簽到、外訓補助簽核與 TTQS 匯出',
                ],
              },
              {
                name: '跨國集團版 Enterprise',
                price: '專案報價',
                unit: '1,500 人以上集團',
                desc: '台、日、東南亞多法人據點與高度資安合規產業專用。',
                featured: false,
                features: [
                  '多法人資料隔離（PostgreSQL RLS）',
                  '繁中 / 日 / 簡中 / 英與租戶自訂術語',
                  'SSO 單一登入、Open API 與 HRIS 雙向同步',
                  '專屬客戶成功顧問與獨立資料庫部署',
                ],
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-xl p-7 border flex flex-col justify-between ${
                  plan.featured
                    ? 'bg-[#18181B] text-stone-100 border-[#18181B]'
                    : 'bg-[#FAF9F6] text-[#18181B] border-[#E4E0D8]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold">{plan.name}</h3>
                    {plan.featured && (
                      <span className="text-[11px] font-semibold text-[#E07A5F]">推薦方案</span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold tabular-nums tracking-tight">{plan.price}</span>
                    <span className={`text-xs ${plan.featured ? 'text-stone-400' : 'text-[#78716C]'}`}>
                      {plan.unit}
                    </span>
                  </div>
                  <p className={`mt-2.5 text-xs leading-relaxed ${plan.featured ? 'text-stone-300' : 'text-[#57534E]'}`}>
                    {plan.desc}
                  </p>
                  <ul className="mt-6 space-y-2.5 text-[13px]">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className={`w-4 h-4 shrink-0 mt-0.5 ${plan.featured ? 'text-[#E07A5F]' : 'text-[#16695C]'}`} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => launchDemo('hr_admin', '/app/dashboard')}
                  className={`mt-8 w-full py-2.5 rounded-lg font-semibold text-xs transition-colors ${
                    plan.featured
                      ? 'bg-[#C84B28] hover:bg-[#AE3D1E] text-white'
                      : 'bg-white hover:bg-[#EFECE6] text-[#18181B] border border-[#DCD7CE]'
                  }`}
                >
                  開啟免費互動沙盒
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="bg-[#EFECE6] border-t border-[#E2DFD7] py-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo />
          <p className="text-xs text-[#78716C]">
            績木 Upbrik · 亞洲企業教育訓練與績效評估平台 · Taipei · Tokyo · Ho Chi Minh
          </p>
        </div>
      </footer>
    </div>
  );
}
