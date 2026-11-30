import { useEffect, useMemo, useState } from 'react';
import { WorkflowIcon } from '../components/Icons';
import { copy } from '../content/i18n';
import { ChallengeView } from '../views/ChallengeView';
import { InvestigateView } from '../views/InvestigateView';
import { TranslateView } from '../views/TranslateView';
import { ValidateView } from '../views/ValidateView';
import type { Locale, ViewId } from './types';
import type { StrategyId } from '../domain';
import { CaseJourney } from '../features/cases/CaseJourney';
import { createCase, validateCaseImport } from '../features/cases/model';
import { fromPreset, fromProductClimatePreset, localizePresetCase } from '../features/cases/presets';
import { MODEL_PROVENANCE } from '../features/cases/modelProvenance';

const DEMO_DRAFT_KEY='asri-demo-draft-v2';
const DEMO_DRAFT_CONSENT='asri-demo-draft-opt-in';
function storageAllowed():boolean{
  try{return window.localStorage.getItem(DEMO_DRAFT_CONSENT)==='true';}
  catch{return false;}
}
function entryLocale(): Locale {
  return new URLSearchParams(window.location.search).get('lang') === 'es' ? 'es' : 'en';
}
function entryCase() {
  const value = new URLSearchParams(window.location.search).get('case');
  switch(value) {
    case 'demo': case 'ecodesign': case 'climate': case 'saf': case 'wildfire': case 'product-climate': return value;
    default: return null;
  }
}
function loadEntryCase(){
  const selected=entryCase(), locale=entryLocale();
  if(selected==='product-climate')return fromProductClimatePreset(locale);
  if(selected && selected!=='demo')return fromPreset(selected,locale);
  return loadOptedInDemoDraft(locale);
}
function loadOptedInDemoDraft(locale: Locale){
  try {
    if(!storageAllowed())return createCase('general',locale);
    const raw=window.localStorage.getItem(DEMO_DRAFT_KEY);
    if(!raw)return createCase('general',locale);
    const restored=validateCaseImport(JSON.parse(raw));
    return restored.hypothetical?localizePresetCase(restored,locale):createCase('general',locale);
  } catch { return createCase('general',locale); }
}
const workflow: ViewId[] = ['investigate', 'challenge', 'validate', 'translate'];
type ChallengePanel = 'parameters' | 'technical' | null;
type ChallengeTab = 'branches' | 'sensitivity' | 'environment' | 'method';
type ChallengeScreen = { panel: ChallengePanel; tab: ChallengeTab };
type JourneyHistoryState = {
  asriChallenge?: ChallengeScreen;
  asriChoice?: StrategyId | null;
  asriInsideChallenge?: boolean;
};
const initialChallenge: ChallengeScreen = { panel: null, tab: 'branches' };
function currentHistory(): JourneyHistoryState {
  return (window.history.state ?? {}) as JourneyHistoryState;
}
function screenFromHistory(): ChallengeScreen {
  const value = currentHistory().asriChallenge;
  const panel = value?.panel === 'technical' || value?.panel === 'parameters' ? value.panel : null;
  const tab = value?.tab === 'sensitivity' || value?.tab === 'environment' || value?.tab === 'method' ? value.tab : 'branches';
  return { panel, tab };
}
function scrollToChallenge(screen: ChallengeScreen) {
  window.requestAnimationFrame(() => window.requestAnimationFrame(() =>
    document.getElementById(screen.panel ? 'lab-detailed-analysis' : 'decision-desk-heading')
      ?.scrollIntoView({ behavior: 'auto', block: 'start' })
  ));
}

function viewFromHash(): ViewId {
  const candidate = window.location.hash.replace('#/', '') as ViewId;
  return workflow.includes(candidate) ? candidate : 'investigate';
}

