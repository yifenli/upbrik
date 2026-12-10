# 績木 Upbrik — 亞洲在地化教育訓練 × 績效評估 SaaS

**Build Growth, Brick by Brick.**  
專為亞洲中大型與跨國企業打造的模組化教育訓練（LMS/ILT）與績效評估（Performance/Calibration/IDP）雲端 SaaS 平台。

## 核心五大模組
1. **多維組織與原生亞洲多語（Org & Localization）**：五維度獨立組織樹（公司法人／部門／職位／職等／據點）、RBAC、繁中/英/簡中/日文多語系、UI 與課程語系分離、**租戶自訂術語即時熱更新（Tenant Glossary）**。
2. **教育訓練（LMS + ILT）**：學員首頁與法定訓時護照、多語課程目錄、**動態規則派訓引擎（含子部門遞迴與冪等防重複）**、實體課 ILT 與 QR Code 現場簽到、外訓補助預算簽核、Kirkpatrick L1/L2 互動測驗。
3. **績效評估（Performance & Calibration）**：OKR/KPI 目標管理與 100% 權重檢核、**績木式模組化表單建置器（版本控管）**、跨單位 PM 矩陣加權評核、AI 評語建議助理、**HR 救火工具箱（展延期限 / 退回上一關重評 / 新增共同規劃者）**、校準常態分佈（Bell Curve）。
4. **職能與發展（Competencies & IDP）**：職能雷達落差分析、一鍵轉入 IDP 並自動派課、團隊技能熱力矩陣（People Matrix）。
5. **報表分析與整合（Analytics & Integrations）**：TTQS 法定訓時合規總表與 CSV 匯出、LINE / Microsoft Teams / Email 催辦模擬、Open API v1 與多租戶 PostgreSQL / Supabase RLS Schema（`supabase/migrations/001_upbrik_schema.sql`）。

## 本機開發與測試
```bash
pnpm install
pnpm test      # 執行 TDD 核心領域引擎測試
pnpm dev       # 啟動開發伺服器
pnpm build     # 產出正式版 dist/
```
