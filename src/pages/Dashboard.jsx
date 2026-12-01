import { useYearModule, useYearRecords } from '../hooks/useYearData';
import { fmtNum } from '../lib/format';
import { icons } from '../lib/nav';
import { activeTypedRecords, budgetRecordSummary, languageRecordSummary } from '../lib/recordDerivations';
import { summarizeInquiryResolution } from '../lib/inquiryStats';
import { OPTIONAL_MODULE_TILE_COLORS, moduleValueText } from '../lib/overviewReport';
import { pageTitle, pageSubtitle, card, sectionLabel, progressBar } from '../styles';

// 族語認證 isn't one of the 選填模組 report cards (no OPTIONAL_MODULE_TILE_COLORS
// entry / moduleValueText case), so it carries its own tile colour here —
// the same soft/ink pair as its sidebar icon (src/lib/nav.js).
const LANGUAGE_CERT_TILE = { soft: '#E3F2F1', ink: '#1C5C5A' };

// 各模組現況: the 7 選填模組 not already covered by a dashboard KPI tile or
// chart (圖書藏書量 and 族語開班 have their own spot above), each paired
// with the module key its headline number is keyed under in `moduleValueText`.
const MODULE_SUMMARY_KEYS = ['specialNeeds', 'awards', 'club', 'careSupport', 'land', 'building', 'inquiry'];

function KpiIcon({ icon, soft, ink }) {
  return (
    <span className="dash-kpi-icon" style={{ background: soft }} aria-hidden="true">
      <svg width="15" height="15" viewBox="0 0 16 16" fill={ink}>
        <path d={icons[icon]} />
      </svg>
    </span>
  );
}