export function App() {
  const [locale, setLocale] = useState<Locale>(entryLocale);
  const [caseMode, setCaseMode] = useState<'demo' | 'custom'>(() => entryCase()==='demo'?'demo':'custom');
  // Only fictional demo cases can be saved locally, and only with opt-in.
  // Real working cases remain file-export only. Nothing is sent to a server.
  const [customCase, setCustomCase] = useState(loadEntryCase);
  const [demoDraftOptIn,setDemoDraftOptIn]=useState(()=>{const selected=entryCase();return (!selected||selected==='demo')&&storageAllowed();});
  const [draftStatus,setDraftStatus]=useState('');
  const [view, setView] = useState<ViewId>(viewFromHash);
  const [challengeScreen, setChallengeScreen] = useState<ChallengeScreen>(screenFromHistory);
  const [challengeChoice, setChallengeChoice] = useState<StrategyId | null>(() => currentHistory().asriChoice ?? null);
  const content = useMemo(() => copy[locale], [locale]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(()=>{
    if(!demoDraftOptIn||!customCase.hypothetical)return;
    try{
      window.localStorage.setItem(DEMO_DRAFT_KEY,JSON.stringify(customCase));
    }catch{setDraftStatus(locale==='es'
      ?'No se ha podido guardar el borrador en este navegador.'
      :'The browser could not save this demo draft.');}
  },[customCase,demoDraftOptIn,locale]);

  const toggleDemoDraft=(enabled:boolean)=>{
    try {
      if(enabled){
        window.localStorage.setItem(DEMO_DRAFT_CONSENT,'true');
      } else {
        window.localStorage.removeItem(DEMO_DRAFT_CONSENT);
        window.localStorage.removeItem(DEMO_DRAFT_KEY);
      }
      setDemoDraftOptIn(enabled);
      setDraftStatus(enabled
        ?(locale==='es'?'Guardado automático activado para ejemplos hipotéticos.':'Automatic saving enabled for hypothetical cases.')
        :(locale==='es'?'Copia local borrada y guardado desactivado.':'Local copy deleted and saving disabled.'));
    }catch{setDraftStatus(locale==='es'?'No se pudo acceder al almacenamiento local.':'Local browser storage is unavailable.');}
  };

  // Protect unsaved user-created work without storing case data in the
  // browser or a remote account. Browsers choose their own warning text.
  useEffect(() => {
    if(caseMode!=='custom'||customCase.hypothetical)return;
    const hasEdits=[customCase.title,customCase.programme,customCase.decision,
      customCase.initiative,customCase.vulnerability,customCase.mechanism,
      customCase.boundary,customCase.timeHorizon,customCase.owner]
      .some(value=>value.trim().length>0) ||
      customCase.options.some(option=>Object.values(option.parameterValues)
        .some(measure=>measure.value!==null)) ||
      customCase.evidence.length>0;
    if(!hasEdits)return;
    const warnBeforeLeaving=(event:BeforeUnloadEvent)=>{
      event.preventDefault();
      event.returnValue='';
    };
    window.addEventListener('beforeunload',warnBeforeLeaving);
    return ()=>window.removeEventListener('beforeunload',warnBeforeLeaving);
  }, [caseMode,customCase]);

  useEffect(() => {
    const onNavigation = () => {
      const next = viewFromHash();
      const screen = screenFromHistory();
      setView(next);
      setChallengeScreen(screen);
      setChallengeChoice(currentHistory().asriChoice ?? null);
      if (next === 'challenge') scrollToChallenge(screen);
    };
    window.addEventListener('hashchange', onNavigation);
    window.addEventListener('popstate', onNavigation);
    return () => {
      window.removeEventListener('hashchange', onNavigation);
      window.removeEventListener('popstate', onNavigation);
    };
  }, []);

  const navigate = (next: ViewId) => {
    if (next === view) return;
    setView(next);
    window.history.pushState({
      asriChallenge: challengeScreen,
      asriChoice: challengeChoice,
      asriInsideChallenge: false,
    } satisfies JourneyHistoryState, '', `#/${next}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const chooseStrategy = (choice: StrategyId) => {
    setChallengeChoice(choice);
    window.history.replaceState({ ...currentHistory(), asriChallenge: challengeScreen, asriChoice: choice }, '', window.location.href);
  };

  const openChallengeScreen = (next: ChallengeScreen) => {
    if (challengeScreen.panel === next.panel && challengeScreen.tab === next.tab) return;
    setChallengeScreen(next);
    window.history.pushState({
      asriChallenge: next,
      asriChoice: challengeChoice,
      asriInsideChallenge: true,
    } satisfies JourneyHistoryState, '', '#/challenge');
    scrollToChallenge(next);
  };

  const goBack = () => {
    if (view === 'challenge') {
      // Internal panel/tab changes have their own browser history entries.
      // Never send the user back to Investigate while inside an analysis.
      if (currentHistory().asriInsideChallenge) {
        window.history.back();
        return;
      }
      if (challengeScreen.panel !== null) {
        const summary = { ...challengeScreen, panel: null } satisfies ChallengeScreen;
        setChallengeScreen(summary);
        window.history.replaceState({ ...currentHistory(), asriChallenge: summary, asriInsideChallenge: false }, '', '#/challenge');
        scrollToChallenge(summary);
        return;
      }
    }
    navigate(workflow[workflow.indexOf(view) - 1]);
  };

  return (
    <>
      <a className="skip-link" href="#main-content">{content.skip}</a>

      <header className="topbar-shell">
        <div className="topbar">
          <button className="brand" type="button" onClick={() => navigate('investigate')} aria-label="RI home">
            <span className="brand__mark">R/</span>
            <span className="brand__copy">
              <strong>RESILIENCE INTELLIGENCE</strong>
              <small>{content.brandSub}</small>
            </span>
          </button>

          <div className="topbar__controls">
            <span className="prototype-status"><i />{content.prototypeStatus}</span>
            <span className="phase-label">{content.phaseLabel}</span>
            <div className="language-switch" aria-label="Language">
              {(['en', 'es'] as const).map((language) => (
                <button
                  className={locale === language ? 'is-active' : ''}
                  type="button"
                  key={language}
                  onClick={() => { setCustomCase(current => localizePresetCase(current,language)); setLocale(language); }}
                  aria-pressed={locale === language}
                >
                  {language.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="application-shell">
        <aside className="workflow-rail">
          <span className="workflow-rail__hint">{content.railHint}</span>
          <nav aria-label={content.navLabel}>
            {workflow.map((item) => (
              <button
                className={view === item ? 'workflow-button is-active' : 'workflow-button'}
                type="button"
                key={item}
                onClick={() => navigate(item)}
                aria-current={view === item ? 'page' : undefined}
                title={content.views[item].label}
              >
                <WorkflowIcon name={item} />
                <span>{content.views[item].short}</span>
                <strong>{content.views[item].label}</strong>
              </button>
            ))}
          </nav>
          <span className="workflow-rail__bottom">{content.railBottom}</span>
        </aside>

        <main id="main-content" className="main-content">
          <nav className="case-mode-switch" aria-label={locale === 'es' ? 'Seleccionar recorrido' : 'Select a journey'}>
            <button type="button" data-testid="journey-cases" className={caseMode === 'custom' ? 'is-active' : ''} aria-pressed={caseMode === 'custom'} onClick={() => { setCaseMode('custom'); navigate('investigate'); }}>{locale === 'es' ? 'Casos estratégicos y ejercicios' : 'Strategic cases and exercises'}</button>
            <button type="button" data-testid="journey-demo" className={caseMode === 'demo' ? 'is-active' : ''} aria-pressed={caseMode === 'demo'} onClick={() => { setCaseMode('demo'); navigate('investigate'); }}>{locale==='es'?'DEMO-60 · Ejemplo clásico':'DEMO-60 · Classic example'}</button>
          </nav>
          <p className="cy-help" data-testid="model-provenance">
            {MODEL_PROVENANCE[caseMode].title[locale]} · {MODEL_PROVENANCE[caseMode].scope[locale]}
            {' '}{locale==='es'
              ?'Las cifras de DEMO-60 y del creador de casos no son directamente intercambiables.'
              :'DEMO-60 figures and Case Studio figures cannot be directly compared.'}
          </p>
          {caseMode === 'custom' && view === 'investigate' && <section className="cy-panel" aria-label={locale==='es'?'Guardado local opcional':'Optional local draft saving'}>
            <label className="cy-field">
              <span>{locale==='es'?'Guardar automáticamente ejemplos ficticios en este navegador':'Auto-save fictional examples on this browser'}</span>
              <input type="checkbox" checked={demoDraftOptIn} onChange={e=>toggleDemoDraft(e.target.checked)} />
            </label>
            <p className="cy-help">{locale==='es'
              ?'Desactivado por defecto. Solo se guardan casos marcados como hipotéticos; se almacenan SIN cifrar en este dispositivo. No usar para datos corporativos, sensibles o confidenciales. Los casos reales deben exportarse a un archivo.'
              :'Off by default. Only hypothetical cases are stored; local browser data are NOT encrypted. Do not use for confidential or corporate data. Export real cases to a file.'}</p>
            {draftStatus&&<p role="status">{draftStatus}</p>}
          </section>}
          {caseMode === 'demo' && view === 'investigate' && <section className="hero" aria-labelledby="hero-title">
            <div className="hero__copy">
              <p className="eyebrow">{content.eyebrow}</p>
              <h1 id="hero-title">
                {content.heroLead}{' '}
                <em>{content.heroEmphasis}</em>
              </h1>
              <p className="hero__subtitle">{content.heroSubtitle}</p>
              <p className="hero__intro">{content.heroCopy}</p>
              <div className="hero__meta">
                <span><i className="meta-square meta-square--coral" />{content.scopeMeta}</span>
                <span><i className="meta-square meta-square--green" />{content.dataMeta}</span>
              </div>
            </div>
          </section>}

          <section id="case-workspace" className="case-workspace" aria-label={caseMode === 'custom' ? customCase.title || 'Custom strategic case' : content.caseLabel}>
            <div className="case-line">
              <strong>{caseMode === 'custom' ? (customCase.title || (locale === 'es' ? 'NUEVO CASO ESTRATÉGICO' : 'NEW STRATEGIC CASE')) : content.caseLabel}</strong>
              <span>{caseMode === 'custom' ? (customCase.hypothetical ? (locale === 'es' ? 'CASO HIPOTÉTICO' : 'HYPOTHETICAL CASE') : (locale === 'es' ? 'DATOS Y VALIDACIÓN PENDIENTES' : 'DATA AND VALIDATION PENDING')) : content.caseDescription}</span>
            </div>
            <nav className="workspace-tabs" aria-label={content.navLabel}>
              {workflow.map((item) => (
                <button
                  className={view === item ? 'is-active' : ''}
                  type="button"
                  key={item}
                  onClick={() => navigate(item)}
                  aria-current={view === item ? 'page' : undefined}
                >
                  <span>{content.views[item].short} /</span> {content.views[item].label}
                </button>
              ))}
            </nav>

            <div className="workspace-view" key={`${view}-${caseMode}`}>
              {caseMode === 'custom' ? (
                <>
                  <CaseJourney locale={locale} view={view} data={customCase} setData={setCustomCase} />
                  <nav className="journey-actions" aria-label={locale === 'es' ? 'Navegación del caso' : 'Case navigation'}>
                    {view !== 'investigate' && <button type="button" className="journey-actions__back" onClick={() => navigate(workflow[workflow.indexOf(view) - 1])}>← {locale === 'es' ? 'Volver' : 'Back'}</button>}
                    <button type="button" className="journey-actions__next" onClick={() => navigate(view === 'translate' ? 'investigate' : workflow[workflow.indexOf(view) + 1])}>
                      {view === 'translate' ? (locale === 'es' ? 'Volver a investigar' : 'Back to Investigate') : (locale === 'es' ? 'Continuar: ' : 'Continue: ') + content.views[workflow[workflow.indexOf(view) + 1]].label} →
                    </button>
                  </nav>
                </>
              ) : (
                <>
              {view === 'translate' && (
                <div className="step-direction" role="note">
                  <strong>{locale === 'es' ? 'PASO' : 'STEP'} {workflow.indexOf(view) + 1} / 4 · {content.views[view].label}</strong>
                  <p>{locale === 'es'
                    ? ({ challenge: 'Elige un escenario, cambia un dato y compara las tres alternativas. Los detalles avanzados están plegados.', validate: 'Selecciona una evidencia y comprueba qué está documentado, qué es una hipótesis y qué falta validar.', translate: 'Selecciona una estrategia y una audiencia. Comprueba la conclusión antes de exportar.' } as Record<string, string>)[view]
                    : ({ challenge: 'Choose a scenario, change one input and compare all three options. Advanced details are collapsed.', validate: 'Select an evidence record to see what is documented, assumed or still needs validation.', translate: 'Choose a strategy and an audience. Review the conclusion before exporting.' } as Record<string, string>)[view]}</p>
                </div>
              )}
              {view === 'investigate' && <InvestigateView content={content} locale={locale} onNext={() => navigate('challenge')} />}
              {view === 'challenge' && <ChallengeView content={content} locale={locale} guided={true}
                chosen={challengeChoice}
                onChoose={chooseStrategy}
                activePanel={challengeScreen.panel}
                technicalTab={challengeScreen.tab}
                onPanel={(panel) => openChallengeScreen({ ...challengeScreen, panel: challengeScreen.panel === panel ? null : panel })}
                onTabChange={(tab) => openChallengeScreen({ ...challengeScreen, panel: 'technical', tab })}
                onBack={goBack}
              />}
              {view === 'validate' && <ValidateView content={content} locale={locale} chosen={challengeChoice} />}
              {view === 'translate' && <TranslateView content={content} locale={locale} />}
              {view !== 'investigate' && (
                <nav className="journey-actions" aria-label={locale === 'es' ? 'Navegación del caso' : 'Case navigation'}>
                  <button type="button" className="journey-actions__back" onClick={goBack} data-testid="journey-back">
                    ← {view === 'challenge' && (challengeScreen.panel !== null || currentHistory().asriInsideChallenge)
                      ? (locale === 'es' ? 'Volver a la pantalla anterior' : 'Back to previous screen')
                      : (locale === 'es' ? 'Volver' : 'Back')}
                  </button>
                  <button type="button" className="journey-actions__next" onClick={() => navigate(view === 'translate' ? 'investigate' : workflow[workflow.indexOf(view) + 1])}>
                    {view === 'translate' ? (locale === 'es' ? 'Volver al caso' : 'Return to case') : (locale === 'es' ? 'Continuar: ' : 'Continue: ') + content.views[workflow[workflow.indexOf(view) + 1]].label} →
                  </button>
                </nav>
              )}
                </>
              )}
            </div>
          </section>

          <footer className="footer">
            <span>{content.footerLeft}</span>
            <span>{content.footerRight}</span>
          </footer>
        </main>
      </div>
    </>
  );
}
