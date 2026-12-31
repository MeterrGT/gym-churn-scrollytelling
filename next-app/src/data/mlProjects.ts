export interface CorrelationItem {
  label: string;
  codeLabel?: string;
  value: number;
  valueLabel: string;
  directionNote: string;
}

export interface RulModelMetric {
  id: string;
  name: string;
  params: string;
  r2: number;
  r2Label: string;
  mae: number;
  maeLabel: string;
  note: string;
  isBest: boolean;
}

export interface EngineTrajectoryPoint {
  cycle: number;
  actualRul: number;
  predictedRul: number;
}

export interface FeatureImportanceItem {
  label: string;
  value: number;
  valueLabel: string;
  note: string;
  accent: 'purple' | 'cyan' | 'slate';
}

export interface RiskBucketItem {
  label: string;
  rate: number;
  rateLabel: string;
}

export interface DepressionModelMetric {
  id: string;
  name: string;
  subtitle?: string;
  accuracy: string;
  precision: string;
  recall: string;
  recallNote?: string;
  f1: string;
  testRocAuc: number;
  testRocAucLabel: string;
  trainRocAucLabel?: string;
  overfitNote: string;
  isBest: boolean;
}

export const RUL_PROJECT_DATA = {
  id: 'nasa-cmapss-rul',
  badge: 'Kestirimci Bakım • NASA C-MAPSS FD001',
  context: 'AR-GE Dönem Sonu Projesi · Büyük Veri Analistliği (Metehan Gezer)',
  title: 'Sensör Verileriyle Kalan Faydalı Ömür (RUL) Tahmini',
  subtitle: '(Kestirimci Bakım & Otomatik Erken Arıza Alarm Sistemi)',
  problem:
    'Reaktif ("bozulana kadar bekle") ve periyodik ("zamanı gelince değiştir") bakım yaklaşımlarının yüksek maliyetlerini azaltmak; sensör verileriyle arızayı önceden tahmin ederek RUL < 30 döngü olduğunda otomatik bakım alarmı üreten kestirimci bakım sistemi kurmak.',
  dataset: {
    name: 'NASA C-MAPSS (FD001 alt seti)',
    engines: '100',
    cycles: '20.631',
    columns: '26',
    settingsAndSensors: '3 çalışma ayarı + 21 sensör',
    missingValues: '0',
    duplicateRows: '0',
    droppedConstantCols: '7',
    activeSensors: '15',
    rulCap: 125,
    alarmThreshold: 30,
  },
  split: {
    description:
      'Veri sızıntısını önlemek için rastgele bölme yerine motor bazlı bölme uygulandı.',
    trainEngines: 'İlk 80 motor',
    trainRows: '16.138 satır',
    trainPct: 78.2,
    trainPctLabel: '%78,2',
    testEngines: 'Son 20 motor',
    testRows: '4.493 satır',
    testPct: 21.8,
    testPctLabel: '%21,8',
  },
  correlations: [
    {
      label: 'sensor_11',
      value: -0.78,
      valueLabel: '-0,78',
      directionNote: 'Arızaya yaklaştıkça yükselir',
    },
    {
      label: 'sensor_4',
      value: -0.76,
      valueLabel: '-0,76',
      directionNote: 'Arızaya yaklaştıkça yükselir',
    },
    {
      label: 'sensor_12',
      value: 0.75,
      valueLabel: '+0,75',
      directionNote: 'Arızaya yaklaştıkça düşer',
    },
    {
      label: 'sensor_7',
      value: 0.73,
      valueLabel: '+0,73',
      directionNote: 'Arızaya yaklaştıkça düşer',
    },
    {
      label: 'sensor_15',
      value: -0.72,
      valueLabel: '-0,72',
      directionNote: 'Arızaya yaklaştıkça yükselir',
    },
  ] as CorrelationItem[],
  featureImportance: [
    {
      label: 'sensor_11',
      value: 61.1,
      valueLabel: '%61,1',
      note: 'Tek başına baskın ağırlıkta; arızaya yaklaştıkça belirgin yükselir.',
      accent: 'purple',
    },
    {
      label: 'sensor_12',
      value: 4.2,
      valueLabel: '%4,2',
      note: 'Korelasyonda ilk 3’te olmasına rağmen benzer bilgi taşıyan sensörler önemi paylaşıyor.',
      accent: 'cyan',
    },
    {
      label: 'Diğer 13 aktif sensör (toplam)',
      value: 34.7,
      valueLabel: '%34,7',
      note: 'Kalan aktif sensörlerin toplu ağaç bölünme katkısı.',
      accent: 'slate',
    },
  ] as FeatureImportanceItem[],
  models: [
    {
      id: 'random-forest',
      name: 'Random Forest',
      params: 'n_estimators=100, max_depth=12, random_state=42',
      r2: 0.788,
      r2Label: '0,788',
      mae: 14.14,
      maeLabel: '14,14 döngü',
      note: "Baseline'a göre MAE'de %18 azalma",
      isBest: true,
    },
    {
      id: 'linear-regression',
      name: 'Lineer Regresyon (Baseline)',
      params: 'Referans doğrusal regresyon modeli',
      r2: 0.736,
      r2Label: '0,736',
      mae: 17.25,
      maeLabel: '17,25 döngü',
      note: 'Karşılaştırma için temel çizgi',
      isBest: false,
    },
  ] as RulModelMetric[],
  limitations:
    'Tek alt set (FD001) ve 20 test motoru; zaman penceresi yok.',
  nextSteps:
    'FD002–FD004 alt setleri, kayan pencere + LSTM mimarisi ve maliyet bazlı alarm eşiği optimizasyonu.',
  tools: [
    { name: 'Python', icon: 'fa-brands fa-python' },
    { name: 'Pandas & NumPy', icon: 'fa-solid fa-table' },
    { name: 'Scikit-learn', icon: 'fa-solid fa-brain' },
    { name: 'Random Forest', icon: 'fa-solid fa-tree' },
    { name: 'NASA C-MAPSS', icon: 'fa-solid fa-plane-departure' },
  ],
  // Representative trajectory illustrating Test Engine #81 piecewise-linear RUL (capped at 125)
  // vs Random Forest tracking behavior and the 30-cycle red alarm threshold.
  engine81Trajectory: [
    { cycle: 0, actualRul: 125, predictedRul: 121 },
    { cycle: 15, actualRul: 125, predictedRul: 123 },
    { cycle: 30, actualRul: 125, predictedRul: 118 },
    { cycle: 45, actualRul: 125, predictedRul: 122 },
    { cycle: 60, actualRul: 125, predictedRul: 117 },
    { cycle: 75, actualRul: 125, predictedRul: 119 },
    { cycle: 90, actualRul: 125, predictedRul: 114 },
    { cycle: 105, actualRul: 125, predictedRul: 112 },
    { cycle: 115, actualRul: 125, predictedRul: 108 },
    { cycle: 130, actualRul: 110, predictedRul: 98 },
    { cycle: 145, actualRul: 95, predictedRul: 88 },
    { cycle: 160, actualRul: 80, predictedRul: 71 },
    { cycle: 175, actualRul: 65, predictedRul: 59 },
    { cycle: 190, actualRul: 50, predictedRul: 46 },
    { cycle: 205, actualRul: 35, predictedRul: 31 },
    { cycle: 210, actualRul: 30, predictedRul: 26 },
    { cycle: 225, actualRul: 15, predictedRul: 14 },
    { cycle: 240, actualRul: 0, predictedRul: 4 },
  ] as EngineTrajectoryPoint[],
  simulatorDefaults: {
    sensor11: { min: 47.0, max: 48.4, step: 0.02, initial: 47.45 },
    sensor4: { min: 1395, max: 1435, step: 0.5, initial: 1406 },
    sensor12: { min: 519.5, max: 523.0, step: 0.05, initial: 521.8 },
  },
};

