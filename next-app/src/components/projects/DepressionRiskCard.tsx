'use client';

import React, { useMemo, useState } from 'react';
import { DEPRESSION_PROJECT_DATA } from '@/data/mlProjects';
import { ProjectDetailModal } from './ProjectDetailModal';

type TabKey = 'overview' | 'models' | 'findings' | 'simulator';

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'overview', label: 'Genel Bakış', icon: 'fa-solid fa-chart-pie' },
  { key: 'models', label: 'Model Karşılaştırma', icon: 'fa-solid fa-scale-balanced' },
  { key: 'findings', label: 'Bulgular & Korelasyonlar', icon: 'fa-solid fa-magnifying-glass-chart' },
  { key: 'simulator', label: 'İnteraktif Simülatör', icon: 'fa-solid fa-calculator' },
];

function calculateDepressionRisk(params: {
  socialMediaHours: number;
  sleepHours: number;
  stress: number;
  anxiety: number;
  socialComparison: number;
  cyberbullying: boolean;
}) {
  const psychLoad = params.stress + params.anxiety;

  const cPsych = 0.34 * (psychLoad - 10.76);
  const cSleep = -0.52 * (params.sleepHours - 6.9);
  const cComp = 0.24 * (params.socialComparison - 5.0);
  const cBully = params.cyberbullying ? 0.85 : 0;
  const cSocial = 0.122 * (params.socialMediaHours - 4.23);

  const z = -1.1 + cPsych + cSleep + cComp + cBully + cSocial;
  const probability = 1 / (1 + Math.exp(-z));
  const probabilityPct = Math.round(probability * 1000) / 10;

  return {
    psychLoad,
    probabilityPct,
    contributions: [
      { label: 'Stres + Kaygı (Psikolojik Yük)', value: cPsych, corr: '+0,46' },
      { label: 'Gecelik Uyku Süresi', value: cSleep, corr: '-0,24' },
      { label: 'Sosyal Karşılaştırma', value: cComp, corr: '+0,25' },
      { label: 'Siber Zorbalık', value: cBully, corr: '+0,18' },
      { label: 'Günlük Sosyal Medya', value: cSocial, corr: '+0,10' },
    ],
  };
}