export default function Dashboard({ years, latestYear, setNav }) {
  const trendYears = years.length >= 3 ? years.slice(-3) : [...Array(3 - years.length).fill(years[0]), ...years];
  const budgetA = useYearRecords(trendYears[0], 'budget');
  const budgetB = useYearRecords(trendYears[1], 'budget');
  const budgetC = useYearRecords(trendYears[2], 'budget');
  const basic = useYearModule(latestYear, 'basic');
  const library = useYearModule(latestYear, 'library');
  const language = useYearRecords(latestYear, 'language');
  const modules = {
    languageCert: useYearRecords(latestYear, 'languageCert'),
    awards: useYearRecords(latestYear, 'awards'),
    club: useYearRecords(latestYear, 'club'),
    careSupport: useYearRecords(latestYear, 'careSupport'),
    land: useYearRecords(latestYear, 'land'),
    building: useYearRecords(latestYear, 'building'),
    inquiry: useYearRecords(latestYear, 'inquiry'),
    specialNeeds: useYearRecords(latestYear, 'specialNeeds'),
  };

  const expenseTotalOf = (state) => (
    state.loading || state.error ? null : budgetRecordSummary(state.data).expenseTotal
  );
  const trendData = [
    { year: trendYears[0], state: budgetA },
    { year: trendYears[1], state: budgetB },
    { year: trendYears[2], state: budgetC },
  ];
  const budgetByYear = Object.fromEntries(trendData.map((t) => [t.year, expenseTotalOf(t.state)]));
  const budgetMax = Math.max(...trendYears.map((y) => budgetByYear[y] || 0), 1);
  const totalLatest = budgetByYear[latestYear];
  const totalPrev = budgetByYear[trendYears[trendYears.length - 2]];
  const pctChange = (totalLatest != null && totalPrev) ? (((totalLatest - totalPrev) / totalPrev) * 100).toFixed(2) : null;

  const staff = basic.data || {};
  const substituteTotal = Number(staff.substituteVacancy || 0) + Number(staff.substituteAdditional || 0);
  const teacherTotal = Number(staff.regularTeachers || 0) + substituteTotal + Number(staff.partTimeTeachers || 0);
  const substituteRatio = teacherTotal ? Math.round((substituteTotal / teacherTotal) * 100) : null;

  const langClasses = language.loading || language.error
    ? []
    : languageRecordSummary(language.data).classRows;
  const langMax = Math.max(...langClasses.map((l) => Number(l.students || 0)), 1);

  // 各模組現況 + 待辦／需留意: every number below is derived straight from
  // this year's active (non-deleted) records, the same way Report.jsx and
  // overviewReport.js's buildOverviewReport() do it — so these never drift
  // from what the 報表匯出頁／PDF show for the same module (2026-10-27 設計定案).
  const activeOf = (key) => activeTypedRecords(modules[key].data);

  const specialNeedsRows = activeOf('specialNeeds');
  const specialNeedsTotal = specialNeedsRows.reduce((sum, r) => sum + Number(r.count || 0), 0);
  const specialNeedsPct = staff.students ? ((specialNeedsTotal / Number(staff.students)) * 100).toFixed(1) : null;

  const awardsRows = activeOf('awards');
  const awardsByCategory = awardsRows.reduce((acc, r) => {
    if (!r.category) return acc;
    acc[r.category] = (acc[r.category] || 0) + 1;
    return acc;
  }, {});
  const topAwardCategory = Object.entries(awardsByCategory).sort((a, b) => b[1] - a[1])[0];

  const clubRows = activeOf('club');
  const clubParticipants = clubRows.reduce((sum, r) => sum + Number(r.participants || 0), 0);

  const careSupportRows = activeOf('careSupport');
  const careSupportParticipants = careSupportRows.reduce((sum, r) => sum + Number(r.participants || 0), 0);

  const landRows = activeOf('land');
  const landAreaTotal = landRows.reduce((sum, r) => sum + Number(r.area || 0), 0);

  const buildingRows = activeOf('building');
  const buildingAreaTotal = buildingRows.reduce((sum, r) => sum + Number(r.floorArea || 0), 0);

  const inquiryRows = activeOf('inquiry');
  const inquiryResolution = summarizeInquiryResolution(inquiryRows);
  const inquiryUnresolved = inquiryResolution.total - inquiryResolution.resolved;

  const certRosterRows = activeTypedRecords(modules.languageCert.data, 'roster');
  const certLangCount = new Set(certRosterRows.map((r) => r.lang).filter(Boolean)).size;

  const moduleSummaries = {
    specialNeeds: { total: specialNeedsTotal },
    awards: { count: awardsRows.length },
    club: { count: clubRows.length },
    careSupport: { count: careSupportRows.length },
    land: { count: landRows.length },
    building: { count: buildingRows.length },
    inquiry: inquiryResolution,
  };
  const moduleSubtext = {
    specialNeeds: specialNeedsPct != null ? `占全體學生 ${specialNeedsPct}%` : null,
    awards: topAwardCategory ? `${topAwardCategory[0]}最多・${topAwardCategory[1]}筆` : null,
    club: clubParticipants ? `參與 ${fmtNum(clubParticipants)} 人` : null,
    careSupport: careSupportParticipants ? `共 ${fmtNum(careSupportParticipants)} 人` : null,
    land: landAreaTotal ? `總面積 ${fmtNum(landAreaTotal)} ㎡` : null,
    building: buildingAreaTotal ? `總樓地板面積 ${fmtNum(buildingAreaTotal)} ㎡` : null,
    inquiry: inquiryResolution.total === 0 ? null : (inquiryUnresolved > 0 ? `尚有 ${inquiryUnresolved} 筆待回覆` : '本年度已全部結案'),
  };
  const moduleLabels = {
    specialNeeds: '特生統計', awards: '獲獎紀錄', club: '課後社團',
    careSupport: '課照學扶', land: '校地概況', building: '校舍概況', inquiry: '議會質詢',
  };

  const revenueTotal = budgetC.loading || budgetC.error ? null : budgetRecordSummary(budgetC.data).revenueTotal;
  const shortfall = (totalLatest != null && revenueTotal != null) ? revenueTotal - totalLatest : null;

  // 待辦／需留意: only real, actionable states — never a routine "一切正常"
  // confirmation — so the whole block disappears on a normal day instead of
  // permanently occupying space (使用者 2026-10-27 回饋：填報進度 100% 長期
  // 不具意義，希望改成「現在該注意什麼」).
  const alertItems = [];
  if (inquiryUnresolved > 0) {
    alertItems.push({
      tone: 'warn',
      targetNav: 'inquiry',
      title: `議會質詢尚有 ${inquiryUnresolved} 筆未結案`,
    });
  }
  if (shortfall != null && shortfall < 0) {
    alertItems.push({
      tone: 'danger',
      targetNav: 'budget',
      title: `本期短絀 ${fmtNum(Math.abs(shortfall))} 千元，請留意`,
      detail: `${latestYear}年度歲入 ${revenueTotal != null ? fmtNum(revenueTotal) : '—'} 千元・歲出 ${fmtNum(totalLatest)} 千元`,
    });
  }

  const go = (key) => {
    if (typeof setNav === 'function') setNav(key);
  };

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, marginBottom: 20 }}>
        <div>
          <h1 style={{ ...pageTitle, margin: '0 0 4px' }}>總覽儀表</h1>
          <div style={{ ...pageSubtitle, marginBottom: 0 }}>跨年度校務與預算核心指標（不受上方年度切換影響）</div>
        </div>
        {typeof setNav === 'function' && (
          <button
            type="button"
            onClick={() => go('report')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '8px 14px', borderRadius: 10,
              background: '#E8F2EE', border: '1px solid #C8DFD5', color: '#1F5F52',
              fontSize: 12.5, fontWeight: 700,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d={icons.download} />
            </svg>
            前往議會報表匯出 →
          </button>
        )}
      </div>

      <div className="dash-kpi-grid">
        <button
          type="button"
          className={`dash-kpi-card${setNav ? ' is-interactive' : ''}`}
          onClick={() => go('budget')}
        >
          <div className="dash-kpi-head">
            <span className="dash-kpi-label">{latestYear}年度預算</span>
            <KpiIcon icon="coin" soft="#FDEAE6" ink="#8A2E1E" />
          </div>
          <div className="dash-kpi-value">
            {totalLatest != null ? fmtNum(totalLatest) : '—'}
            <span className="dash-kpi-unit">千元</span>
          </div>
          <div
            className="dash-kpi-foot"
            style={{ color: pctChange != null ? (Number(pctChange) < 0 ? '#B5533E' : '#1F6A44') : '#7C7A72' }}
          >
            {pctChange != null ? `${Number(pctChange) < 0 ? '▼' : '▲'} ${Math.abs(Number(pctChange))}% 較${trendYears[trendYears.length - 2]}年度` : '尚無比較資料'}
          </div>
        </button>

        <button
          type="button"
          className={`dash-kpi-card${setNav ? ' is-interactive' : ''}`}
          onClick={() => go('basic')}
        >
          <div className="dash-kpi-head">
            <span className="dash-kpi-label">學生人數</span>
            <KpiIcon icon="school" soft="#FFF3DC" ink="#7A5A0A" />
          </div>
          <div className="dash-kpi-value">
            {staff.students ? fmtNum(staff.students) : '—'}
            <span className="dash-kpi-unit">人 · {staff.classes || '—'}班</span>
          </div>
          <div className="dash-kpi-foot">編制員額 {staff.staff || '—'} 人</div>
        </button>

        <button
          type="button"
          className={`dash-kpi-card${setNav ? ' is-interactive' : ''}`}
          onClick={() => go('basic')}
        >
          <div className="dash-kpi-head">
            <span className="dash-kpi-label">代理教師占比</span>
            <KpiIcon icon="user" soft="#E6F1F8" ink="#0F4C66" />
          </div>
          <div className="dash-kpi-value">
            {substituteRatio != null ? substituteRatio : '—'}
            <span className="dash-kpi-unit">%</span>
          </div>
          <div className="dash-kpi-foot tabular-nums">{substituteTotal || 0} / {teacherTotal || 0} 人</div>
        </button>

        <button
          type="button"
          className={`dash-kpi-card${setNav ? ' is-interactive' : ''}`}
          onClick={() => go('library')}
        >
          <div className="dash-kpi-head">
            <span className="dash-kpi-label">圖書藏書量</span>
            <KpiIcon icon="book" soft="#F1E9F8" ink="#4A2E66" />
          </div>
          <div className="dash-kpi-value">
            {library.data ? fmtNum(Number(library.data.generalBooks || 0) + Number(library.data.indigenousBooks || 0)) : '—'}
            <span className="dash-kpi-unit">冊</span>
          </div>
          <div className="dash-kpi-foot" style={{ color: '#1F6A44' }}>
            {library.data ? `含族語書籍 ${fmtNum(library.data.indigenousBooks || 0)} 冊` : '尚無資料'}
          </div>
        </button>
      </div>

      {alertItems.length > 0 && (
        <div style={{ marginBottom: 22 }}>
          <div style={sectionLabel}>待辦／需留意</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {alertItems.map((a) => {
              const tone = a.tone === 'danger'
                ? { bg: '#FBEAE2', border: '#F0C3A8', dot: '#B5533E', title: '#7A3A1E', detail: '#8A5A3E' }
                : { bg: '#FDF6DC', border: '#F0E3A8', dot: '#B8860B', title: '#6B5A0A', detail: '#8A7A2E' };
              return (
                <button
                  key={a.title}
                  type="button"
                  onClick={() => go(a.targetNav)}
                  className={`dash-alert-card${setNav ? ' is-interactive' : ''}`}
                  style={{ background: tone.bg, border: `1px solid ${tone.border}` }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: tone.dot, flex: 'none' }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ font: "700 13px 'Noto Sans TC', sans-serif", color: tone.title }}>{a.title}</div>
                      {a.detail && (
                        <div style={{ font: "400 11.5px 'Noto Sans TC', sans-serif", color: tone.detail, marginTop: 2 }} className="tabular-nums">
                          {a.detail}
                        </div>
                      )}
                    </div>
                  </div>
                  {setNav && (
                    <span style={{ fontSize: 12, fontWeight: 700, color: tone.title, whiteSpace: 'nowrap', flex: 'none' }}>
                      查看 →
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="dash-charts-grid">
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <div style={{ font: "700 14px 'Noto Sans TC', sans-serif", color: '#1F2421' }}>年度預算趨勢（千元）</div>
            <span style={{ fontSize: 11.5, color: '#7C7A72' }}>近三年度歲出</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, height: 152, padding: '8px 10px 4px', borderBottom: '1px solid #EEEBE2' }}>
            {trendYears.map((y) => {
              const val = budgetByYear[y];
              const h = val ? Math.max(Math.round((val / budgetMax) * 104), 10) : 6;
              const active = y === latestYear;
              return (
                <div key={y} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: 1 }}>
                  <div className="tabular-nums" style={{ font: `700 12.5px Inter, sans-serif`, color: active ? '#1F5F52' : '#454B45' }}>
                    {val != null ? fmtNum(val) : '—'}
                  </div>
                  <div
                    style={{
                      width: 'min(52px, 72%)',
                      height: h,
                      borderRadius: '8px 8px 3px 3px',
                      background: active ? 'linear-gradient(180deg, #277363 0%, #1F5F52 100%)' : '#D3E2DC',
                      transition: 'height 0.3s ease',
                    }}
                  />
                  <div style={{ font: `${active ? 700 : 600} 12px 'Noto Sans TC', sans-serif`, color: active ? '#1F5F52' : '#7C7A72' }}>
                    {y}年
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ font: "700 14px 'Noto Sans TC', sans-serif", color: '#1F2421' }}>本土語開班人數分布</div>
            {typeof setNav === 'function' && (
              <button
                type="button"
                onClick={() => go('language')}
                style={{ fontSize: 12, fontWeight: 700, color: '#1F5F52' }}
              >
                明細 →
              </button>
            )}
          </div>
          {langClasses.length === 0 && <div style={{ font: "400 13px 'Noto Sans TC', sans-serif", color: '#7C7A72' }}>尚無資料</div>}
          {langClasses.map((l) => {
            const { track, fill } = progressBar(Math.round((Number(l.students || 0) / langMax) * 100), '#1F5F52');
            return (
              <div key={l.lang} style={{ marginBottom: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', font: "600 12.5px 'Noto Sans TC', sans-serif", color: '#3A3F3B', marginBottom: 5 }}>
                  <span>{l.lang}</span>
                  <span className="tabular-nums" style={{ color: '#1F5F52' }}>{l.students} 人</span>
                </div>
                <div style={track}><div style={fill} /></div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ ...card, marginTop: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 14 }}>
          <div style={{ ...sectionLabel, marginBottom: 0 }}>各模組現況（{latestYear}年度）</div>
          <div style={{ font: "400 11.5px 'Noto Sans TC', sans-serif", color: '#7C7A72' }}>點擊卡片可快速進入該模組填報・數字與議會報表同步</div>
        </div>
        <div className="dash-module-grid">
          {MODULE_SUMMARY_KEYS.map((key) => {
            const tile = OPTIONAL_MODULE_TILE_COLORS[key] || { soft: '#E9F1EE', ink: '#0F3A30' };
            const sub = moduleSubtext[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => go(key)}
                className={`dash-module-tile${setNav ? ' is-interactive' : ''}`}
                style={{ background: tile.soft }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <span style={{ font: "700 11.5px 'Noto Sans TC', sans-serif", color: tile.ink, opacity: 0.88 }}>
                    {moduleLabels[key]}
                  </span>
                  {setNav && <span style={{ fontSize: 11, color: tile.ink, opacity: 0.55 }} aria-hidden="true">→</span>}
                </div>
                <div className="tabular-nums" style={{ font: '800 18px Inter, sans-serif', color: tile.ink, marginTop: 2 }}>
                  {moduleValueText(key, moduleSummaries[key])}
                </div>
                {sub && <div style={{ font: "500 11px 'Noto Sans TC', sans-serif", color: tile.ink, opacity: 0.78 }}>{sub}</div>}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => go('languageCert')}
            className={`dash-module-tile${setNav ? ' is-interactive' : ''}`}
            style={{ background: LANGUAGE_CERT_TILE.soft }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <span style={{ font: "700 11.5px 'Noto Sans TC', sans-serif", color: LANGUAGE_CERT_TILE.ink, opacity: 0.88 }}>
                族語認證
              </span>
              {setNav && <span style={{ fontSize: 11, color: LANGUAGE_CERT_TILE.ink, opacity: 0.55 }} aria-hidden="true">→</span>}
            </div>
            <div className="tabular-nums" style={{ font: '800 18px Inter, sans-serif', color: LANGUAGE_CERT_TILE.ink, marginTop: 2 }}>
              {certRosterRows.length} 人
            </div>
            {certLangCount > 0 && (
              <div style={{ font: "500 11px 'Noto Sans TC', sans-serif", color: LANGUAGE_CERT_TILE.ink, opacity: 0.78 }}>
                涵蓋 {certLangCount} 語系
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
