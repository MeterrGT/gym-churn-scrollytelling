'use client';

import React, { useMemo, useState } from 'react';
import { RUL_PROJECT_DATA } from '@/data/mlProjects';
import { ProjectDetailModal } from './ProjectDetailModal';

type TabKey = 'overview' | 'models' | 'findings' | 'simulator';

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'overview', label: 'Genel Bakış', icon: 'fa-solid fa-chart-pie' },
  { key: 'models', label: 'Model Karşılaştırma', icon: 'fa-solid fa-scale-balanced' },
  { key: 'findings', label: 'Bulgular & Korelasyonlar', icon: 'fa-solid fa-wave-square' },
  { key: 'simulator', label: 'İnteraktif Simülatör', icon: 'fa-solid fa-sliders' },
];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function calculateEstimatedRul(sensor11: number, sensor4: number, sensor12: number) {
  const n11 = clamp((sensor11 - 47.0) / (48.4 - 47.0), 0, 1);
  const n4 = clamp((sensor4 - 1395) / (1435 - 1395), 0, 1);
  const n12 = clamp((523.0 - sensor12) / (523.0 - 519.5), 0, 1);
  const degradation = 0.6 * n11 + 0.25 * n4 + 0.15 * n12;
  return {
    estimatedRul: Math.round(clamp(125 * (1 - degradation), 0, 125)),
    n11,
    n4,
    n12,
  };
}