export const DepressionRiskCard: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [socialMediaHours, setSocialMediaHours] = useState(4.0);
  const [sleepHours, setSleepHours] = useState(7.0);
  const [stress, setStress] = useState(5);
  const [anxiety, setAnxiety] = useState(5);
  const [socialComparison, setSocialComparison] = useState(5);
  const [cyberbullying, setCyberbullying] = useState(false);

  const openModalOnTab = (tab: TabKey) => {
    setActiveTab(tab);
    setIsModalOpen(true);
  };

  const { psychLoad, probabilityPct, contributions } = useMemo(
    () =>
      calculateDepressionRisk({
        socialMediaHours,
        sleepHours,
        stress,
        anxiety,
        socialComparison,
        cyberbullying,
      }),
    [socialMediaHours, sleepHours, stress, anxiety, socialComparison, cyberbullying]
  );

  const riskMeta = useMemo(() => {
    if (probabilityPct >= 65) {
      return {
        tier: 'Yüksek Risk Eğilimi',
        summary: 'Yüksek stres/kaygı yükü veya uyku azlığı model skorunu yukarı çekiyor.',
        colorClass: 'text-rose-400',
        barClass: 'bg-rose-500',
        boxClass: 'bg-rose-500/15 border-rose-500/45',
      };
    }
    if (probabilityPct >= 35) {
      return {
        tier: 'Orta Risk Eğilimi',
        summary: 'Uyku düzeni veya psikolojik yükte dikkat çeken sinyaller bulunuyor.',
        colorClass: 'text-amber-300',
        barClass: 'bg-amber-400',
        boxClass: 'bg-amber-500/15 border-amber-500/40',
      };
    }
    return {
      tier: 'Düşük Risk Eğilimi',
      summary: 'Uyku süresi ve psikolojik yük dengeli aralıkta görünüyor.',
      colorClass: 'text-emerald-400',
      barClass: 'bg-emerald-400',
      boxClass: 'bg-emerald-500/15 border-emerald-500/40',
    };
  }, [probabilityPct]);

  const applyProfile = (profile: {
    social: number;
    sleep: number;
    stress: number;
    anxiety: number;
    comp: number;
    bully: boolean;
  }) => {
    setSocialMediaHours(profile.social);
    setSleepHours(profile.sleep);
    setStress(profile.stress);
    setAnxiety(profile.anxiety);
    setSocialComparison(profile.comp);
    setCyberbullying(profile.bully);
  };

  return (
    <>
      {/* ================================================================
          COMPACT CARD FRONT (Matches exact 2-column grid design language)
         ================================================================ */}
      <article className="project-showcase-card h-full flex flex-col justify-between bg-[#110e1c]/90 border border-[#b829ea]/30 hover:border-[#b829ea]/70 rounded-2xl overflow-hidden shadow-[0_10px_35px_rgba(0,0,0,0.6),0_0_20px_rgba(184,41,234,0.15)] hover:shadow-[0_12px_45px_rgba(0,0,0,0.8),0_0_30px_rgba(184,41,234,0.3)] transition-all duration-300 relative group">
        {/* Card Top */}
        <div className="project-card-top flex items-center justify-between gap-2 px-5 py-3.5 bg-[#140f26]/80 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="project-badge text-[11px] py-0.5 px-2.5 shrink-0">
              <span className="badge-dot" />
              <span>Makine Öğrenmesi</span>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/35 truncate">
              <i className="fa-solid fa-flask text-[9px]" />
              <span>Simüle Veri · Eğitim Amaçlı</span>
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.25)] shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Tamamlandı</span>
          </div>
        </div>

        {/* Card Main Body */}
        <div className="project-card-main p-5 sm:p-6 bg-[#0d0d0d]/90 flex-1 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="project-heading text-lg sm:text-xl font-extrabold text-white mb-1 group-hover:text-[#c77dff] transition-colors">
                {DEPRESSION_PROJECT_DATA.title}
              </h3>
              <span className="project-subheading block text-xs font-mono text-[#b829ea] font-semibold">
                (15–24 Yaş Simüle Veri • Lojistik Regresyon Sınıflandırma)
              </span>
            </div>

            <p className="project-text text-xs sm:text-sm text-slate-300 leading-relaxed">
              10.000 kişilik simüle veride uyku, stres, kaygı ve sosyal medya alışkanlıklarıyla
              depresyon riskini inceleyen makine öğrenmesi modeli.{' '}
              <span className="text-amber-300/90">Tıbbi tanı aracı değildir</span>; akademik
              eğitim projesidir.
            </p>

            {/* 3 Clear Plain-Language Summary Metrics */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
                <strong className="block text-sm font-mono font-extrabold text-white">
                  10.000 Kişi
                </strong>
                <span className="text-[10px] text-slate-400 leading-tight block mt-0.5">
                  Simüle veri (%25 riskli)
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-cyan-500/25">
                <strong className="block text-sm font-mono font-extrabold text-cyan-300">
                  0,850 Ayrım Gücü
                </strong>
                <span className="text-[10px] text-slate-400 leading-tight block mt-0.5">
                  Test ROC-AUC
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-emerald-500/25">
                <strong className="block text-sm font-mono font-extrabold text-emerald-400">
                  %78,2 Yakalama
                </strong>
                <span className="text-[10px] text-slate-400 leading-tight block mt-0.5">
                  500 riskliden 391&apos;i
                </span>
              </div>
            </div>

            {/* Tools Tags */}
            <div className="project-tools">
              <div className="tools-tags flex flex-wrap gap-1.5">
                {DEPRESSION_PROJECT_DATA.tools.map((tool) => (
                  <span
                    key={tool.name}
                    className="tag-item inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-mono bg-white/[0.04] text-slate-300 border border-white/10"
                  >
                    <i className={`${tool.icon} text-[#b829ea]`} /> {tool.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Subtle Interactive Hint Strip */}
          <div className="mt-5 pt-3 border-t border-white/10">
            <div className="w-full py-2 px-3 rounded-xl text-xs font-mono font-medium bg-[#140f26]/60 text-[#c77dff] border border-[#b829ea]/20 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <i className="fa-solid fa-calculator text-[#b829ea]" />
                <span>Lojistik Regresyon Risk Skorlayıcı</span>
              </span>
              <span className="text-[11px] text-slate-400 font-sans">4 Sekmeli İnceleme</span>
            </div>
          </div>
        </div>

        {/* Card Bottom / Footer Actions */}
        <div className="project-card-bottom flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 bg-[#140f26]/80 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => openModalOnTab('overview')}
            className="btn btn-sm btn-outline-purple text-xs px-3 py-2 sm:py-1.5 rounded-lg border border-[#b829ea]/40 text-[#e0aaff] hover:bg-[#b829ea]/15 inline-flex items-center justify-center gap-1.5 transition-colors w-full sm:w-auto cursor-pointer"
          >
            <i className="fa-solid fa-chart-pie text-xs" />
            <span>Detaylı Analiz</span>
          </button>

          <button
            type="button"
            onClick={() => openModalOnTab('simulator')}
            className="btn btn-sm btn-primary text-xs font-bold text-white bg-[#b829ea] hover:bg-[#9d17cb] px-3.5 py-2 sm:py-1.5 rounded-lg border border-[#e0aaff]/40 shadow-[0_0_15px_rgba(184,41,234,0.4)] hover:shadow-[0_0_20px_rgba(184,41,234,0.6)] inline-flex items-center justify-center gap-1.5 transition-all w-full sm:w-auto cursor-pointer"
          >
            <i className="fa-solid fa-calculator" />
            <span>Simülatörü Dene</span>
            <i className="fa-solid fa-arrow-right text-[10px]" />
          </button>
        </div>
      </article>

      {/* ================================================================
          FULL INTERACTIVE MODAL (All 4 Tabs + Ethical Disclaimer)
         ================================================================ */}
      <ProjectDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={DEPRESSION_PROJECT_DATA.title}
        subtitle={DEPRESSION_PROJECT_DATA.context}
        badge={DEPRESSION_PROJECT_DATA.badge}
        accent="cyan"
      >
        <div className="space-y-5">
          {/* Always-Visible Scientific / Ethical Warning Inside Modal */}
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 flex items-start gap-2.5 text-xs text-amber-100">
            <i className="fa-solid fa-shield-heart text-amber-400 text-base mt-0.5 shrink-0" />
            <p className="leading-relaxed m-0">
              <strong className="text-amber-300 font-mono uppercase tracking-wide mr-1.5">
                Bilimsel & Etik Uyarı:
              </strong>
              {DEPRESSION_PROJECT_DATA.ethicalWarning}
            </p>
          </div>

          {/* Modal Tab Bar */}
          <div
            role="tablist"
            aria-label="Sosyal Medya ve Depresyon Riski Proje Sekmeleri"
            className="flex flex-wrap gap-2 pb-3 border-b border-white/10"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              const isSim = tab.key === 'simulator';
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-cyan-500/20 text-white border-cyan-400 shadow-[0_0_14px_rgba(6,182,212,0.28)]'
                      : isSim
                        ? 'bg-[#b829ea]/15 text-[#e0aaff] border-[#b829ea]/40 hover:bg-[#b829ea]/25'
                        : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white hover:border-cyan-400/50'
                  }`}
                >
                  <i className={`${tab.icon} text-[11px]`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: OVERVIEW & KPIs */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Plain-Language "Kısaca Ne Yapar?" Box */}
              <div className="p-4 sm:p-5 rounded-xl bg-cyan-500/10 border border-cyan-500/35 flex items-start gap-3">
                <i className="fa-solid fa-lightbulb text-cyan-300 text-base mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300 block">
                    Kısaca Ne Yapar?
                  </span>
                  <p className="text-xs sm:text-sm text-slate-100 leading-relaxed m-0">
                    <strong className="text-white">10.000 sanal gencin</strong> uyku, stres, kaygı ve ekran alışkanlıklarını inceleyerek hangi faktörlerin depresyon riskini daha fazla artırdığını ölçen bir veri analizi çalışmasıdır.
                  </p>
                </div>
              </div>

              {/* Plain-Turkish KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-[#140f26]/70 border border-white/10">
                  <span className="text-xs font-semibold text-slate-200 block mb-1">
                    Simüle Genç Grubu
                  </span>
                  <div className="text-2xl font-extrabold text-white font-mono">
                    {DEPRESSION_PROJECT_DATA.dataset.rows}
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1.5 block">
                    15–24 yaş · %25 riskli (2.500 kişi)
                  </span>
                </div>

                <div
                  className="p-4 rounded-xl bg-[#140f26]/70 border border-emerald-500/30"
                  title="Test ROC-AUC, modelin riskli ve risksiz bireyleri ayırt etme gücünü gösterir."
                >
                  <span className="text-xs font-semibold text-emerald-300 block mb-1">
                    Riskliyi Ayırt Etme Gücü
                  </span>
                  <div className="text-2xl font-extrabold text-emerald-400 font-mono">
                    %85
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1.5 block">
                    Test ROC-AUC = 0,850 (Eğitim 0,842)
                  </span>
                </div>

                <div
                  className="p-4 rounded-xl bg-[#140f26]/70 border border-cyan-500/30"
                  title="Recall, gerçekten riskli bireylerin yüzde kaçının yakalandığını gösterir."
                >
                  <span className="text-xs font-semibold text-cyan-300 block mb-1">
                    Risklileri Yakalama Oranı
                  </span>
                  <div className="text-2xl font-extrabold text-cyan-300 font-mono">
                    %78,2
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1.5 block">
                    500 riskli kişiden 391&apos;i tespit (Recall)
                  </span>
                </div>

                <div
                  className="p-4 rounded-xl bg-[#140f26]/70 border border-amber-500/30"
                  title="Precision, modelin riskli dediği kişilerin gerçekten riskli çıkma oranıdır."
                >
                  <span className="text-xs font-semibold text-amber-300 block mb-1">
                    Uyarıların İsabet Oranı
                  </span>
                  <div className="text-2xl font-extrabold text-amber-300 font-mono">
                    %50,6
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1.5 block">
                    Her 2 uyarıdan 1&apos;i gerçek riskli (Precision)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <i className="fa-solid fa-flask text-cyan-400" />
                    <span>Neden Simüle Veri Kullanıldı?</span>
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc list-inside">
                    <li>
                      İlk gerçek veri setinde <strong className="text-white">1.200 kişiden yalnızca 31&apos;i</strong> riskliydi (çok dengesiz).
                    </li>
                    <li>
                      Bu yüzden Python (<code className="text-cyan-300">NumPy, seed=42</code>) ile <strong className="text-white">10.000 sanal bireylik</strong> dengeli eğitim verisi üretildi.
                    </li>
                  </ul>
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <i className="fa-solid fa-wand-magic-sparkles text-[#b829ea]" />
                    <span>Veri Nasıl Hazırlandı?</span>
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc list-inside">
                    <li>
                      Eksik değer <span className="font-mono text-emerald-400">0</span>, kopya kayıt{' '}
                      <span className="font-mono text-emerald-400">0</span>; geçerli aralıktaki aykırılar korundu.
                    </li>
                    <li>
                      Etkisiz sütunlar (<code className="text-rose-300">Kisi_ID, Cinsiyet, Ana_Platform</code>) çıkarıldı.
                    </li>
                    <li>
                      Stres ve kaygı birleştirilerek <strong className="text-white">Toplam Psikolojik Yük (2–20)</strong> oluşturuldu.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {DEPRESSION_PROJECT_DATA.dataset.averages.map((avg) => (
                  <div
                    key={avg.label}
                    className="p-3 rounded-xl bg-black/40 border border-white/10 flex flex-col gap-1"
                  >
                    <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1.5">
                      <i className={`${avg.icon} text-cyan-400`} />
                      <span>{avg.label}</span>
                    </span>
                    <strong className="text-sm font-mono text-white">{avg.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: MODEL COMPARISON */}
          {activeTab === 'models' && (
            <div className="space-y-6">
              {/* Single-Sentence Takeaway Banner */}
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/35 flex items-start gap-3 text-xs sm:text-sm text-emerald-100">
                <i className="fa-solid fa-trophy text-emerald-400 text-base mt-0.5 shrink-0" />
                <p className="m-0 leading-relaxed">
                  <strong className="text-emerald-300 mr-1">Tek Cümlede Sonuç:</strong>
                  Lojistik Regresyon, veriyi ezberlemeden (overfitting yapmadan) en yüksek ayrım gücüne (
                  <strong className="text-white">0,850</strong>) ulaştı.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <i className="fa-solid fa-table-list text-cyan-400" />
                  <span>4 Farklı Modelin Test Sonuçları</span>
                </h4>
                <span className="text-[11px] font-mono text-slate-300 bg-white/[0.05] px-2.5 py-1 rounded-full border border-white/10">
                  {DEPRESSION_PROJECT_DATA.splitInfo}
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full text-left text-xs border-collapse min-w-[760px]">
                  <thead className="bg-[#140f26]/90 text-slate-200 text-xs">
                    <tr>
                      <th className="py-3.5 px-4 border-b border-white/10">Model</th>
                      <th
                        className="py-3.5 px-3 border-b border-white/10"
                        title="Tüm tahminler içindeki toplam doğru oranı"
                      >
                        <span className="font-bold text-white block">Genel Doğruluk</span>
                        <span className="text-[10px] font-mono font-normal text-slate-400">
                          Accuracy
                        </span>
                      </th>
                      <th
                        className="py-3.5 px-3 border-b border-white/10"
                        title="Riskli uyarısı verilenlerin gerçekten riskli çıkma oranı"
                      >
                        <span className="font-bold text-white block">Uyarı İsabeti</span>
                        <span className="text-[10px] font-mono font-normal text-slate-400">
                          Precision
                        </span>
                      </th>
                      <th
                        className="py-3.5 px-3 border-b border-white/10"
                        title="Gerçek riskli bireylerin ne kadarının yakalandığı"
                      >
                        <span className="font-bold text-white block">Yakalama Oranı</span>
                        <span className="text-[10px] font-mono font-normal text-slate-400">
                          Recall
                        </span>
                      </th>
                      <th
                        className="py-3.5 px-3 border-b border-white/10"
                        title="İsabet ve yakalama oranlarının dengesi"
                      >
                        <span className="font-bold text-white block">Denge Skoru</span>
                        <span className="text-[10px] font-mono font-normal text-slate-400">
                          F1
                        </span>
                      </th>
                      <th
                        className="py-3.5 px-3 border-b border-white/10"
                        title="Riskli ve risksiz bireyleri ayırt etme gücü"
                      >
                        <span className="font-bold text-white block">Ayrım Gücü</span>
                        <span className="text-[10px] font-mono font-normal text-slate-400">
                          Test ROC-AUC
                        </span>
                      </th>
                      <th className="py-3.5 px-4 border-b border-white/10">Değerlendirme</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {DEPRESSION_PROJECT_DATA.models.map((m) => (
                      <tr
                        key={m.id}
                        className={m.isBest ? 'bg-emerald-500/10' : 'bg-white/[0.02]'}
                      >
                        <td className="py-3.5 px-4 text-white">
                          <div className="flex flex-wrap items-center gap-2 font-bold">
                            <span>{m.name}</span>
                            {m.isBest && (
                              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/45 font-bold">
                                En İyi Model
                              </span>
                            )}
                          </div>
                          {m.subtitle && (
                            <span className="text-[10px] font-mono text-cyan-300 block mt-0.5">
                              {m.subtitle}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-slate-200">{m.accuracy}</td>
                        <td className="py-3.5 px-3 font-mono text-slate-200">{m.precision}</td>
                        <td className="py-3.5 px-3 font-mono text-white font-semibold">
                          <span>{m.recall}</span>
                          {m.recallNote && (
                            <span className="block text-[10px] font-normal text-emerald-300">
                              {m.recallNote}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 font-mono text-slate-200">{m.f1}</td>
                        <td className="py-3.5 px-3 font-mono font-bold text-cyan-300">
                          {m.testRocAucLabel}
                        </td>
                        <td className="py-3.5 px-4 text-[11px] text-slate-300">{m.overfitNote}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">Riskliyi Ayırt Etme Gücü (Test ROC-AUC)</span>
                  <span className="font-mono text-[11px] text-slate-400">Eksen: 0,75 – 0,90</span>
                </div>
                {DEPRESSION_PROJECT_DATA.models.map((m) => {
                  const barWidth = Math.max(8, ((m.testRocAuc - 0.75) / 0.15) * 100);
                  return (
                    <div key={`auc-${m.id}`} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className={m.isBest ? 'text-white font-bold' : 'text-slate-300'}>
                          {m.name}
                        </span>
                        <span className={m.isBest ? 'text-emerald-400 font-bold' : 'text-cyan-300'}>
                          Test {m.testRocAucLabel}
                          {m.trainRocAucLabel ? ` (Eğitim ${m.trainRocAucLabel})` : ''}
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            m.isBest
                              ? 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                              : m.id === 'random-forest'
                                ? 'bg-amber-400/80'
                                : 'bg-slate-400/75'
                          }`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: CRITICAL FINDINGS & CORRELATIONS */}
          {activeTab === 'findings' && (
            <div className="space-y-6">
              {/* Single-Sentence Takeaway Banner */}
              <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/35 flex items-start gap-3 text-xs sm:text-sm text-slate-100">
                <i className="fa-solid fa-bullseye text-cyan-300 text-base mt-0.5 shrink-0" />
                <p className="m-0 leading-relaxed">
                  <strong className="text-cyan-300 mr-1">Tek Cümlede Sonuç:</strong>
                  Riski en çok artıran şey sosyal medya süresinden ziyade{' '}
                  <strong className="text-white">uyku azlığı (6 saat ve altında %43 risk)</strong> ile{' '}
                  <strong className="text-white">stres/kaygı yükü</strong> oldu.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <i className="fa-solid fa-mobile-screen text-[#b829ea]" />
                      <span>Günlük Sosyal Medya Süresine Göre Risk</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Her ek saatte riskli olma olasılık oranı ~1,13 (doğrudan etki sınırlı, daha çok dolaylı).
                    </p>
                  </div>
                  <div className="grid grid-cols-4 gap-3 items-end h-44 pt-4">
                    {DEPRESSION_PROJECT_DATA.socialMediaRiskBuckets.map((bucket) => (
                      <div key={bucket.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                        <span className="text-xs font-mono font-bold text-[#e0aaff]">
                          {bucket.rateLabel}
                        </span>
                        <div className="w-full max-w-[54px] flex-1 flex items-end bg-white/[0.04] rounded-t-lg overflow-hidden border border-white/5">
                          <div
                            className="w-full bg-gradient-to-t from-[#7b2cbf] to-[#c77dff] rounded-t-lg transition-all"
                            style={{ height: `${(bucket.rate / 50) * 100}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-slate-300 text-center">
                          {bucket.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <i className="fa-solid fa-bed text-cyan-400" />
                      <span>Gecelik Uyku Süresine Göre Risk</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      6 saat ve altı uyuyanlarda risk %43 iken, 8 saat üstünde %10’a geriliyor.
                    </p>
                  </div>
                  <div className="grid grid-cols-4 gap-3 items-end h-44 pt-4">
                    {DEPRESSION_PROJECT_DATA.sleepRiskBuckets.map((bucket) => (
                      <div key={bucket.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                        <span
                          className={`text-xs font-mono font-bold ${
                            bucket.rate >= 40
                              ? 'text-rose-400'
                              : bucket.rate >= 25
                                ? 'text-amber-300'
                                : 'text-emerald-400'
                          }`}
                        >
                          {bucket.rateLabel}
                        </span>
                        <div className="w-full max-w-[54px] flex-1 flex items-end bg-white/[0.04] rounded-t-lg overflow-hidden border border-white/5">
                          <div
                            className={`w-full rounded-t-lg transition-all ${
                              bucket.rate >= 40
                                ? 'bg-gradient-to-t from-rose-600 to-rose-400'
                                : bucket.rate >= 25
                                  ? 'bg-gradient-to-t from-amber-600 to-amber-400'
                                  : 'bg-gradient-to-t from-emerald-600 to-cyan-400'
                            }`}
                            style={{ height: `${(bucket.rate / 50) * 100}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-slate-300 text-center">
                          {bucket.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-4">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <i className="fa-solid fa-arrows-left-right text-cyan-400" />
                    <span>Hangi Etken Riski Ne Yönde Etkiliyor?</span>
                  </h4>
                  <div className="space-y-3.5">
                    {DEPRESSION_PROJECT_DATA.correlations.map((item) => {
                      const isNeg = item.value < 0;
                      const barPct = Math.abs(item.value) * 100 * 1.6;
                      return (
                        <div key={item.label} className="space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                            <span className="text-white font-semibold">{item.label}</span>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full border ${
                                  isNeg
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                                    : 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                                }`}
                              >
                                {isNeg ? '↓ Düştükçe risk büyür' : '↑ Arttıkça risk büyür'}
                              </span>
                              <span className={isNeg ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                                {item.valueLabel}
                              </span>
                            </div>
                          </div>
                          <div className="relative h-4 rounded bg-black/50 border border-white/10 flex items-center">
                            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/30 z-10" />
                            {isNeg ? (
                              <div
                                className="absolute right-1/2 h-2.5 rounded-l bg-emerald-400"
                                style={{ width: `${Math.min(50, barPct / 2)}%` }}
                              />
                            ) : (
                              <div
                                className="absolute left-1/2 h-2.5 rounded-r bg-rose-400"
                                style={{ width: `${Math.min(50, barPct / 2)}%` }}
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5 p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <i className="fa-solid fa-users-viewfinder text-[#b829ea]" />
                      <span>Grup Ortalamaları (Stres & Kaygı)</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Riskli ve risksiz gruplar arasındaki puan farkı (1–10 ölçeği).
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/35 space-y-2 text-center">
                      <span className="text-[11px] font-mono font-bold text-rose-300 block">
                        Riskli Grup (%25)
                      </span>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Stres Ort.</span>
                        <strong className="text-xl font-mono text-white">
                          {DEPRESSION_PROJECT_DATA.groupMeans.risky.stress}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Kaygı Ort.</span>
                        <strong className="text-xl font-mono text-white">
                          {DEPRESSION_PROJECT_DATA.groupMeans.risky.anxiety}
                        </strong>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 space-y-2 text-center">
                      <span className="text-[11px] font-mono font-bold text-emerald-300 block">
                        Risksiz Grup (%75)
                      </span>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Stres Ort.</span>
                        <strong className="text-xl font-mono text-white">
                          {DEPRESSION_PROJECT_DATA.groupMeans.nonRisky.stress}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Kaygı Ort.</span>
                        <strong className="text-xl font-mono text-white">
                          {DEPRESSION_PROJECT_DATA.groupMeans.nonRisky.anxiety}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 border-t border-white/10 pt-2.5 leading-relaxed m-0">
                    Riskli grupta ortalama stres <strong className="text-white">6,5</strong> / kaygı{' '}
                    <strong className="text-white">6,7</strong>; risksiz grupta her ikisi de{' '}
                    <strong className="text-white">5,0</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: INTERACTIVE SIMULATOR */}
          {activeTab === 'simulator' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    <i className="fa-solid fa-wave-square text-cyan-400" />
                    <span>Lojistik Regresyon Risk Skorlayıcı</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Etkenlerin korelasyon ağırlık sırasına göre anlık risk olasılığı (%0–100) hesaplanır.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      applyProfile({
                        social: 2.0,
                        sleep: 8.5,
                        stress: 3,
                        anxiety: 3,
                        comp: 2,
                        bully: false,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 hover:bg-emerald-500/25 cursor-pointer transition-colors"
                  >
                    Dengeli Profil
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyProfile({
                        social: 5.0,
                        sleep: 6.5,
                        stress: 6,
                        anxiety: 6,
                        comp: 6,
                        bully: false,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-amber-500/15 text-amber-300 border border-amber-500/35 hover:bg-amber-500/25 cursor-pointer transition-colors"
                  >
                    Sınırda Profil
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyProfile({
                        social: 8.0,
                        sleep: 4.5,
                        stress: 8,
                        anxiety: 9,
                        comp: 8,
                        bully: true,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-rose-500/15 text-rose-300 border border-rose-500/40 hover:bg-rose-500/25 cursor-pointer transition-colors"
                  >
                    Yüksek Risk Profili
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <div className="lg:col-span-7 p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <label htmlFor="dep-social" className="text-white font-semibold">
                          Günlük Sosyal Medya
                        </label>
                        <span className="text-cyan-300 font-bold">
                          {socialMediaHours.toFixed(1).replace('.', ',')} saat
                        </span>
                      </div>
                      <input
                        id="dep-social"
                        type="range"
                        min={0.5}
                        max={10}
                        step={0.5}
                        value={socialMediaHours}
                        onChange={(e) => setSocialMediaHours(Number(e.target.value))}
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] font-mono text-slate-500">
                        <span>0,5 saat</span>
                        <span>10 saat</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <label htmlFor="dep-sleep" className="text-white font-semibold">
                          Gecelik Uyku
                        </label>
                        <span className="text-emerald-300 font-bold">
                          {sleepHours.toFixed(1).replace('.', ',')} saat
                        </span>
                      </div>
                      <input
                        id="dep-sleep"
                        type="range"
                        min={3.5}
                        max={10}
                        step={0.5}
                        value={sleepHours}
                        onChange={(e) => setSleepHours(Number(e.target.value))}
                        className="w-full accent-emerald-400 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] font-mono text-slate-500">
                        <span>3,5 saat</span>
                        <span>10 saat</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <label htmlFor="dep-stress" className="text-white font-semibold">
                          Stres Puanı
                        </label>
                        <span className="text-rose-300 font-bold">{stress} / 10</span>
                      </div>
                      <input
                        id="dep-stress"
                        type="range"
                        min={1}
                        max={10}
                        step={1}
                        value={stress}
                        onChange={(e) => setStress(Number(e.target.value))}
                        className="w-full accent-rose-400 cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <label htmlFor="dep-anxiety" className="text-white font-semibold">
                          Kaygı Puanı
                        </label>
                        <span className="text-rose-300 font-bold">{anxiety} / 10</span>
                      </div>
                      <input
                        id="dep-anxiety"
                        type="range"
                        min={1}
                        max={10}
                        step={1}
                        value={anxiety}
                        onChange={(e) => setAnxiety(Number(e.target.value))}
                        className="w-full accent-rose-400 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#b829ea]/10 border border-[#b829ea]/35 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-slate-200">
                      Otomatik Hesaplanan:{' '}
                      <strong className="text-[#e0aaff]">Toplam Psikolojik Yük</strong> (Stres + Kaygı)
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#b829ea]/25 text-white font-bold">
                      {psychLoad} / 20
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <label htmlFor="dep-comp" className="text-white font-semibold">
                          Sosyal Karşılaştırma
                        </label>
                        <span className="text-amber-300 font-bold">{socialComparison} / 10</span>
                      </div>
                      <input
                        id="dep-comp"
                        type="range"
                        min={1}
                        max={10}
                        step={1}
                        value={socialComparison}
                        onChange={(e) => setSocialComparison(Number(e.target.value))}
                        className="w-full accent-amber-400 cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-xs font-mono text-white font-semibold block">
                        Siber Zorbalık Maruziyeti
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          aria-pressed={!cyberbullying}
                          onClick={() => setCyberbullying(false)}
                          className={`py-2 px-3 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                            !cyberbullying
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                              : 'bg-white/[0.04] text-slate-400 border-white/10 hover:text-white'
                          }`}
                        >
                          Yok
                        </button>
                        <button
                          type="button"
                          aria-pressed={cyberbullying}
                          onClick={() => setCyberbullying(true)}
                          className={`py-2 px-3 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                            cyberbullying
                              ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                              : 'bg-white/[0.04] text-slate-400 border-white/10 hover:text-white'
                          }`}
                        >
                          Var
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 p-4 sm:p-5 rounded-xl bg-[#140f26]/70 border border-white/10 flex flex-col justify-between gap-4">
                  <div className={`p-4 rounded-xl border space-y-2 ${riskMeta.boxClass}`}>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-200 font-bold">Tahmini Risk Olasılığı</span>
                      <span className={`font-bold ${riskMeta.colorClass}`}>{riskMeta.tier}</span>
                    </div>
                    <div className={`text-4xl font-extrabold font-mono ${riskMeta.colorClass}`}>
                      %{probabilityPct.toFixed(1).replace('.', ',')}
                    </div>
                    <p className="text-xs text-slate-200 leading-snug m-0">{riskMeta.summary}</p>
                    <div className="h-3 rounded-full bg-black/50 overflow-hidden border border-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${riskMeta.barClass}`}
                        style={{ width: `${probabilityPct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-300/80">
                      <span>%0</span>
                      <span>%35</span>
                      <span>%65</span>
                      <span>%100</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[11px] font-mono text-slate-300 font-bold block">
                      Etken Katkı Sıralaması (Log-Odds)
                    </span>
                    {contributions.map((c) => {
                      const isUp = c.value >= 0;
                      const widthPct = Math.min(100, (Math.abs(c.value) / 3.2) * 100);
                      return (
                        <div key={c.label} className="space-y-1">
                          <div className="flex justify-between text-[10px] font-mono">
                            <span className="text-slate-300 truncate pr-2">
                              {c.label} <span className="text-slate-500">({c.corr})</span>
                            </span>
                            <span className={isUp ? 'text-rose-300 font-bold' : 'text-emerald-300 font-bold'}>
                              {isUp ? '+' : ''}
                              {c.value.toFixed(2).replace('.', ',')}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${isUp ? 'bg-rose-400' : 'bg-emerald-400'}`}
                              style={{ width: `${widthPct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                    <p className="text-[10px] text-slate-400 pt-1.5 leading-snug m-0">
                      Not: Siber Zorbalık ikili (0/1) anahtar olduğu için tek adımda etki eder; Sosyal Karşılaştırma (1–10) ise puan arttıkça kademeli katkı verir.
                    </p>
                  </div>
                </div>
              </div>

              {/* Mandatory Simulator Disclaimer Footer */}
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-center text-xs font-mono font-semibold text-amber-200 flex items-center justify-center gap-2">
                <i className="fa-solid fa-triangle-exclamation text-amber-400" />
                <span>Simüle veri tabanlı eğitim amaçlı demo — tıbbi tanı aracı değildir.</span>
              </div>
            </div>
          )}
        </div>
      </ProjectDetailModal>
    </>
  );
};
