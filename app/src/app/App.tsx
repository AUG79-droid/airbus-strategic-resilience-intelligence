import { useEffect, useMemo, useState } from 'react';
import { WorkflowIcon } from '../components/Icons';
import { copy } from '../content/i18n';
import type { Locale, ViewId } from './types';
import { CaseJourney } from '../features/cases/CaseJourney';
import { createCase, validateCaseImport } from '../features/cases/model';
import { fromPreset, fromProductClimatePreset, localizePresetCase } from '../features/cases/presets';
import { MODEL_PROVENANCE } from '../features/cases/modelProvenance';

const FICTIONAL_DRAFT_KEY='asri-demo-draft-v2';
const FICTIONAL_DRAFT_CONSENT='asri-demo-draft-opt-in';
function storageAllowed():boolean{
  try{return window.localStorage.getItem(FICTIONAL_DRAFT_CONSENT)==='true';}
  catch{return false;}
}
function entryLocale(): Locale {
  return new URLSearchParams(window.location.search).get('lang') === 'es' ? 'es' : 'en';
}
function entryCase() {
  const value = new URLSearchParams(window.location.search).get('case');
  switch(value) {
    case 'ecodesign': case 'climate': case 'saf': case 'wildfire': case 'product-climate': return value;
    default: return null;
  }
}
function loadEntryCase(){
  const selected=entryCase(), locale=entryLocale();
  if(selected==='product-climate')return fromProductClimatePreset(locale);
  if(selected)return fromPreset(selected,locale);
  if(new URLSearchParams(window.location.search).has('case'))return createCase('general',locale);
  return loadOptedInFictionalDraft(locale);
}
function loadOptedInFictionalDraft(locale: Locale){
  try {
    if(!storageAllowed())return createCase('general',locale);
    const raw=window.localStorage.getItem(FICTIONAL_DRAFT_KEY);
    if(!raw)return createCase('general',locale);
    const restored=validateCaseImport(JSON.parse(raw));
    return restored.hypothetical?localizePresetCase(restored,locale):createCase('general',locale);
  } catch { return createCase('general',locale); }
}
const workflow: ViewId[] = ['investigate', 'challenge', 'validate', 'translate'];
function viewFromHash(): ViewId {
  if(new URLSearchParams(window.location.search).get('case')==='demo')return 'investigate';
  const candidate = window.location.hash.replace('#/', '') as ViewId;
  return workflow.includes(candidate) ? candidate : 'investigate';
}

