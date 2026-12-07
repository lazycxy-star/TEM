import React, { useState, useEffect, useCallback } from 'react';
import {
  Download,
  ChevronLeft,
  ChevronRight,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Layers,
  ArrowRight,
  ArrowDown,
  Maximize2,
  Minimize2,
} from 'lucide-react';

const PPTX_URL = '/downloads/kf-cooling-coil-report.pptx';
const PPTX_FILENAME = 'KF外置降溫水排_改善方案評估與驗證提案_高階主管版.pptx';
const SKILLS_TXT_URL = '/downloads/agent-skills-inventory.txt';
const SKILLS_TXT_FILENAME = '幕僚長技能清單與分級總覽.txt';

interface SlideMeta {
  id: number;
  label: string;
  section: string;
  title: string;
  notes: string;
}

const SLIDES: SlideMeta[] = [
  {
    id: 1,
    label: '封面',
    section: 'COVER',
    title: 'KF 外置降溫水排｜會議後改善方案評估與廠內驗證提案',
    notes: '開場向總經理與 RD 經理報告：本簡報彙整會議後針對 KF 外置降溫水排的三軌技術評估結論，以「廠內實測先行、分期風險控管」為原則，提報三軌驗證時程（清潔 SOP 54 天、前置攔截 67 天，以及熱風產生器待清潔手法驗證後接續 67 天）與本次需核准之決策事項。',
  },
  {
    id: 2,
    label: '執行摘要',
    section: 'EXECUTIVE SUMMARY｜高階主管決策總覽',
    title: '執行摘要：清潔與前置攔截優先並行，熱風驗證排入清潔後接續',
    notes: '30 秒決策總覽：不急著上客戶端試錯，改採三軌分期驗證——優先並行啟動清潔 SOP（54 工作天）與前置攔截（67 工作天），待清潔手法驗證完成後再接續執行「現有水排加裝熱風產生器」驗證（預計 67 工作天）；預算於建 BOM 後正式提報核定。',
  },
  {
    id: 3,
    label: '三軌決策',
    section: '01｜會議後改善方案評估',
    title: '三軌改善評估矩陣：聚焦廠內實測，依風險高低分期排程',
    notes: '軌道 A 聚焦治本（Phase 1 實測水幕與板式濾網，外氣降溫放 Phase 2）；軌道 B「現有水排加裝熱風產生器」改排入清潔手法驗證後接續執行（預計總工期 67 工作天）；軌道 C 優先制定量化且不傷鰭片的標準清潔 SOP。',
  },
  {
    id: 4,
    label: '前置架構',
    section: '02｜前置攔截 Solvent 廠內驗證提案',
    title: '驗證方案架構與實機就緒：10 號二手機已回一廠待命',
    notes: '已利用二廠 10 號二手機（12/04 確認功能正常並運回一廠），免除新購測試主機成本；Phase 1 聚焦水幕與板式濾網對照實測，外氣降溫保留至 Phase 2。',
  },
  {
    id: 5,
    label: '67天甘特',
    section: '02｜前置攔截 Solvent 廠內驗證提案',
    title: '廠內驗證時程甘特圖：總計 67 工作天（設計＋發包佔 60%）',
    notes: '67 工作天裡有 40 工作天集中在「設計建 BOM」與「改裝品發包」。若能於 D27 建 BOM 完成當日加速預算核決，能直接守住 D67 完成攔截實測的目標。',
  },
  {
    id: 6,
    label: '清潔對策',
    section: '03｜清潔手法改善提案',
    title: '四大清潔痛點與改善對策：從「乾刮長烤」升級為「低傷濕洗＋壓差驗收」',
    notes: '四項清潔優化彼此環環相扣：先以項目 1、2 徹底清除深層黏性樹脂，項目 3 才能安全把烘烤由 80°C 降至 60°C 縮短工時避免熱疲勞；最後用項目 4 的微壓差計 ΔP 確保清洗到位。',
  },
  {
    id: 7,
    label: '量化對比',
    section: '03｜清潔手法改善提案',
    title: '預期效益量化對比：烘烤降溫 25%、工時大減 70%–80%，並建立 ΔP 客觀驗收',
    notes: '直接回應客戶對熱疲勞縮短壽命的擔憂（烘烤溫度 -25%、總週期由 10 小時大減至 2–3 小時），同時用微壓差 ΔP 解決單點風速易被偏流誤導的檢驗盲區。',
  },
  {
    id: 8,
    label: '三軌整合',
    section: '04｜三軌整合時程與里程碑',
    title: '三軌專案整合甘特總覽：清潔 SOP（D54）先落地，前置（D67）與熱風（D121）接力驗證',
    notes: '若今日核准啟動，D7 與 D27 為前置兩案預算核定點；D54 率先頒布新版清潔 SOP 止血，並隨即接續啟動「現有水排加裝熱風產生器」驗證（+67 工作天，至 D121 完工；若於 D39 實機清潔驗證完成即提前啟動，可提早至 D106 完成），D67 同步完成治本的前置攔截實測報告。',
  },
  {
    id: 9,
    label: '封底',
    section: 'CLOSING',
    title: 'Thanks for your attention.',
    notes: '感謝總經理與 RD 經理聆聽，開放提問與確認本次核准事項。',
  },
];