export const DEPRESSION_PROJECT_DATA = {
  id: 'social-media-depression-risk',
  badge: 'Sınıflandırma • 10.000 Bireylik Simüle Veri',
  context:
    'Uygulamalı Veri Analizi · Dönem Sonu Proje Sergisi (Danışman: Öğr. Gör. Nur Erdem) · Manisa Celal Bayar Üniversitesi · Büyük Veri Analistliği (Metehan Gezer)',
  title: 'Sosyal Medya ve Depresyon Riski: Makine Öğrenmesi ile Analiz',
  subtitle: '(15–24 Yaş Simüle Veri Üzerinde Uçtan Uca Risk Sınıflandırma Hattı)',
  ethicalWarning:
    'Veri tamamen simüledir (gerçek kişi içermez, gerçek hayata genellenemez) ve uyarıların yaklaşık yarısı yanlış alarm olduğundan (Precision %50,6) kesinlikle tıbbi tanı aracı değildir.',
  simulatorFooterWarning:
    'Simüle veri tabanlı eğitim amaçlı demo — tanı aracı değildir.',
  motivation:
    'İlk gerçek veri setinde 1.200 kişiden yalnızca 31’i riskliydi (çok küçük ve dengesiz). Bu nedenle Python’da (NumPy, sabit seed=42) 15–24 yaş arası 10.000 sanal bireylik simüle veri üretilerek depresyon riskini tahmin eden uçtan uca bir makine öğrenmesi hattı kuruldu.',
  dataset: {
    rows: '10.000',
    columns: '15',
    riskRate: '%25',
    riskCount: '2.500',
    ageRange: '15–24 yaş',
    seed: 'seed=42',
    missingValues: '0',
    duplicateRows: '0',
    iqrNote: 'IQR aykırıları geçerli aralıkta olduğu için silinmedi.',
    droppedCols: ['Kisi_ID', 'Cinsiyet', 'Ana_Platform'],
    engineeredFeature: 'Stres_Puani + Kaygi_Puani = Toplam_Psikolojik_Yuk (2–20)',
    averages: [
      { label: 'Günlük Sosyal Medya', value: '4,23 saat', icon: 'fa-solid fa-mobile-screen' },
      { label: 'Yatmadan Önce Kullanım', value: '45,62 dk', icon: 'fa-solid fa-moon' },
      { label: 'Gecelik Uyku', value: '6,90 saat', icon: 'fa-solid fa-bed' },
      { label: 'Ortalama Stres', value: '5,35', icon: 'fa-solid fa-bolt' },
      { label: 'Ortalama Kaygı', value: '5,41', icon: 'fa-solid fa-heart-pulse' },
    ],
  },
  socialMediaRiskBuckets: [
    { label: '0–2 saat', rate: 20, rateLabel: '%20' },
    { label: '2–4 saat', rate: 22, rateLabel: '%22' },
    { label: '4–6 saat', rate: 26, rateLabel: '%26' },
    { label: '6+ saat', rate: 32, rateLabel: '%32' },
  ] as RiskBucketItem[],
  sleepRiskBuckets: [
    { label: '≤ 6 saat', rate: 43, rateLabel: '%43' },
    { label: '6–7 saat', rate: 28, rateLabel: '%28' },
    { label: '7–8 saat', rate: 17, rateLabel: '%17' },
    { label: '8 saat üstü', rate: 10, rateLabel: '%10' },
  ] as RiskBucketItem[],
  correlations: [
    {
      label: 'Stres + Kaygı',
      codeLabel: 'Toplam_Psikolojik_Yuk',
      value: 0.46,
      valueLabel: '+0,46',
      directionNote: 'En güçlü pozitif ilişki',
    },
    {
      label: 'Sosyal Karşılaştırma',
      value: 0.25,
      valueLabel: '+0,25',
      directionNote: 'Artışta risk yükselir',
    },
    {
      label: 'Uyku Süresi',
      value: -0.24,
      valueLabel: '-0,24',
      directionNote: 'Koruyucu negatif ilişki',
    },
    {
      label: 'Siber Zorbalık',
      value: 0.18,
      valueLabel: '+0,18',
      directionNote: 'Maruziyette risk artar',
    },
    {
      label: 'Sosyal Medya Süresi',
      value: 0.10,
      valueLabel: '+0,10',
      directionNote: 'Doğrudan etki zayıf, büyük ölçüde dolaylı (odds oranı ~1,13 / saat)',
    },
  ] as CorrelationItem[],
  groupMeans: {
    risky: { stress: '6,5', anxiety: '6,7' },
    nonRisky: { stress: '5,0', anxiety: '5,0' },
  },
  splitInfo: '%80 Eğitim / %20 Test — 2.000 Test gözlemi, 500 Riskli, balanced sınıf ağırlığı',
  models: [
    {
      id: 'logistic-regression',
      name: 'Lojistik Regresyon',
      subtitle: 'En İyi — StandardScaler',
      accuracy: '0,754',
      precision: '0,506',
      recall: '0,782',
      recallNote: '391/500 riskliyi buldu',
      f1: '0,614',
      testRocAuc: 0.850,
      testRocAucLabel: '0,850',
      trainRocAucLabel: '0,842',
      overfitNote: 'Eğitim 0,842 → aşırı öğrenme yok',
      isBest: true,
    },
    {
      id: 'gradient-boosting',
      name: 'Gradient Boosting',
      accuracy: '0,750',
      precision: '0,501',
      recall: '0,784',
      f1: '0,611',
      testRocAuc: 0.842,
      testRocAucLabel: '0,842',
      overfitNote: 'Dengeli test performansı',
      isBest: false,
    },
    {
      id: 'random-forest',
      name: 'Random Forest',
      accuracy: '0,758',
      precision: '0,511',
      recall: '0,750',
      f1: '0,608',
      testRocAuc: 0.839,
      testRocAucLabel: '0,839',
      trainRocAucLabel: '0,929',
      overfitNote: 'Eğitim 0,929 → kısmi aşırı öğrenme',
      isBest: false,
    },
    {
      id: 'decision-tree',
      name: 'Karar Ağacı',
      accuracy: '0,686',
      precision: '0,432',
      recall: '0,818',
      f1: '0,566',
      testRocAuc: 0.817,
      testRocAucLabel: '0,817',
      overfitNote: 'Yüksek recall, düşük precision',
      isBest: false,
    },
  ] as DepressionModelMetric[],
  tools: [
    { name: 'Python & NumPy', icon: 'fa-brands fa-python' },
    { name: 'Pandas', icon: 'fa-solid fa-table' },
    { name: 'Scikit-learn', icon: 'fa-solid fa-brain' },
    { name: 'Lojistik Regresyon', icon: 'fa-solid fa-wave-square' },
    { name: 'StandardScaler', icon: 'fa-solid fa-scale-balanced' },
  ],
};