export function App() {
  const [locale, setLocale] = useState<Locale>(entryLocale);
  // Only fictional cases can be saved locally, and only with opt-in.
  // Real working cases remain file-export only. Nothing is sent to a server.
  const [customCase, setCustomCase] = useState(loadEntryCase);
  const [fictionalDraftOptIn,setFictionalDraftOptIn]=useState(()=>{const selected=entryCase();return !selected&&storageAllowed();});
  const [draftStatus,setDraftStatus]=useState('');
  const [view, setView] = useState<ViewId>(viewFromHash);
  const content = useMemo(() => copy[locale], [locale]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(()=>{
    // Old bookmarks fall back to the current case picker, never to the removed journey.
    const url=new URL(window.location.href);
    if(url.searchParams.get('case')==='demo'){
      url.searchParams.delete('case');
      url.hash='#/investigate';
      window.history.replaceState({},'',url.href);
    }
  },[]);

  useEffect(()=>{
    if(!fictionalDraftOptIn||!customCase.hypothetical)return;
    try{
      window.localStorage.setItem(FICTIONAL_DRAFT_KEY,JSON.stringify(customCase));
    }catch{setDraftStatus(locale==='es'
      ?'No se ha podido guardar el borrador en este navegador.'
      :'The browser could not save this fictional draft.');}
  },[customCase,fictionalDraftOptIn,locale]);

  const toggleFictionalDraft=(enabled:boolean)=>{
    try {
      if(enabled){
        window.localStorage.setItem(FICTIONAL_DRAFT_CONSENT,'true');
      } else {
        window.localStorage.removeItem(FICTIONAL_DRAFT_CONSENT);
        window.localStorage.removeItem(FICTIONAL_DRAFT_KEY);
      }
      setFictionalDraftOptIn(enabled);
      setDraftStatus(enabled
        ?(locale==='es'?'Guardado automático activado para ejemplos hipotéticos.':'Automatic saving enabled for hypothetical cases.')
        :(locale==='es'?'Copia local borrada y guardado desactivado.':'Local copy deleted and saving disabled.'));
    }catch{setDraftStatus(locale==='es'?'No se pudo acceder al almacenamiento local.':'Local browser storage is unavailable.');}
  };

  // Protect unsaved user-created work without storing case data in the
  // browser or a remote account. Browsers choose their own warning text.
  useEffect(() => {
    if(customCase.hypothetical)return;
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
  }, [customCase]);

  useEffect(() => {
    const onNavigation = () => {
      setView(viewFromHash());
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
    window.history.pushState({}, '', `#/${next}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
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
          <p className="cy-help" data-testid="model-provenance">
            {MODEL_PROVENANCE.custom.title[locale]} · {MODEL_PROVENANCE.custom.scope[locale]}
          </p>
          {view === 'investigate' && <section className="cy-panel" aria-label={locale==='es'?'Guardado local opcional':'Optional local draft saving'}>
            <label className="cy-field">
              <span>{locale==='es'?'Guardar automáticamente ejemplos ficticios en este navegador':'Auto-save fictional examples on this browser'}</span>
              <input type="checkbox" checked={fictionalDraftOptIn} onChange={e=>toggleFictionalDraft(e.target.checked)} />
            </label>
            <p className="cy-help">{locale==='es'
              ?'Desactivado por defecto. Solo se guardan casos marcados como hipotéticos; se almacenan SIN cifrar en este dispositivo. No usar para datos corporativos, sensibles o confidenciales. Los casos reales deben exportarse a un archivo.'
              :'Off by default. Only hypothetical cases are stored; local browser data are NOT encrypted. Do not use for confidential or corporate data. Export real cases to a file.'}</p>
            {draftStatus&&<p role="status">{draftStatus}</p>}
          </section>}

          <section id="case-workspace" className="case-workspace" aria-label={customCase.title || (locale==='es'?'Caso estratégico':'Strategic case')}>
            <div className="case-line">
              <strong>{customCase.title || (locale === 'es' ? 'NUEVO CASO ESTRATÉGICO' : 'NEW STRATEGIC CASE')}</strong>
              <span>{customCase.hypothetical ? (locale === 'es' ? 'CASO HIPOTÉTICO' : 'HYPOTHETICAL CASE') : (locale === 'es' ? 'DATOS Y VALIDACIÓN PENDIENTES' : 'DATA AND VALIDATION PENDING')}</span>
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

            <div className="workspace-view" key={view}>
                  <CaseJourney locale={locale} view={view} data={customCase} setData={setCustomCase} />
                  <nav className="journey-actions" aria-label={locale === 'es' ? 'Navegación del caso' : 'Case navigation'}>
                    {view !== 'investigate' && <button type="button" className="journey-actions__back" onClick={() => navigate(workflow[workflow.indexOf(view) - 1])}>← {locale === 'es' ? 'Volver' : 'Back'}</button>}
                    <button type="button" className="journey-actions__next" onClick={() => navigate(view === 'translate' ? 'investigate' : workflow[workflow.indexOf(view) + 1])}>
                      {view === 'translate' ? (locale === 'es' ? 'Volver a investigar' : 'Back to Investigate') : (locale === 'es' ? 'Continuar: ' : 'Continue: ') + content.views[workflow[workflow.indexOf(view) + 1]].label} →
                    </button>
                  </nav>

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