function ContentFrame({
  slide,
  children,
}: {
  slide: SlideMeta;
  children: React.ReactNode;
}) {
  return (
    <div
      className="relative w-full aspect-[16/9] bg-white overflow-hidden select-none"
      style={{
        backgroundImage: "url('/assets/report/master_content.png')",
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Header matching exact PPTX coordinates */}
      <div className="absolute left-[9.6%] top-[2.1%] right-[4.5%]">
        <div className="text-[11px] font-bold tracking-wide text-[#3B6EA5] leading-tight">
          {slide.section}
        </div>
        <h2 className="text-[20px] md:text-[22px] font-bold text-[#2D456A] leading-snug mt-0.5 truncate">
          {slide.title}
        </h2>
      </div>

      {/* Safe Body Canvas (y: 16.5% .. 87.5%) */}
      <div className="absolute left-[4.1%] right-[4.1%] top-[16.5%] bottom-[12.5%] flex flex-col">
        {children}
      </div>

      {/* Page Number */}
      <div className="absolute right-[2.3%] bottom-[4.3%] text-[11px] font-medium text-[#5B6B82]">
        {slide.id}
      </div>
    </div>
  );
}

export default function App() {
  const [current, setCurrent] = useState(0);
  const [showNotes, setShowNotes] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'done' | 'error'>('idle');
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const handleDownload = useCallback(async () => {
    if (downloadState === 'downloading') return;
    setDownloadState('downloading');
    setDownloadError(null);
    try {
      const res = await fetch(PPTX_URL, {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`檔案讀取失敗（HTTP ${res.status}）`);
      }
      const buffer = await res.arrayBuffer();
      const sig = new Uint8Array(buffer.slice(0, 4));
      if (sig[0] !== 0x50 || sig[1] !== 0x4b) {
        throw new Error('回傳內容非有效 PPTX 封裝格式');
      }
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = PPTX_FILENAME;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      setDownloadState('done');
      window.setTimeout(() => setDownloadState('idle'), 3000);
    } catch (err) {
      setDownloadState('error');
      setDownloadError(err instanceof Error ? err.message : '下載過程發生異常，請重試');
    }
  }, [downloadState]);

  const handleDownloadSkillsTxt = useCallback(async () => {
    setDownloadError(null);
    try {
      const res = await fetch(SKILLS_TXT_URL, {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`技能清單讀取失敗（HTTP ${res.status}）`);
      }
      const text = await res.text();
      if (text.trimStart().startsWith('<!doctype') || text.trimStart().startsWith('<html')) {
        throw new Error('回傳內容非有效文字檔案');
      }
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = SKILLS_TXT_FILENAME;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : '技能清單下載失敗，請重試');
    }
  }, []);

  const prev = useCallback(() => setCurrent((c) => Math.max(0, c - 1)), []);
  const next = useCallback(() => setCurrent((c) => Math.min(SLIDES.length - 1, c + 1)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  const activeSlide = SLIDES[current];

  const renderSlide = (idx: number) => {
    const s = SLIDES[idx];
    switch (s.id) {
      case 1:
        return (
          <div
            className="relative w-full aspect-[16/9] bg-white overflow-hidden select-none"
            style={{
              backgroundImage: "url('/assets/report/master_cover.png')",
              backgroundSize: '100% 100%',
              backgroundRepeat: 'no-repeat',
            }}
          >
            <div className="absolute left-[5.4%] top-[30%] w-[50%] flex flex-col items-start">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#EBF3FA] text-[#2D456A] text-[11px] font-bold tracking-wider">
                高階主管決策簡報｜EXECUTIVE BRIEFING
              </span>
              <h1 className="mt-4 text-[34px] md:text-[42px] font-extrabold text-[#2D456A] tracking-tight leading-tight">
                KF 外置降溫水排
              </h1>
              <p className="mt-2 text-[18px] md:text-[21px] font-bold text-[#3B6EA5]">
                會議後改善方案評估與廠內驗證提案
              </p>
              <div className="mt-6 w-full max-w-[520px] rounded-xl bg-[#F4F7FA] border border-[#D4DFEC] px-5 py-4 shadow-sm text-[13px] space-y-1.5 text-[#1E293B]">
                <div>
                  <span className="font-bold text-[#2D456A]">呈核對象：</span>
                  總經理、RD 經理
                </div>
                <div>
                  <span className="font-bold text-[#2D456A]">提案核心：</span>
                  三軌分期驗證（清潔 SOP 54天｜前置攔截 67天｜熱風接續 67天）
                </div>
                <div>
                  <span className="font-bold text-[#2D456A]">報告日期：</span>
                  <span className="font-mono">2026 / 12 / 04</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <ContentFrame slide={s}>
            {/* Top 4 KPI Cards */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { num: '3 軌分期', label: '廠內獨立研發驗證架構', sub: '清潔＋前置攔截優先，熱風接續', cls: 'bg-[#2D456A] text-white', subCls: 'text-slate-300' },
                { num: '54 天', label: '清潔 SOP 率先落地（工作天）', sub: '最快 D54 頒布 SOP 並解鎖熱風案', cls: 'bg-[#0F766E] text-white', subCls: 'text-teal-100' },
                { num: '67 天', label: '前置攔截驗證完成（工作天）', sub: '二廠 10 號機 12/04 已回一廠待命', cls: 'bg-[#3B6EA5] text-white', subCls: 'text-blue-100' },
                { num: '接續 67 天', label: '現有水排加裝熱風產生器', sub: '待清潔手法驗證後執行（D54→D121）', cls: 'bg-[#FEF3C7] text-[#B45309] border border-amber-400', subCls: 'text-amber-900' },
              ].map((k) => (
                <div key={k.label} className={`rounded-xl p-3.5 shadow-sm flex flex-col justify-between ${k.cls}`}>
                  <div className="text-[24px] font-extrabold leading-none">{k.num}</div>
                  <div className="text-[12px] font-bold mt-2">{k.label}</div>
                  <div className={`text-[10px] mt-1 leading-snug ${k.subCls}`}>{k.sub}</div>
                </div>
              ))}
            </div>

            {/* Bottom 2 Columns */}
            <div className="grid grid-cols-12 gap-3.5 mt-3.5 flex-1 min-h-0">
              <div className="col-span-6 rounded-xl bg-white border border-[#D4DFEC] p-4 shadow-sm flex flex-col justify-between">
                <div className="text-[14px] font-bold text-[#2D456A]">一、技術長與部門主管研議核心結論</div>
                <div className="space-y-2.5 mt-2">
                  {[
                    { tag: '治本驗證', bg: 'bg-[#3B6EA5]', t: '先實測、再導入客戶端', d: '過往未充分實測即量產易與客戶預期落差，新式攔截改以獨立專案取得物理數據後再評估導入。' },
                    { tag: '分期接續', bg: 'bg-[#B45309]', t: '熱風驗證排入清潔驗證後執行', d: '考量烘烤熱疲勞疑慮，先完成低傷清潔工法驗證確認成效，再接續驗證熱風產生器（預計 67 工作天）。' },
                    { tag: '標準止血', bg: 'bg-[#0F766E]', t: '優化清潔 SOP 並量化驗收', d: '改用不傷鰭片工具＋濕洗＋60°C 低溫乾燥，並以入/出風箱壓差 ΔP 回歸新品基準驗收。' },
                  ].map((p) => (
                    <div key={p.t} className="flex items-start gap-2.5">
                      <span className={`${p.bg} text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 mt-0.5`}>
                        {p.tag}
                      </span>
                      <div>
                        <div className="text-[12px] font-bold text-slate-800">{p.t}</div>
                        <div className="text-[10.5px] text-slate-500 leading-snug">{p.d}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-span-6 rounded-xl bg-[#F4F7FA] border-2 border-[#2D456A] p-4 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="text-[14px] font-bold text-[#2D456A]">二、本次會議需核准決策清單</div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#D91E2A] text-white text-[10px] font-bold">
                    ACTION REQUIRED
                  </span>
                </div>
                <div className="space-y-2.5 mt-2">
                  {[
                    { n: '1', t: '核准優先啟動前置攔截與清潔驗證', d: '前置攔截（67 工作天，10 號二手機）與清潔改善（54 工作天）並行推進，起算基準 N = 提案核准日。' },
                    { n: '2', t: '核准熱風驗證與外氣降溫之分期排程', d: '「現有水排加裝熱風產生器」待清潔手法驗證後執行（預計總工期：67 工作天）；「導入外氣降溫」列為 Phase 2 待評估。' },
                    { n: '3', t: '核准先行設計建 BOM，預算分階段提報', d: '各案改裝品與驗證料件發包費用待「建 BOM 完成（D7 / D27 及熱風案啟動後）」彙整報價呈核，不預估未報價金額。' },
                  ].map((d) => (
                    <div key={d.n} className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-[#2D456A] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {d.n}
                      </span>
                      <div>
                        <div className="text-[12px] font-bold text-[#2D456A]">{d.t}</div>
                        <div className="text-[10.5px] text-slate-700 leading-snug">{d.d}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ContentFrame>
        );

      case 3:
        return (
          <ContentFrame slide={s}>
            <div className="grid grid-cols-3 gap-4 flex-1">
              {[
                {
                  code: '軌道 A',
                  title: '新式水排 Solvent 回收無效改善',
                  badge: '啟動獨立研發專案',
                  badgeCls: 'bg-[#0F766E] text-white',
                  borderCls: 'border-[#0F766E]',
                  keyCls: 'text-[#0F766E]',
                  footer: '預計總工期：67 工作天（10 號二手機）',
                  footerCls: 'bg-[#E6F6F4] text-[#0F766E]',
                  items: [
                    ['Phase 1 優先實測', '① 水幕式 Solvent 攔截結構\n② 板式濾網前置攔截模組（新增）'],
                    ['Phase 2 待評估', '③ 導入外氣降溫收集 Solvent（待 Phase 1 數據完成後評估）'],
                    ['決議原則', '嚴禁未經實測直接導入量產；先於廠內實機驗證各項物理指標達標，再評估導入客戶端。'],
                  ],
                },
                {
                  code: '軌道 B',
                  title: '現有水排結構修改（加裝熱風產生器）',
                  badge: '清潔驗證後執行',
                  badgeCls: 'bg-[#B45309] text-white',
                  borderCls: 'border-amber-500',
                  keyCls: 'text-[#B45309]',
                  footer: '待清潔手法驗證後執行（預計總工期：67 工作天）',
                  footerCls: 'bg-[#FEF3C7] text-[#B45309]',
                  items: [
                    ['評估方案', '於現行「外置水排」搭配加裝熱風產生器進行加熱脫附驗證。'],
                    ['技術風險考量', '加熱脫附與現行烘烤模式同質性高，客戶已反映烘烤後水排壽命縮短疑慮，須謹慎控管熱疲勞風險。'],
                    ['決議原則', '「現有水排加裝熱風產生器」待清潔手法驗證後執行（預計總工期：67 工作天），確保驗證順序安全可控。'],
                  ],
                },
                {
                  code: '軌道 C',
                  title: '水排阻塞後之對應與清潔方式',
                  badge: '跨部門審查＋驗證頒布',
                  badgeCls: 'bg-[#3B6EA5] text-white',
                  borderCls: 'border-[#3B6EA5]',
                  keyCls: 'text-[#3B6EA5]',
                  footer: '預計總工期：54 工作天（含正式 SOP）',
                  footerCls: 'bg-[#EBF3FA] text-[#2D456A]',
                  items: [
                    ['改善目標', '訂定水排阻塞後不傷鰭片、不造成管路損傷的標準維修與驗收 SOP。'],
                    ['四大優化面向', '① 塑膠刮刀與翅片梳　② 溶劑浸泡＋低壓逆洗\n③ 60°C 縮時乾燥　④ 入/出風箱 ΔP 壓差驗收'],
                    ['品質門禁', '所有修訂提案須經跨部門技術審查與實機驗證無虞後，正式頒布 SOP 並作為軌道 B 接續啟動依據。'],
                  ],
                },
              ].map((t) => (
                <div key={t.code} className={`rounded-xl bg-white border ${t.borderCls} p-3.5 shadow-sm flex flex-col justify-between`}>
                  <div>
                    <div className="rounded-lg bg-[#F4F7FA] border border-[#D4DFEC] p-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10.5px] font-bold text-slate-500">{t.code}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${t.badgeCls}`}>{t.badge}</span>
                      </div>
                      <div className="text-[13.5px] font-bold text-[#2D456A] mt-1.5 leading-snug">{t.title}</div>
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {t.items.map(([k, v]) => (
                        <div key={k}>
                          <div className={`text-[11px] font-bold ${t.keyCls}`}>{k}</div>
                          <div className="text-[11px] text-slate-700 whitespace-pre-line leading-snug mt-0.5">{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className={`mt-3 rounded-lg py-2 px-2.5 text-center text-[11px] font-bold ${t.footerCls}`}>
                    {t.footer}
                  </div>
                </div>
              ))}
            </div>
          </ContentFrame>
        );

      case 4:
        return (
          <ContentFrame slide={s}>
            <div className="grid grid-cols-12 gap-4 flex-1 min-h-0">
              {/* Left 8 cols */}
              <div className="col-span-8 flex flex-col gap-3">
                {/* Process flow mini diagram */}
                <div className="rounded-xl bg-[#F4F7FA] border border-[#D4DFEC] p-3">
                  <div className="text-[12px] font-bold text-[#2D456A] mb-2">
                    設計核心概念：於水排上游前置攔截 Solvent，降低鰭片沾黏與阻塞
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 rounded-lg bg-[#2D456A] text-white text-center py-2.5 px-2 text-[11px] font-bold leading-snug">
                      含 Solvent 熱廢氣<br />（製程排出端）
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />
                    <div className="flex-[1.2] rounded-lg bg-[#0F766E] text-white text-center py-2.5 px-2 text-[11px] font-bold leading-snug">
                      前置攔截模組（實測）<br />水幕式 ／ 板式濾網
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />
                    <div className="flex-1 rounded-lg bg-[#3B6EA5] text-white text-center py-2.5 px-2 text-[11px] font-bold leading-snug">
                      KF 外置降溫水排<br />（防堵塞・保壽命）
                    </div>
                  </div>
                </div>

                {/* Phase 1 two comparison cards */}
                <div className="grid grid-cols-2 gap-3 flex-1">
                  <div className="rounded-xl bg-white border border-[#0F766E] p-3.5 shadow-sm">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#0F766E] text-white text-[10px] font-bold">
                      Phase 1 實測 A
                    </span>
                    <div className="text-[14px] font-bold text-[#2D456A] mt-2">水幕式 Solvent 攔截結構</div>
                    <ul className="mt-2 space-y-1.5 text-[11px] text-slate-700 list-disc pl-4 leading-snug">
                      <li>原理方向：利用水幕氣液接觸與降溫洗滌，先行捕集氣態／霧狀 Solvent。</li>
                      <li>驗證重點：攔截回收效率、循環水管理與對系統壓降（風阻）之影響。</li>
                    </ul>
                  </div>
                  <div className="rounded-xl bg-white border border-[#3B6EA5] p-3.5 shadow-sm">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#3B6EA5] text-white text-[10px] font-bold">
                      Phase 1 實測 B
                    </span>
                    <div className="text-[14px] font-bold text-[#2D456A] mt-2">板式濾網前置攔截模組</div>
                    <ul className="mt-2 space-y-1.5 text-[11px] text-slate-700 list-disc pl-4 leading-snug">
                      <li>原理方向：增設可拆換式板式濾網作為犧牲層，於進入水排前物理攔截凝結物。</li>
                      <li>驗證重點：濾網孔徑選型、飽和週期、壓損變化與現場快拆維護性。</li>
                    </ul>
                  </div>
                </div>

                {/* Phase 2 banner */}
                <div className="rounded-xl bg-[#FEF3C7] border border-amber-400 p-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#B45309] text-white text-[10px] font-bold">
                      Phase 2 待評估
                    </span>
                    <span className="text-[12.5px] font-bold text-amber-950">
                      導入外氣降溫收集 Solvent（第二階段預留方案）
                    </span>
                  </div>
                  <p className="mt-1 text-[10.8px] text-amber-900 leading-snug">
                    本階段集中資源於 10 號二手機實測「水幕式」與「板式濾網」；「導入外氣降溫」列為 Phase 2，視 Phase 1 實測回收效率與場域條件再行評估啟動。
                  </p>
                </div>
              </div>

              {/* Right 4 cols: Real photo */}
              <div className="col-span-4 rounded-xl bg-white border border-[#2D456A] p-3 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-bold text-[#2D456A]">驗證測試平台</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#0F766E] text-white text-[10px] font-bold">
                    實機就緒 READY
                  </span>
                </div>
                <div className="my-2 flex-1 flex items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                  <img
                    src="/assets/report/oven_10_photo.png"
                    alt="二廠 10 號二手機（烤箱 B）"
                    className="max-h-[250px] w-auto object-contain rounded"
                  />
                </div>
                <div className="rounded-lg bg-[#EBF3FA] border border-[#D4DFEC] px-3 py-2 text-[10.8px] leading-snug">
                  <div className="font-bold text-[#2D456A]">設備來源：二廠 10 號二手機（烤箱 B）</div>
                  <div className="text-slate-700 mt-0.5">12/04 確認基本功能正常，已運回一廠待命改裝</div>
                </div>
              </div>
            </div>
          </ContentFrame>
        );

      case 5: {
        const TOTAL = 67;
        const tasks = [
          { name: '1. 確認測試設備（並行）', start: 0, dur: 1, tag: 'N+1 (1天)', bg: 'bg-[#3B6EA5]', textC: 'text-[#3B6EA5]' },
          { name: '2. 確認光阻劑成分（並行）', start: 0, dur: 7, tag: 'N+7 (7天)', bg: 'bg-[#3B6EA5]', textC: 'text-[#3B6EA5]' },
          { name: '3. 設計改裝測試設備並建 BOM', start: 7, dur: 20, tag: '+20天 (D7→D27)', bg: 'bg-[#2D456A]', textC: 'text-white' },
          { name: '4. 改裝品發包採購（關鍵路徑）', start: 27, dur: 20, tag: '+20天 (D27→D47)', bg: 'bg-[#B45309]', textC: 'text-white' },
          { name: '5. 到料後設備改裝', start: 47, dur: 7, tag: '+7天 (D47→D54)', bg: 'bg-[#3B6EA5]', textC: 'text-[#3B6EA5]' },
          { name: '6. 測試改造後設備功能性', start: 54, dur: 3, tag: '+3天 (D54→D57)', bg: 'bg-[#3B6EA5]', textC: 'text-[#3B6EA5]' },
          { name: '7. 驗證攔截 Solvent 裝置效果', start: 57, dur: 10, tag: '+10天 (D57→D67)', bg: 'bg-[#0F766E]', textC: 'text-[#0F766E]' },
        ];
        return (
          <ContentFrame slide={s}>
            <div className="rounded-xl bg-white border border-[#D4DFEC] p-3 shadow-sm flex-1 flex flex-col">
              <div className="grid grid-cols-12 bg-[#2D456A] text-white text-[11px] font-bold py-1.5 px-3 rounded">
                <div className="col-span-4">驗證階段與任務項目</div>
                <div className="col-span-8 text-center">工作天時程軸（N = 提案核准日，單位：工作天）</div>
              </div>
              <div className="flex-1 flex flex-col justify-evenly mt-1">
                {tasks.map((t, i) => {
                  const leftPct = (t.start / TOTAL) * 100;
                  const widthPct = Math.max(2.5, (t.dur / TOTAL) * 100);
                  const inside = widthPct >= 22;
                  const alignLeft = !inside && leftPct + widthPct > 80;
                  return (
                    <div
                      key={t.name}
                      className={`grid grid-cols-12 items-center px-3 py-1.5 rounded ${i % 2 === 1 ? 'bg-[#F4F7FA]' : ''}`}
                    >
                      <div className={`col-span-4 text-[11.2px] ${i === 3 || i === 6 ? 'font-bold text-[#2D456A]' : 'text-slate-700'}`}>
                        {t.name}
                      </div>
                      <div className="col-span-8 relative h-6 flex items-center">
                        <div
                          className={`absolute h-5 rounded-full ${t.bg} flex items-center justify-center text-[9.5px] font-bold text-white shadow-xs`}
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                        >
                          {inside ? t.tag : ''}
                        </div>
                        {!inside && (
                          <span
                            className={`absolute text-[9.5px] font-bold whitespace-nowrap ${t.textC}`}
                            style={
                              alignLeft
                                ? { right: `${100 - leftPct + 1}%` }
                                : { left: `${leftPct + widthPct + 1}%` }
                            }
                          >
                            {t.tag}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              {/* Axis labels */}
              <div className="grid grid-cols-12 px-3 pt-1 border-t border-slate-200">
                <div className="col-span-4" />
                <div className="col-span-8 relative h-4 text-[9.5px] font-mono text-slate-500">
                  {[0, 7, 27, 47, 54, 67].map((d) => (
                    <span
                      key={d}
                      className={`absolute -translate-x-1/2 ${d === 67 ? 'font-bold text-[#2D456A]' : ''}`}
                      style={{ left: `${(d / TOTAL) * 100}%` }}
                    >
                      D{d}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3.5 mt-3">
              {[
                { k: '總工期計算', v: '67 工作天（N+1 與 N+7 並行，後續 +20+20+7+3+10）', cls: 'bg-[#EBF3FA] text-[#2D456A]' },
                { k: '最大時程瓶頸', v: '設計建 BOM（20天）＋發包（20天）共佔 60%，建議 D27 即啟動預算審批', cls: 'bg-[#FEF3C7] text-[#B45309]' },
                { k: '驗收閘門（D67）', v: '確認水幕 vs. 板式濾網物理攔截指標達標後，再提報客戶端導入評估', cls: 'bg-[#E6F6F4] text-[#0F766E]' },
              ].map((n) => (
                <div key={n.k} className={`rounded-xl px-3.5 py-2.5 ${n.cls}`}>
                  <div className="text-[11px] font-bold">{n.k}</div>
                  <div className="text-[10.2px] text-slate-800 mt-0.5 leading-snug">{n.v}</div>
                </div>
              ))}
            </div>
          </ContentFrame>
        );
      }

      case 6:
        return (
          <ContentFrame slide={s}>
            <div className="grid grid-cols-12 gap-2.5 text-center text-[11px] font-bold text-white mb-2">
              <div className="col-span-2 bg-[#2D456A] py-1.5 rounded-lg">改善面向</div>
              <div className="col-span-3 bg-[#2D456A] py-1.5 rounded-lg">現行作業手法（AS-IS）</div>
              <div className="col-span-3 bg-[#B45309] py-1.5 rounded-lg">推測之潛在限制／風險</div>
              <div className="col-span-4 bg-[#0F766E] py-1.5 rounded-lg">擬議改善方向（TO-BE｜待實測驗證）</div>
            </div>
            <div className="flex-1 flex flex-col justify-between gap-2">
              {[
                ['01', '除垢工具與鰭片整理', '以美工刀手工刮除進風口結晶。', '易刮傷鋁箔氧化層並造成局部微倒片，影響風道均勻度與表面光滑度。', '改用「塑膠刮刀」撥除鬆散結晶，搭配「塑膠空調翅片梳」理順微倒片，降低表面損傷。'],
                ['02', '深層清潔方式', '以表層乾刮為主，未進行化學浸泡與水洗。', '深層銅管後方與內部鰭片縫隙之黏性樹脂膜難清除，易造成後續二次沾黏。', '先做小樣杯測挑選不傷銅鋁之「弱鹼脫脂劑／原配溶劑」浸泡軟化，再以「低壓扇形水柱（≤3 kg/cm²）逆向沖洗」。'],
                ['03', '烘烤條件設定', 'RT→80°C(1H)、恆溫 80°C(8H)、降溫 30°C(1H)（合計 10H）。', '若內部仍有微量殘留樹脂，80°C 長烤 8 小時可能使殘留物進一步熱固化。', '改採濕式洗淨後烘烤僅為除水氣，測試下修為「60°C 烘烤 2～3 小時」，兼顧完全乾燥且防殘留硬化。'],
                ['04', '風阻與清潔度檢驗', 'JSD 60Hz 單測出風口中心風速（經驗值 18～22 m/s）。', '中心風速易受局部偏流（噴射流）影響偏高，難單獨反映水排整體內部流阻。', '於入／出風箱增設「微壓差計（ΔP）」並製作「風速計中心固定架」，以壓差回歸新品基準為主驗收指標。'],
              ].map(([num, dim, asis, risk, tobe]) => (
                <div key={num} className="grid grid-cols-12 gap-2.5 flex-1">
                  <div className="col-span-2 rounded-xl bg-[#F4F7FA] border border-[#D4DFEC] px-2.5 py-2 flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-[#2D456A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                      {num}
                    </span>
                    <span className="text-[11.5px] font-bold text-[#2D456A] leading-tight">{dim}</span>
                  </div>
                  <div className="col-span-3 rounded-xl bg-white border border-[#D4DFEC] px-3 py-2 flex items-center text-[10.8px] text-slate-700 leading-snug">
                    {asis}
                  </div>
                  <div className="col-span-3 rounded-xl bg-[#FEF3C7] border border-amber-400 px-3 py-2 flex items-center text-[10.8px] text-amber-950 leading-snug">
                    {risk}
                  </div>
                  <div className="col-span-4 rounded-xl bg-[#E6F6F4] border border-[#0F766E] px-3 py-2 flex items-center text-[10.8px] font-semibold text-emerald-950 leading-snug">
                    {tobe}
                  </div>
                </div>
              ))}
            </div>
          </ContentFrame>
        );

      case 7:
        return (
          <ContentFrame slide={s}>
            <div className="grid grid-cols-3 gap-3.5">
              {[
                { big: '-25%', t: '烘烤溫度下修（80°C → 60°C）', d: '降低鋁鰭片熱疲勞與殘留樹脂熱固化風險', cls: 'bg-[#E6F6F4] text-[#0F766E]' },
                { big: '-70~80%', t: '總烘烤週期縮短（10H → 2~3H）', d: '原升溫1H+恆溫8H+降溫1H，濕洗後僅除水氣', cls: 'bg-[#EBF3FA] text-[#2D456A]' },
                { big: '≤ 3 kg/cm²', t: '低壓扇形逆向沖洗上限', d: '兼顧深層縫隙潔淨度與零鰭片變形保護', cls: 'bg-[#F4F7FA] text-[#3B6EA5]' },
              ].map((st) => (
                <div key={st.t} className={`rounded-xl border border-[#D4DFEC] p-3.5 ${st.cls}`}>
                  <div className="text-[28px] font-extrabold font-mono leading-none">{st.big}</div>
                  <div className="text-[11.5px] font-bold text-slate-800 mt-1.5">{st.t}</div>
                  <div className="text-[10.2px] text-slate-600 mt-0.5">{st.d}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-12 gap-4 mt-3.5 flex-1 min-h-0">
              {/* Left Visual Charts (mirrors native PowerPoint charts) */}
              <div className="col-span-6 rounded-xl bg-white border border-[#D4DFEC] p-4 shadow-sm flex flex-col justify-between">
                <div className="text-[13px] font-bold text-[#2D456A]">烘烤製程條件改善前後對比（待實測驗證）</div>
                <div className="grid grid-cols-2 gap-4 my-2 flex-1 items-end">
                  {/* Chart A */}
                  <div className="flex flex-col items-center h-full justify-end">
                    <div className="text-[11px] font-bold text-[#2D456A] mb-2">烘烤溫度 (°C)</div>
                    <div className="flex items-end gap-5 h-[145px] w-full justify-center border-b border-slate-200 pb-1">
                      <div className="flex flex-col items-center">
                        <div className="w-12 bg-[#B45309] rounded-t-md flex items-start justify-center pt-1.5 text-white font-bold text-[12px]" style={{ height: '116px' }}>
                          80°C
                        </div>
                        <span className="text-[10px] text-slate-600 mt-1">現行工法</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-12 bg-[#0F766E] rounded-t-md flex items-start justify-center pt-1.5 text-white font-bold text-[12px]" style={{ height: '87px' }}>
                          60°C
                        </div>
                        <span className="text-[10px] text-slate-600 mt-1">改善目標</span>
                      </div>
                    </div>
                  </div>
                  {/* Chart B */}
                  <div className="flex flex-col items-center h-full justify-end">
                    <div className="text-[11px] font-bold text-[#2D456A] mb-2">總烘烤週期 (小時)</div>
                    <div className="flex items-end gap-5 h-[145px] w-full justify-center border-b border-slate-200 pb-1">
                      <div className="flex flex-col items-center">
                        <div className="w-12 bg-[#B45309] rounded-t-md flex items-start justify-center pt-1.5 text-white font-bold text-[12px]" style={{ height: '122px' }}>
                          10H
                        </div>
                        <span className="text-[10px] text-slate-600 mt-1">現行 (10H)</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-12 bg-[#3B6EA5] rounded-t-md flex items-start justify-center pt-1 text-white font-bold text-[11px]" style={{ height: '38px' }}>
                          3H
                        </div>
                        <span className="text-[10px] text-slate-600 mt-1">改善 (2~3H)</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-[9.5px] text-slate-500">
                  註：現行總週期 10H（升溫 1H＋恆溫 8H＋降溫 1H）；改善目標 60°C 烘烤 2～3H 須待濕洗後實測確認完全乾燥。
                </div>
              </div>

              {/* Right Inspection Upgrade */}
              <div className="col-span-6 rounded-xl bg-white border border-[#D4DFEC] p-4 shadow-sm flex flex-col justify-between">
                <div className="text-[13px] font-bold text-[#2D456A]">清潔度驗收指標升級：消除偏流誤判盲區</div>
                <div className="rounded-xl bg-[#FEE2E2] border border-red-300 p-3">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-[#D91E2A] text-white text-[10px] font-bold">
                    舊驗收法（盲區）
                  </span>
                  <div className="text-[11.8px] font-bold text-red-950 mt-1.5">
                    JSD 60Hz 單測出風口中心風速（經驗值 18～22 m/s）
                  </div>
                  <div className="text-[10.5px] text-red-900 mt-1 leading-snug">
                    風險：中心點易受局部噴射流（偏流）拉高讀值，即使內部鰭片仍阻塞仍可能誤判合格。
                  </div>
                </div>
                <div className="flex justify-center">
                  <ArrowDown className="w-5 h-5 text-[#0F766E]" />
                </div>
                <div className="rounded-xl bg-[#E6F6F4] border border-[#0F766E] p-3">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-[#0F766E] text-white text-[10px] font-bold">
                    新驗收基準（量化）
                  </span>
                  <div className="text-[11.8px] font-bold text-emerald-950 mt-1.5">
                    入／出風箱「微壓差計（ΔP）」＋「風速計中心固定架」
                  </div>
                  <div className="text-[10.5px] text-emerald-900 mt-1 leading-snug">
                    效益：微壓差直接反映水排整體內部流阻，以「ΔP 回歸新品基準」作為主要驗收門檻，搭配固定架消除人為偏差。
                  </div>
                </div>
              </div>
            </div>
          </ContentFrame>
        );

      case 8: {
        const TOTAL = 121;
        const cleanTasks = [
          { name: '選定測試溶劑 ∥ 設計料件建 BOM', start: 0, dur: 7, tag: 'N+7 (7天)', bg: 'bg-[#0F766E]', textC: 'text-[#0F766E]' },
          { name: '驗證需求料件發包', start: 7, dur: 20, tag: '+20天 (D7→D27)', bg: 'bg-[#B45309]', textC: 'text-[#B45309]' },
          { name: '到料後溶劑測試', start: 27, dur: 5, tag: '+5天 (D32)', bg: 'bg-[#0F766E]', textC: 'text-[#0F766E]' },
          { name: '實機驗證清潔改善手法', start: 32, dur: 7, tag: '+7天 (D39 實測完)', bg: 'bg-[#0F766E]', textC: 'text-[#0F766E]' },
          { name: '跨部門審查並編寫正式 SOP', start: 39, dur: 15, tag: '+15天 (D54 頒布)', bg: 'bg-[#2D456A]', textC: 'text-[#2D456A]' },
        ];
        const segs = [
          { start: 0, dur: 7, txt: '前置7', bg: 'bg-[#3B6EA5]' },
          { start: 7, dur: 20, txt: '設計建BOM', bg: 'bg-[#2D456A]' },
          { start: 27, dur: 20, txt: '改裝發包', bg: 'bg-[#B45309]' },
          { start: 47, dur: 10, txt: '改裝+測', bg: 'bg-[#3B6EA5]' },
          { start: 57, dur: 10, txt: '攔截驗證', bg: 'bg-[#0F766E]' },
        ];
        return (
          <ContentFrame slide={s}>
            <div className="rounded-xl bg-white border border-[#D4DFEC] p-2.5 shadow-sm flex-1 flex flex-col justify-between">
              <div className="grid grid-cols-12 bg-[#2D456A] text-white text-[10.5px] font-bold py-1.5 px-3 rounded">
                <div className="col-span-4">專案軌別與關鍵驗證節點</div>
                <div className="col-span-8 text-center">三軌分期並行進度（N = 提案核准日｜單位：工作天｜總跨距 121 工作天）</div>
              </div>

              <div className="bg-[#E6F6F4] text-[#0F766E] text-[10.2px] font-bold px-3 py-0.5 rounded mt-1">
                【提案二】清潔手法改善與正式 SOP 驗證（D0 → D54｜總計 54 工作天）
              </div>
              <div className="space-y-0.5">
                {cleanTasks.map((t, i) => {
                  const leftPct = (t.start / TOTAL) * 100;
                  const widthPct = Math.max(3.5, (t.dur / TOTAL) * 100);
                  return (
                    <div key={t.name} className="grid grid-cols-12 items-center px-3 py-0.5">
                      <div className={`col-span-4 text-[10px] ${i === 4 ? 'font-bold text-[#2D456A]' : 'text-slate-700'}`}>
                        {t.name}
                      </div>
                      <div className="col-span-8 relative h-4 flex items-center">
                        <div
                          className={`absolute h-3.5 rounded-full ${t.bg}`}
                          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                        />
                        <span
                          className={`absolute text-[8.8px] font-bold whitespace-nowrap ${t.textC}`}
                          style={{ left: `${leftPct + widthPct + 1}%` }}
                        >
                          {t.tag}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-[#EBF3FA] text-[#2D456A] text-[10.2px] font-bold px-3 py-0.5 rounded mt-1">
                【提案一】前置攔截 Solvent 廠內驗證對照軸（D0 → D67｜總計 67 工作天｜詳見第 5 頁）
              </div>
              <div className="grid grid-cols-12 items-center px-3 py-0.5">
                <div className="col-span-4 text-[10.2px] font-bold text-[#2D456A]">水幕＋板式濾網整合驗證軸</div>
                <div className="col-span-8 relative h-5 flex items-center">
                  {segs.map((sg) => (
                    <div
                      key={sg.txt}
                      className={`absolute h-4 rounded ${sg.bg} text-white text-[7.8px] font-bold flex items-center justify-center px-0.5 truncate`}
                      style={{
                        left: `${(sg.start / TOTAL) * 100}%`,
                        width: `calc(${(sg.dur / TOTAL) * 100}% - 2px)`,
                      }}
                    >
                      {sg.txt}
                    </div>
                  ))}
                  <span
                    className="absolute text-[8.8px] font-bold text-[#2D456A] whitespace-nowrap"
                    style={{ left: `${(67 / TOTAL) * 100 + 1}%` }}
                  >
                    D67 完工（67 工作天）
                  </span>
                </div>
              </div>

              <div className="bg-[#FEF3C7] text-[#B45309] text-[10.2px] font-bold px-3 py-0.5 rounded mt-1">
                【提案三】現有水排加裝熱風產生器驗證（待清潔手法驗證後執行｜預計總工期：67 工作天）
              </div>
              <div className="grid grid-cols-12 items-center px-3 py-0.5">
                <div className="col-span-4 text-[10.2px] font-bold text-[#B45309]">現有水排加裝熱風產生器驗證軸</div>
                <div className="col-span-8 relative h-5 flex items-center">
                  <div
                    className="absolute h-4 rounded bg-[#FFFBEB] border border-dashed border-amber-500 text-[#B45309] text-[8.2px] font-bold flex items-center justify-center px-1 truncate"
                    style={{ left: '0%', width: `calc(${(54 / TOTAL) * 100}% - 3px)` }}
                  >
                    待清潔手法驗證完成後啟動（閘門 D54）
                  </div>
                  <div
                    className="absolute h-4 rounded bg-[#B45309] text-white text-[8.5px] font-bold flex items-center justify-center px-1 truncate"
                    style={{ left: `${(54 / TOTAL) * 100}%`, width: `${(67 / TOTAL) * 100}%` }}
                  >
                    熱風產生器驗證執行（+67 工作天｜D54 → D121）
                  </div>
                </div>
              </div>

              <div className="px-3 text-[8.5px] text-slate-500">
                註：若於 D39「實機驗證清潔改善手法」完成即提前啟動熱風案，可提早 15 工作天於 D106 完成；以 D54 正式 SOP 頒布後接續起算則為 D121。
              </div>

              <div className="grid grid-cols-12 px-3 pt-1 border-t border-slate-200">
                <div className="col-span-4" />
                <div className="col-span-8 relative h-4 text-[9px] font-mono text-slate-500">
                  {[0, 7, 27, 39, 54, 67, 121].map((d) => (
                    <span
                      key={d}
                      className={`absolute -translate-x-1/2 ${
                        d === 54
                          ? 'font-bold text-[#0F766E]'
                          : d === 67
                            ? 'font-bold text-[#2D456A]'
                            : d === 121
                              ? 'font-bold text-[#B45309]'
                              : ''
                      }`}
                      style={{ left: `${(d / TOTAL) * 100}%` }}
                    >
                      D{d}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3.5 mt-2.5">
              {[
                { d: 'D7 / D27', t: '發包預算分階段呈核', desc: '清潔料件 BOM（D7）與前置改裝 BOM（D27）完成後立即呈核；熱風案預算於 D54 啟動建 BOM 後提報。', bg: 'bg-[#FEF3C7]', badge: 'bg-[#B45309]', tc: 'text-[#B45309]' },
                { d: 'D54 / D67', t: '里程碑一／二：SOP 與前置定案', desc: 'D54 頒布新清潔 SOP 並解鎖啟動熱風產生器驗證；D67 完成水幕與板式濾網攔截實測報告定案。', bg: 'bg-[#E6F6F4]', badge: 'bg-[#0F766E]', tc: 'text-[#0F766E]' },
                { d: 'D121', t: '里程碑三：熱風驗證接續完工', desc: '「現有水排加裝熱風產生器」於清潔驗證後執行（預計總工期 67 工作天），取得完整數據供導入決策。', bg: 'bg-[#EBF3FA]', badge: 'bg-[#2D456A]', tc: 'text-[#2D456A]' },
              ].map((m) => (
                <div key={m.d} className={`rounded-xl px-3 py-2 ${m.bg}`}>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-white text-[9.2px] font-bold shrink-0 ${m.badge}`}>{m.d}</span>
                    <span className={`text-[10.8px] font-bold ${m.tc}`}>{m.t}</span>
                  </div>
                  <div className="text-[9.5px] text-slate-700 mt-1 leading-snug">{m.desc}</div>
                </div>
              ))}
            </div>
          </ContentFrame>
        );
      }

      default:
        return (
          <div
            className="relative w-full aspect-[16/9] overflow-hidden select-none"
            style={{
              backgroundImage: "url('/assets/report/master_closing.png')",
              backgroundSize: '100% 100%',
              backgroundRepeat: 'no-repeat',
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col font-sans">
      {/* Top Action Bar */}
      <header className="sticky top-0 z-30 bg-[#1E293B]/95 backdrop-blur border-b border-slate-700/80 px-4 md:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#2D456A] border border-slate-600 flex items-center justify-center text-white font-extrabold text-sm">
              KF
            </div>
            <div>
              <div className="text-sm md:text-base font-bold text-white flex items-center gap-2">
                KF 外置降溫水排｜高階主管決策簡報
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  偉勝 50 週年母版保留・9 頁
                </span>
              </div>
              <div className="text-xs text-slate-400">
                受眾：總經理／RD 經理｜三軌分期驗證（清潔 54 / 前置 67 / 熱風接續 67 工作天）
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadSkillsTxt}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-600 transition cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-sky-400" />
              下載技能清單 TXT
            </button>
            <button
              onClick={() => setIsFullscreen((v) => !v)}
              className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 border border-slate-700 transition cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              {isFullscreen ? '退出寬螢幕' : '寬螢幕檢視'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloadState === 'downloading'}
              className="px-4 py-2 rounded-lg bg-[#D91E2A] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs md:text-sm font-bold flex items-center gap-2 shadow-lg shadow-red-900/30 transition cursor-pointer disabled:cursor-wait"
            >
              <Download className="w-4 h-4" />
              {downloadState === 'downloading'
                ? '封裝下載中…'
                : downloadState === 'done'
                  ? '已開始下載 PPTX'
                  : '下載可編輯 PPTX（9 頁）'}
            </button>
          </div>
        </div>
        {downloadError && (
          <div className="max-w-7xl mx-auto mt-2 px-3 py-1.5 rounded-lg bg-red-950/80 border border-red-500/40 text-red-200 text-xs flex items-center justify-between">
            <span>下載失敗：{downloadError}</span>
            <button
              type="button"
              onClick={() => setDownloadError(null)}
              className="text-red-300 hover:text-white underline ml-3 cursor-pointer"
            >
              關閉
            </button>
          </div>
        )}
      </header>

      {/* Main Viewer */}
      <main className={`flex-1 mx-auto w-full px-4 py-5 flex flex-col gap-4 ${isFullscreen ? 'max-w-[1440px]' : 'max-w-6xl'}`}>
        {/* Slide Canvas */}
        <div className="rounded-2xl overflow-hidden shadow-2xl shadow-black/50 ring-1 ring-slate-700 bg-white">
          {renderSlide(current)}
        </div>

        {/* Playback Controls + Slide Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1E293B] border border-slate-700/80 rounded-xl px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={prev}
              disabled={current === 0}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 border border-slate-700 transition cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              上一頁
            </button>
            <span className="text-xs font-mono text-slate-300 px-2">
              {current + 1} / {SLIDES.length}
            </span>
            <button
              onClick={next}
              disabled={current === SLIDES.length - 1}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 border border-slate-700 transition cursor-pointer disabled:cursor-not-allowed"
            >
              下一頁
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setCurrent(idx)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                  idx === current
                    ? 'bg-[#3B6EA5] text-white font-bold shadow'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {s.id}. {s.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowNotes((v) => !v)}
            className="text-xs text-slate-300 hover:text-white underline underline-offset-4 cursor-pointer"
          >
            {showNotes ? '隱藏講者備忘錄' : '顯示講者備忘錄'}
          </button>
        </div>

        {/* Speaker Notes & Deck Summary */}
        {showNotes && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="md:col-span-2 rounded-xl bg-[#1E293B] border border-slate-700/80 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-300 mb-1.5">
                <FileText className="w-4 h-4" />
                第 {activeSlide.id} 頁講者備忘錄（已同步寫入 PPTX Speaker Notes）
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{activeSlide.notes}</p>
            </div>
            <div className="rounded-xl bg-[#1E293B] border border-slate-700/80 p-4 space-y-2 text-xs text-slate-300">
              <div className="font-bold text-teal-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                交付品質核驗摘要
              </div>
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                保留原偉勝 50 週年封面、內容與封底母版
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                工期全面統一為工作天（清潔 54天／前置 67天／熱風接續 67天）
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                第 7 頁內含可編輯向量對比圖表與量化標註
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                預算維持「建 BOM 後提報」，絕無虛構金額
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