export const RulPredictiveCard: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [sensor11, setSensor11] = useState(RUL_PROJECT_DATA.simulatorDefaults.sensor11.initial);
  const [sensor4, setSensor4] = useState(RUL_PROJECT_DATA.simulatorDefaults.sensor4.initial);
  const [sensor12, setSensor12] = useState(RUL_PROJECT_DATA.simulatorDefaults.sensor12.initial);

  const openModalOnTab = (tab: TabKey) => {
    setActiveTab(tab);
    setIsModalOpen(true);
  };

  const { estimatedRul, n11, n4, n12 } = useMemo(
    () => calculateEstimatedRul(sensor11, sensor4, sensor12),
    [sensor11, sensor4, sensor12]
  );

  const statusMeta = useMemo(() => {
    if (estimatedRul < 30) {
      return {
        label: 'KRİTİK: BAKIM ALARMI (RUL < 30)',
        sublabel: 'Acil bakım planlaması ve motor denetimi önerilir.',
        badgeClass:
          'bg-rose-500/20 text-rose-300 border-rose-500/60 shadow-[0_0_20px_rgba(244,63,94,0.35)]',
        barColor: 'bg-rose-500',
        textColor: 'text-rose-400',
        icon: 'fa-solid fa-triangle-exclamation',
        pulse: true,
      };
    }
    if (estimatedRul <= 70) {
      return {
        label: 'İzleme / Aşınma Başlangıcı',
        sublabel: 'Aşınma sinyalleri belirginleşiyor; yakın izleme önerilir.',
        badgeClass:
          'bg-amber-500/15 text-amber-300 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.2)]',
        barColor: 'bg-amber-400',
        textColor: 'text-amber-300',
        icon: 'fa-solid fa-eye',
        pulse: false,
      };
    }
    return {
      label: 'Sağlıklı Çalışma',
      sublabel: 'Sensör değerleri nominal operasyon aralığında seyrediyor.',
      badgeClass:
        'bg-emerald-500/15 text-emerald-300 border-emerald-500/45 shadow-[0_0_15px_rgba(16,185,129,0.2)]',
      barColor: 'bg-emerald-400',
      textColor: 'text-emerald-400',
      icon: 'fa-solid fa-circle-check',
      pulse: false,
    };
  }, [estimatedRul]);

  // SVG chart coordinates for representative Test Engine #81 trajectory
  const chartW = 640;
  const chartH = 260;
  const padL = 52;
  const padR = 24;
  const padT = 20;
  const padB = 42;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const maxCycle = 240;
  const maxRul = 135;

  const toX = (cycle: number) => padL + (cycle / maxCycle) * innerW;
  const toY = (rul: number) => padT + ((maxRul - rul) / maxRul) * innerH;

  const actualPolyline = RUL_PROJECT_DATA.engine81Trajectory
    .map((p) => `${toX(p.cycle).toFixed(1)},${toY(p.actualRul).toFixed(1)}`)
    .join(' ');
  const predictedPolyline = RUL_PROJECT_DATA.engine81Trajectory
    .map((p) => `${toX(p.cycle).toFixed(1)},${toY(p.predictedRul).toFixed(1)}`)
    .join(' ');

  const alarmY = toY(30);
  const simulatedY = toY(estimatedRul);

  const applyPreset = (s11: number, s4: number, s12: number) => {
    setSensor11(s11);
    setSensor4(s4);
    setSensor12(s12);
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
              <span>Kestirimci Bakım</span>
            </div>
            <span className="academic-note text-[11px] font-mono text-slate-400 truncate">
              <i className="fa-solid fa-graduation-cap text-[#b829ea] mr-1" /> AR-GE Projesi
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
                {RUL_PROJECT_DATA.title}
              </h3>
              <span className="project-subheading block text-xs font-mono text-[#b829ea] font-semibold">
                (NASA C-MAPSS FD001 • Otomatik Arıza Alarm Sistemi)
              </span>
            </div>

            <p className="project-text text-xs sm:text-sm text-slate-300 leading-relaxed">
              Jet motoru sensör verilerinden arızayı önceden tahmin edip{' '}
              <strong className="text-white">30 döngü kala otomatik bakım alarmı</strong> üreten
              kestirimci bakım sistemi. Plansız duruşları ve gereksiz erken parça değişimlerini
              azaltmayı hedefler.
            </p>

            {/* 3 Clear Plain-Language Summary Metrics */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
                <strong className="block text-sm font-mono font-extrabold text-white">
                  100 Jet Motoru
                </strong>
                <span className="text-[10px] text-slate-400 leading-tight block mt-0.5">
                  NASA veri seti
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-emerald-500/25">
                <strong className="block text-sm font-mono font-extrabold text-emerald-400">
                  %78,8 Başarı
                </strong>
                <span className="text-[10px] text-slate-400 leading-tight block mt-0.5">
                  Açıklama gücü (R²)
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-white/[0.03] border border-rose-500/25">
                <strong className="block text-sm font-mono font-extrabold text-[#e0aaff]">
                  ±14 Döngü Hata
                </strong>
                <span className="text-[10px] text-slate-400 leading-tight block mt-0.5">
                  MAE · 30&apos;da alarm
                </span>
              </div>
            </div>

            {/* Tools Tags */}
            <div className="project-tools">
              <div className="tools-tags flex flex-wrap gap-1.5">
                {RUL_PROJECT_DATA.tools.map((tool) => (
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
                <i className="fa-solid fa-gauge-high text-[#b829ea]" />
                <span>Canlı RUL & Bakım Alarmı Paneli</span>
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
            <i className="fa-solid fa-sliders" />
            <span>Simülatörü Dene</span>
            <i className="fa-solid fa-arrow-right text-[10px]" />
          </button>
        </div>
      </article>

      {/* ================================================================
          FULL INTERACTIVE MODAL (All 4 Tabs + Plain-Language Annotations)
         ================================================================ */}
      <ProjectDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={RUL_PROJECT_DATA.title}
        subtitle={RUL_PROJECT_DATA.context}
        badge={RUL_PROJECT_DATA.badge}
        accent="purple"
      >
        <div className="space-y-5">
          {/* Modal Tab Bar */}
          <div
            role="tablist"
            aria-label="RUL Kestirimci Bakım Proje Sekmeleri"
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
                      ? 'bg-[#b829ea]/25 text-white border-[#b829ea] shadow-[0_0_14px_rgba(184,41,234,0.3)]'
                      : isSim
                        ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/35 hover:bg-emerald-500/20'
                        : 'bg-white/[0.04] text-slate-300 border-white/10 hover:text-white hover:border-[#b829ea]/50'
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
              <div className="p-4 sm:p-5 rounded-xl bg-[#b829ea]/10 border border-[#b829ea]/35 flex items-start gap-3">
                <i className="fa-solid fa-lightbulb text-[#e0aaff] text-base mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#e0aaff] block">
                    Kısaca Ne Yapar?
                  </span>
                  <p className="text-xs sm:text-sm text-slate-100 leading-relaxed m-0">
                    Bir aracın motoru bozulmadan önce gösterge panelinin sizi uyarması gibi; bu sistem{' '}
                    <strong className="text-white">100 jet motorunun</strong> sensör verilerini okuyarak arızaya kaç uçuş kaldığını önceden tahmin eder ve{' '}
                    <strong className="text-white">son 30 uçuşa</strong> girildiğinde bakım alarmı verir.
                  </p>
                </div>
              </div>

              {/* Plain-Turkish KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-[#140f26]/70 border border-white/10">
                  <span className="text-xs font-semibold text-slate-200 block mb-1">
                    İncelenen Veri
                  </span>
                  <div className="text-2xl font-extrabold text-white font-mono">
                    {RUL_PROJECT_DATA.dataset.engines} Motor
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1.5 block">
                    {RUL_PROJECT_DATA.dataset.cycles} uçuş · {RUL_PROJECT_DATA.dataset.activeSensors} aktif sensör
                  </span>
                </div>

                <div
                  className="p-4 rounded-xl bg-[#140f26]/70 border border-emerald-500/30"
                  title="R² skoru, modelin verideki değişimi ne kadar iyi açıkladığını gösterir."
                >
                  <span className="text-xs font-semibold text-emerald-300 block mb-1">
                    Tahmin Başarısı: %78,8
                  </span>
                  <div className="text-2xl font-extrabold text-emerald-400 font-mono">
                    %78,8
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1.5 block">
                    R² skoru (0,788)
                  </span>
                </div>

                <div
                  className="p-4 rounded-xl bg-[#140f26]/70 border border-[#b829ea]/35"
                  title="MAE, tahminin gerçek kalan ömürden ortalama kaç uçuş saptığını gösterir."
                >
                  <span className="text-xs font-semibold text-[#e0aaff] block mb-1">
                    Ortalama Sapma: ±14 Uçuş
                  </span>
                  <div className="text-2xl font-extrabold text-[#c77dff] font-mono">
                    ±14,14
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1.5 block">
                    MAE — gerçek ömürden hata payı
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#140f26]/70 border border-rose-500/30">
                  <span className="text-xs font-semibold text-rose-300 block mb-1">
                    Otomatik Bakım Alarmı
                  </span>
                  <div className="text-2xl font-extrabold text-rose-400 font-mono">
                    &lt; 30 Uçuş
                  </div>
                  <span className="text-[11px] text-slate-400 mt-1.5 block">
                    RUL &lt; 30 eşiği · 125 uçuş üst sınırı
                  </span>
                </div>
              </div>

              {/* Clean Bulleted Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <i className="fa-solid fa-filter text-[#b829ea]" />
                    <span>Veri Nasıl Hazırlandı?</span>
                  </h4>
                  <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed list-disc list-inside">
                    <li>
                      <strong className="text-white">Temiz NASA verisi:</strong> Eksik değer{' '}
                      <span className="font-mono text-emerald-400">0</span>, kopya satır{' '}
                      <span className="font-mono text-emerald-400">0</span> (FD001, 26 sütun).
                    </li>
                    <li>
                      <strong className="text-white">Gereksiz sensörler elendi:</strong> Hiç değişmeyen{' '}
                      <span className="font-mono text-[#c77dff]">7</span> sabit sütun çıkarıldı,{' '}
                      <span className="font-mono text-[#c77dff]">15 aktif sensör</span> kaldı.
                    </li>
                    <li>
                      <strong className="text-white">Ömür sınırı:</strong> Erken uçuşlarda yıpranma olmadığı için kalan ömür{' '}
                      <span className="font-mono text-white">125 uçuşta</span> üst sınırlandı.
                    </li>
                  </ul>
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <i className="fa-solid fa-shield-halved text-emerald-400" />
                    <span>Adil Test (Motor Bazlı Ayrım)</span>
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Modelin ezber yapmaması için eğitim ve test motorları tamamen ayrıldı:
                  </p>
                  <div className="w-full h-8 rounded-lg overflow-hidden flex border border-white/10 font-mono text-[11px] font-bold">
                    <div
                      className="bg-[#b829ea]/70 text-white flex items-center justify-center px-2 truncate"
                      style={{ width: `${RUL_PROJECT_DATA.split.trainPct}%` }}
                    >
                      Eğitim: 80 Motor ({RUL_PROJECT_DATA.split.trainPctLabel})
                    </div>
                    <div
                      className="bg-cyan-500/60 text-white flex items-center justify-center px-2 truncate"
                      style={{ width: `${RUL_PROJECT_DATA.split.testPct}%` }}
                    >
                      Test: 20
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2 text-[11px] font-mono text-slate-400">
                    <span>
                      <span className="inline-block w-2 h-2 rounded-sm bg-[#b829ea]/70 mr-1.5" />
                      {RUL_PROJECT_DATA.split.trainEngines} · {RUL_PROJECT_DATA.split.trainRows}
                    </span>
                    <span>
                      <span className="inline-block w-2 h-2 rounded-sm bg-cyan-500/60 mr-1.5" />
                      {RUL_PROJECT_DATA.split.testEngines} · {RUL_PROJECT_DATA.split.testRows}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs">
                <i className="fa-solid fa-compass text-amber-400 text-base mt-0.5 shrink-0" />
                <div className="space-y-1 text-slate-200 leading-relaxed">
                  <p className="m-0">
                    <strong className="text-amber-300">Sınırlılık:</strong>{' '}
                    {RUL_PROJECT_DATA.limitations}
                  </p>
                  <p className="m-0">
                    <strong className="text-emerald-300">Sonraki Adım:</strong>{' '}
                    {RUL_PROJECT_DATA.nextSteps}
                  </p>
                </div>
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
                  Random Forest modeli, klasik doğrusal modele göre hata payını{' '}
                  <strong className="text-white">%18 azaltarak</strong> en başarılı sonucu verdi.
                </p>
              </div>

              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full text-left text-xs border-collapse min-w-[600px]">
                  <thead className="bg-[#140f26]/90 text-slate-200 text-xs">
                    <tr>
                      <th className="py-3.5 px-4 border-b border-white/10">Model</th>
                      <th className="py-3.5 px-4 border-b border-white/10">Ayar / Not</th>
                      <th
                        className="py-3.5 px-4 border-b border-white/10"
                        title="R² skoru: Modelin verideki değişimi açıklama oranı"
                      >
                        <span className="font-bold text-white block">Tahmin Başarısı</span>
                        <span className="text-[10px] font-mono font-normal text-slate-400">
                          R² skoru
                        </span>
                      </th>
                      <th
                        className="py-3.5 px-4 border-b border-white/10"
                        title="MAE: Gerçek kalan ömürden ortalama uçuş sapması (düşük daha iyi)"
                      >
                        <span className="font-bold text-white block">Ortalama Sapma</span>
                        <span className="text-[10px] font-mono font-normal text-slate-400">
                          MAE — hata payı
                        </span>
                      </th>
                      <th className="py-3.5 px-4 border-b border-white/10">Sonuç</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {RUL_PROJECT_DATA.models.map((m) => (
                      <tr
                        key={m.id}
                        className={m.isBest ? 'bg-emerald-500/10' : 'bg-white/[0.02]'}
                      >
                        <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span>{m.name}</span>
                            {m.isBest && (
                              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/45 font-bold">
                                En İyi Model
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-300">
                          {m.params}
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          <span className="font-bold text-emerald-300 block">
                            %{(m.r2 * 100).toFixed(1).replace('.', ',')}
                          </span>
                          <span className="text-[10px] text-slate-400">R² = {m.r2Label}</span>
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          <span className="font-bold text-white block">±{m.maeLabel}</span>
                          <span className="text-[10px] text-slate-400">Ortalama hata</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">{m.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">Tahmin Başarısı (R² Skoru)</span>
                    <span className="font-mono text-[11px] text-slate-400">Yüksek daha iyi</span>
                  </div>
                  {RUL_PROJECT_DATA.models.map((m) => (
                    <div key={`r2-${m.id}`} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-300">{m.name}</span>
                        <span className={m.isBest ? 'text-emerald-400 font-bold' : 'text-slate-300'}>
                          %{(m.r2 * 100).toFixed(1).replace('.', ',')} ({m.r2Label})
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            m.isBest ? 'bg-gradient-to-r from-[#b829ea] to-emerald-400' : 'bg-slate-500'
                          }`}
                          style={{ width: `${m.r2 * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">Ortalama Sapma (MAE — Uçuş)</span>
                    <span className="font-mono text-[11px] text-slate-400">Düşük daha iyi</span>
                  </div>
                  {RUL_PROJECT_DATA.models.map((m) => (
                    <div key={`mae-${m.id}`} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-300">{m.name}</span>
                        <span className={m.isBest ? 'text-emerald-400 font-bold' : 'text-amber-300'}>
                          ±{m.maeLabel}
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${m.isBest ? 'bg-emerald-400' : 'bg-amber-400/80'}`}
                          style={{ width: `${(m.mae / 20) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SENSOR FINDINGS & CORRELATIONS */}
          {activeTab === 'findings' && (
            <div className="space-y-6">
              {/* Single-Sentence Takeaway Banner */}
              <div className="p-4 rounded-xl bg-[#b829ea]/10 border border-[#b829ea]/35 flex items-start gap-3 text-xs sm:text-sm text-slate-100">
                <i className="fa-solid fa-bullseye text-[#c77dff] text-base mt-0.5 shrink-0" />
                <p className="m-0 leading-relaxed">
                  <strong className="text-[#e0aaff] mr-1">Tek Cümlede Sonuç:</strong>
                  15 aktif sensör arasında motorun yıpranmasını en güçlü haber veren gösterge tek başına{' '}
                  <strong className="text-white">%61,1 etkiyle</strong>{' '}
                  <code className="text-[#e0aaff] bg-[#b829ea]/20 px-1.5 py-0.5 rounded">sensor_11</code> oldu.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <i className="fa-solid fa-arrows-left-right text-[#b829ea]" />
                      <span>Kalan Ömür ile En Güçlü Sensör İlişkileri</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Kırmızı barlar yükseldikçe, yeşil barlar düştükçe motorun arızaya yaklaştığını gösterir.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {RUL_PROJECT_DATA.correlations.map((item) => {
                      const isNegative = item.value < 0;
                      const pct = Math.abs(item.value) * 100;
                      return (
                        <div key={item.label} className="space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                            <span className="text-white font-semibold">{item.label}</span>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full border ${
                                  isNegative
                                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                                    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                                }`}
                              >
                                {isNegative ? '↑ Yükseldikçe risk büyür' : '↓ Düştükçe risk büyür'}
                              </span>
                              <span className={isNegative ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                                {item.valueLabel}
                              </span>
                            </div>
                          </div>
                          <div className="relative h-5 rounded-md bg-black/50 border border-white/10 flex items-center">
                            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/30 z-10" />
                            {isNegative ? (
                              <div
                                className="absolute right-1/2 h-3 rounded-l bg-gradient-to-l from-rose-500 to-rose-400/70"
                                style={{ width: `${pct / 2}%` }}
                              />
                            ) : (
                              <div
                                className="absolute left-1/2 h-3 rounded-r bg-gradient-to-r from-emerald-500 to-cyan-400/80"
                                style={{ width: `${pct / 2}%` }}
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-white/10">
                    <span>-1,0 (Ters yönlü)</span>
                    <span>0,0</span>
                    <span>+1,0 (Doğru yönlü)</span>
                  </div>
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <i className="fa-solid fa-ranking-star text-emerald-400" />
                      <span>Model Kararında Sensörlerin Ağırlığı</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Random Forest Özellik Önemi: Benzer bilgi veren sensörler ağırlığı paylaşır.
                    </p>
                  </div>

                  <div className="w-full h-9 rounded-lg overflow-hidden flex border border-white/10 font-mono text-[11px] font-bold">
                    <div
                      className="bg-[#b829ea] text-white flex items-center justify-center"
                      style={{ width: '61.1%' }}
                      title="sensor_11: %61,1"
                    >
                      sensor_11 (%61,1)
                    </div>
                    <div
                      className="bg-cyan-500 text-slate-950 flex items-center justify-center"
                      style={{ width: '4.2%' }}
                      title="sensor_12: %4,2"
                    />
                    <div
                      className="bg-slate-600/80 text-white flex items-center justify-center"
                      style={{ width: '34.7%' }}
                      title="Diğer 13 aktif sensör: %34,7"
                    >
                      Diğer 13 (%34,7)
                    </div>
                  </div>

                  <div className="space-y-3">
                    {RUL_PROJECT_DATA.featureImportance.map((feat) => {
                      const barClass =
                        feat.accent === 'purple'
                          ? 'bg-[#b829ea]'
                          : feat.accent === 'cyan'
                            ? 'bg-cyan-400'
                            : 'bg-slate-500';
                      const textClass =
                        feat.accent === 'purple'
                          ? 'text-[#c77dff]'
                          : feat.accent === 'cyan'
                            ? 'text-cyan-300'
                            : 'text-slate-300';
                      return (
                        <div
                          key={feat.label}
                          className="p-3.5 rounded-lg bg-black/40 border border-white/10 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="text-white font-bold">{feat.label}</span>
                            <span className={`font-bold ${textClass}`}>{feat.valueLabel}</span>
                          </div>
                          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                            <div className={`h-full rounded-full ${barClass}`} style={{ width: `${feat.value}%` }} />
                          </div>
                          <p className="text-[11px] text-slate-400 leading-relaxed m-0">{feat.note}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: INTERACTIVE SIMULATOR */}
          {activeTab === 'simulator' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    <i className="fa-solid fa-gauge-high text-[#b829ea]" />
                    <span>Canlı RUL & Bakım Alarmı Paneli</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    3 ana sensör göstergesini kaydırarak motorun tahmini kalan ömrünü (0–125 uçuş) ve bakım alarmını test edin.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyPreset(47.2, 1400, 522.4)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 hover:bg-emerald-500/25 cursor-pointer transition-colors"
                  >
                    Sağlıklı Motor
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset(47.8, 1418, 521.0)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-amber-500/15 text-amber-300 border border-amber-500/35 hover:bg-amber-500/25 cursor-pointer transition-colors"
                  >
                    Aşınma Başlangıcı
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset(48.22, 1429, 519.9)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-rose-500/15 text-rose-300 border border-rose-500/40 hover:bg-rose-500/25 cursor-pointer transition-colors"
                  >
                    Kritik Arıza Öncesi
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Sliders with plain-Turkish descriptions */}
                <div className="lg:col-span-5 p-4 sm:p-5 rounded-xl bg-white/[0.03] border border-white/10 space-y-5 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-start gap-2 text-xs">
                        <label htmlFor="rul-sensor-11" className="text-white font-bold leading-snug">
                          sensor_11 — Ana Aşınma Göstergesi
                          <span className="block text-[10px] font-normal text-rose-300">
                            Yükseldikçe ömür azalır (r = -0,78 · %61,1 etki)
                          </span>
                        </label>
                        <span className="text-[#c77dff] font-mono font-bold shrink-0">{sensor11.toFixed(2)}</span>
                      </div>
                      <input
                        id="rul-sensor-11"
                        type="range"
                        min={47.0}
                        max={48.4}
                        step={0.02}
                        value={sensor11}
                        onChange={(e) => setSensor11(Number(e.target.value))}
                        className="w-full accent-[#b829ea] cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] font-mono text-slate-500">
                        <span>47,0 (sağlıklı)</span>
                        <span>Aşınma: %{Math.round(n11 * 100)}</span>
                        <span>48,4 (kritik)</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-start gap-2 text-xs">
                        <label htmlFor="rul-sensor-4" className="text-white font-bold leading-snug">
                          sensor_4 — Termal/Çalışma Yükü
                          <span className="block text-[10px] font-normal text-rose-300">
                            Yükseldikçe ömür azalır (r = -0,76)
                          </span>
                        </label>
                        <span className="text-[#c77dff] font-mono font-bold shrink-0">{sensor4.toFixed(1)}</span>
                      </div>
                      <input
                        id="rul-sensor-4"
                        type="range"
                        min={1395}
                        max={1435}
                        step={0.5}
                        value={sensor4}
                        onChange={(e) => setSensor4(Number(e.target.value))}
                        className="w-full accent-[#b829ea] cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] font-mono text-slate-500">
                        <span>1395 (sağlıklı)</span>
                        <span>Aşınma: %{Math.round(n4 * 100)}</span>
                        <span>1435 (kritik)</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-start gap-2 text-xs">
                        <label htmlFor="rul-sensor-12" className="text-white font-bold leading-snug">
                          sensor_12 — Sağlık Göstergesi
                          <span className="block text-[10px] font-normal text-emerald-300">
                            Düştükçe ömür azalır (r = +0,75 · %4,2 etki)
                          </span>
                        </label>
                        <span className="text-cyan-300 font-mono font-bold shrink-0">{sensor12.toFixed(2)}</span>
                      </div>
                      <input
                        id="rul-sensor-12"
                        type="range"
                        min={519.5}
                        max={523.0}
                        step={0.05}
                        value={sensor12}
                        onChange={(e) => setSensor12(Number(e.target.value))}
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] font-mono text-slate-500">
                        <span>519,5 (kritik)</span>
                        <span>Aşınma: %{Math.round(n12 * 100)}</span>
                        <span>523,0 (sağlıklı)</span>
                      </div>
                    </div>
                  </div>

                  {/* Live Status Output */}
                  <div className={`p-4 rounded-xl border transition-all space-y-3 ${statusMeta.badgeClass}`}>
                    <div className="flex items-center gap-2 font-mono text-xs font-extrabold">
                      <i className={`${statusMeta.icon} ${statusMeta.pulse ? 'animate-pulse' : ''}`} />
                      <span>{statusMeta.label}</span>
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-mono text-slate-200">Tahmini RUL:</span>
                      <span className={`text-3xl font-extrabold font-mono ${statusMeta.textColor}`}>
                        {estimatedRul}{' '}
                        <span className="text-xs font-normal text-slate-300">/ 125 döngü</span>
                      </span>
                    </div>

                    <div className="relative h-3 rounded-full bg-black/50 overflow-visible border border-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${statusMeta.barColor}`}
                        style={{ width: `${(estimatedRul / 125) * 100}%` }}
                      />
                      <div
                        className="absolute -top-1 -bottom-1 w-0.5 bg-rose-400"
                        style={{ left: `${(30 / 125) * 100}%` }}
                        title="Kritik alarm eşiği: 30 döngü"
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-300/80">
                      <span>0</span>
                      <span className="text-rose-300 font-bold">30 (Alarm)</span>
                      <span>70</span>
                      <span>125 döngü</span>
                    </div>
                    <p className="text-[11px] text-slate-200/90 leading-snug">{statusMeta.sublabel}</p>
                  </div>
                </div>

                {/* Test Engine #81 SVG Trajectory Chart */}
                <div className="lg:col-span-7 p-4 sm:p-5 rounded-xl bg-[#140f26]/65 border border-white/10 flex flex-col justify-between gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h5 className="text-xs sm:text-sm font-bold text-white">
                        Test Motoru #81 — Arızaya Gidiş Grafiği (Temsili)
                      </h5>
                      <p className="text-[11px] text-slate-400">
                        125 döngü üst sınırı, Random Forest takip davranışı (MAE ≈ 14,14) ve 30 döngü kırmızı alarm eşiği.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono">
                      <span className="inline-flex items-center gap-1 text-[#c77dff]">
                        <span className="w-3 h-0.5 bg-[#c77dff] inline-block" /> Gerçek RUL
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <span className="w-3 h-0.5 bg-emerald-400 inline-block" /> RF Tahmini
                      </span>
                      <span className="inline-flex items-center gap-1 text-rose-400">
                        <span className="w-3 h-0.5 border-t border-dashed border-rose-400 inline-block" /> Alarm (30)
                      </span>
                    </div>
                  </div>

                  <div className="w-full overflow-x-auto">
                    <svg
                      viewBox={`0 0 ${chartW} ${chartH}`}
                      className="w-full h-auto min-w-[320px] select-none"
                      role="img"
                      aria-label="Test Motoru 81 gerçek RUL ve Random Forest tahmini grafiği"
                    >
                      <rect
                        x={padL}
                        y={alarmY}
                        width={innerW}
                        height={toY(0) - alarmY}
                        fill="rgba(244,63,94,0.12)"
                      />

                      {[0, 30, 60, 90, 125].map((tick) => {
                        const y = toY(tick);
                        const isAlarm = tick === 30;
                        return (
                          <g key={tick}>
                            <line
                              x1={padL}
                              y1={y}
                              x2={chartW - padR}
                              y2={y}
                              stroke={isAlarm ? '#fb7185' : 'rgba(255,255,255,0.1)'}
                              strokeWidth={isAlarm ? 1.6 : 1}
                              strokeDasharray={isAlarm ? '6 4' : '2 4'}
                            />
                            <text
                              x={padL - 8}
                              y={y + 4}
                              textAnchor="end"
                              fill={isAlarm ? '#fda4af' : '#94a3b8'}
                              fontSize="10"
                              fontFamily="monospace"
                            >
                              {tick}
                            </text>
                          </g>
                        );
                      })}

                      {[0, 60, 120, 180, 240].map((c) => {
                        const x = toX(c);
                        return (
                          <g key={c}>
                            <line
                              x1={x}
                              y1={padT}
                              x2={x}
                              y2={toY(0)}
                              stroke="rgba(255,255,255,0.06)"
                              strokeWidth={1}
                            />
                            <text
                              x={x}
                              y={toY(0) + 16}
                              textAnchor="middle"
                              fill="#94a3b8"
                              fontSize="10"
                              fontFamily="monospace"
                            >
                              {c}
                            </text>
                          </g>
                        );
                      })}

                      <line
                        x1={padL}
                        y1={padT}
                        x2={padL}
                        y2={toY(0)}
                        stroke="rgba(255,255,255,0.28)"
                        strokeWidth={1.2}
                      />
                      <line
                        x1={padL}
                        y1={toY(0)}
                        x2={chartW - padR}
                        y2={toY(0)}
                        stroke="rgba(255,255,255,0.28)"
                        strokeWidth={1.2}
                      />

                      <line
                        x1={padL}
                        y1={simulatedY}
                        x2={chartW - padR}
                        y2={simulatedY}
                        stroke={estimatedRul < 30 ? '#fb7185' : estimatedRul <= 70 ? '#fbbf24' : '#34d399'}
                        strokeWidth={1.4}
                        strokeDasharray="3 3"
                        opacity={0.75}
                      />
                      <g transform={`translate(${padL + 190}, ${Math.max(padT + 2, simulatedY - 18)})`}>
                        <rect
                          width={102}
                          height={16}
                          rx={4}
                          fill="#0d0d0d"
                          fillOpacity={0.9}
                          stroke={estimatedRul < 30 ? '#fb7185' : estimatedRul <= 70 ? '#fbbf24' : '#34d399'}
                          strokeWidth={0.8}
                        />
                        <text
                          x={51}
                          y={11.5}
                          textAnchor="middle"
                          fill={estimatedRul < 30 ? '#fda4af' : estimatedRul <= 70 ? '#fde68a' : '#6ee7b7'}
                          fontSize="10"
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          Simüle RUL: {estimatedRul}
                        </text>
                      </g>

                      <polyline
                        fill="none"
                        stroke="#c77dff"
                        strokeWidth={2.5}
                        points={actualPolyline}
                      />
                      <polyline
                        fill="none"
                        stroke="#34d399"
                        strokeWidth={2.2}
                        strokeLinejoin="round"
                        points={predictedPolyline}
                      />

                      <text
                        x={padL + 6}
                        y={alarmY - 5}
                        fill="#fda4af"
                        fontSize="10"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        Bakım Alarm Eşiği (RUL &lt; 30)
                      </text>

                      <text
                        x={padL + innerW / 2}
                        y={chartH - 6}
                        textAnchor="middle"
                        fill="#cbd5e1"
                        fontSize="11"
                        fontFamily="sans-serif"
                      >
                        Uçuş Döngüsü (Cycle)
                      </text>
                      <text
                        x={15}
                        y={padT + innerH / 2}
                        textAnchor="middle"
                        fill="#cbd5e1"
                        fontSize="11"
                        fontFamily="sans-serif"
                        transform={`rotate(-90 15 ${padT + innerH / 2})`}
                      >
                        Kalan Ömür (RUL)
                      </text>
                    </svg>
                  </div>

                  <p className="text-[11px] font-mono text-slate-400 border-t border-white/10 pt-2.5 m-0">
                    <i className="fa-solid fa-circle-info text-[#b829ea] mr-1.5" />
                    Bu panel, Python Random Forest modelinin 3 kritik sensör üzerinden tarayıcı içi eğitsel yaklaşımıdır. Ağırlıklar korelasyon yönü (sensor_11: -0,78, sensor_4: -0,76, sensor_12: +0,75) ve özellik önemi sırasına göre kurgulanmıştır.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </ProjectDetailModal>
    </>
  );
};
