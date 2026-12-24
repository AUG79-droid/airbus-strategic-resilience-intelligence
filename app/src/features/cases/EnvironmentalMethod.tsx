import type { Dispatch, SetStateAction } from 'react';
import type { Locale } from '../../app/types';
import { compareEnvironmentalBasis, type EnvironmentalBasis } from './environmentBasis';
import { displayOptionName, type StrategicCase } from './model';
import { localizeCaseDiagnostic } from './reportI18n';
import { ACTIVITIES, activityNames, emptyEnvironmentalReview, evaluateActivityReview, levelNames, ratingNames, environmentalClaimBoundary, type EnvironmentalReview, type ActivityId, type ActivityRating, type AssessmentLevel } from './environmentQuality';

interface Props {locale:Locale;data:StrategicCase;setData:Dispatch<SetStateAction<StrategicCase>>}
const fields=[
  ['functionalUnit','Unidad funcional equivalente','Equivalent functional unit'],
  ['period','Periodo temporal comparable','Comparable time period'],
  ['boundary','Límites del inventario','Inventory boundaries'],
  ['inventoryMethod','Método de inventario / ACV','Inventory / LCA method'],
  ['allocationRule','Regla de asignación','Allocation rule'],
  ['factorSourceVersion','Versión de las fuentes / factores','Source / factor dataset version']
] as const;
const empty=(optionId:string):EnvironmentalBasis=>({optionId,functionalUnit:'',period:'',
  boundary:'',inventoryMethod:'',allocationRule:'',factorSourceVersion:'',evidenceId:'',relativeUncertaintyPercent:null});
export function EnvironmentalMethod({locale,data,setData}:Props) {
  const es=locale==='es';
  const t=(a:string,b:string)=>es?a:b;
  const patch=(optionId:string,field:Exclude<keyof EnvironmentalBasis,'optionId'|'review'>,value:string|number|null)=>
    setData(current=>{
      const existing=current.environmentalBasis.find(x=>x.optionId===optionId)??empty(optionId);
      const updated={...existing,[field]:typeof value==='string'?value.slice(0,1200):value};
      const remaining=current.environmentalBasis.filter(x=>x.optionId!==optionId);
      return {...current,environmentalBasis:[...remaining,updated]};
    });
  const patchReview=(optionId:string,update:(review:EnvironmentalReview)=>EnvironmentalReview)=>
    setData(current=>{
      const existing=current.environmentalBasis.find(x=>x.optionId===optionId)??empty(optionId);
      return {...current,environmentalBasis:[...current.environmentalBasis.filter(x=>x.optionId!==optionId),
        {...existing,review:update(existing.review??emptyEnvironmentalReview())}]};
    });
  const base=data.environmentalBasis.find(x=>x.optionId===data.options[0]?.id);
  return <details className="cy-panel" data-testid="environment-method-review">
    <summary><strong>{t('Comparabilidad de inventarios ambientales (análisis avanzado)','Environmental inventory comparability (advanced analysis)')}</strong></summary>
    <p>{t('Los resultados de materiales, residuos y GEI solo pueden interpretarse como comparables si comparten unidad funcional, periodo, perímetro, método, regla de asignación y versión de factores. Completar estos campos NO certifica un ACV ni demuestra una reducción real.',
      'Materials, waste and GHG comparisons require matching functional unit, period, boundary, method, allocation and factor dataset version. Filling these fields does NOT certify an LCA or prove an actual environmental reduction.')}</p>
    {data.options.map(option=>{
      const selected=data.environmentalBasis.find(x=>x.optionId===option.id)??empty(option.id);
      const review=selected.review??emptyEnvironmentalReview();
      const quality=evaluateActivityReview(selected.review);
      const lang=es?0:1;
      const status=option.id===data.options[0].id?null:compareEnvironmentalBasis(base,selected);
      return <section className="cy-option-definition" key={option.id}>
        <h4>{displayOptionName(option,locale)}</h4>
        {status&&<p role="status" className={status.status==='declaredComparable'?'cy-help':'cy-error'}>
          {status.status==='declaredComparable'
            ?t('Los metadatos declarados coinciden (pendiente de verificar fuentes y factores).',
              'Declared metadata match (sources and factors still need independent verification).')
            :t('Inventarios NO comparables o incompletos: ','Inventories incompatible or incomplete: ')+status.issues.map(issue=>localizeCaseDiagnostic(issue,locale)).join('; ')}
        </p>}
        <div className="cy-field-grid">
          {fields.map(([key,nameEs,nameEn])=><label className="cy-field" key={key}>
            <span>{t(nameEs,nameEn)}</span>
            <input value={selected[key]} maxLength={1200} onChange={e=>patch(option.id,key,e.target.value)}/>
          </label>)}
          <label className="cy-field"><span>{t('Incertidumbre relativa declarada (±%; opcional)','Declared relative inventory uncertainty (±%; optional)')}</span>
            <input type="number" min="0" max="100" step="any" value={selected.relativeUncertaintyPercent??''}
              placeholder={t('No evaluada','Not assessed')}
              onChange={e=>{
                const raw=e.target.value,value=raw===''?null:Number(raw);
                if(value===null||Number.isFinite(value)&&value>=0&&value<=100)
                  patch(option.id,'relativeUncertaintyPercent',value);
              }}/>
            <small>{t('Margen determinista, no intervalo de confianza. Declara los márgenes en referencia y alternativa para comprobar si la mejora resiste la incertidumbre.',
              'Deterministic margin, not a confidence interval. Declare both baseline and option margins to test whether the improvement withstands uncertainty.')}</small>
          </label>
          <label className="cy-field"><span>{t('Evidencia de metodología','Methodology evidence')}</span>
            <select value={selected.evidenceId} onChange={e=>patch(option.id,'evidenceId',e.target.value)}>
              <option value="">{t('Sin fuente asociada','No supporting source')}</option>
              {data.evidence.map(e=><option value={e.id} key={e.id}>{e.title||e.id}</option>)}
            </select>
          </label>
        </div>
        <details className="cy-panel" data-testid={'environment-quality-'+option.id}>
          <summary><strong>{t('Alcance del servicio y calidad de datos (opcional)','Service scope and data quality (optional)')}</strong></summary>
          {selected.review&&<button type="button" onClick={()=>setData(current=>({...current,
            environmentalBasis:current.environmentalBasis.map(x=>{
              if(x.optionId!==option.id)return x;
              const {review:_review,...rest}=x;
              return rest;
            })}))}>{t('Eliminar esta revisión opcional','Clear this optional review')}</button>}
          <p className="cy-help">{t('Si inicias la revisión de una alternativa, declara el nivel de estudio y los mismos requisitos de servicio, duración y exclusiones para las dos opciones comparadas.','Once you start reviewing an option, declare the study level and matching service requirements, duration and exclusions for both compared options.')}</p>
          <p>{t('Cribado ASRI inspirado en ESSB-HB-U-005, anexo B. No es el DQR oficial ESA: no existe árbol de producto ni ponderación por impactos.','ASRI screening inspired by ESSB-HB-U-005, Annex B. Not official ESA DQR: no product tree or impact weighting.')}</p>
          <div className="cy-field-grid">
            <label className="cy-field"><span>{t('Nivel del estudio ambiental','Environmental study level')}</span>
              <select value={review.level} onChange={e=>patchReview(option.id,r=>({...r,level:e.target.value as AssessmentLevel}))}>
                {Object.entries(levelNames).map(([id,labels])=><option key={id} value={id}>{labels[lang]}</option>)}
              </select>
            </label>
            {([['serviceRequirement','Prestación y requisito técnico equivalente','Equivalent service and technical requirement'],
              ['serviceDuration','Duración de la prestación (vida útil, horas, ciclos)','Service duration (life, hours, cycles)'],
              ['exclusions','Exclusiones justificadas (indicar ninguna si procede)','Justified exclusions (state none if applicable)']] as const).map(([key,a,b])=>
                <label key={key} className="cy-field"><span>{t(a,b)}</span>
                  <input value={review[key]} maxLength={1200} onChange={e=>patchReview(option.id,r=>({...r,[key]:e.target.value}))}/>
                </label>)}
          </div>
          <p className="cy-help">{environmentalClaimBoundary(selected.review,locale)}</p>
          <p>{t('Valora según la procedencia y representatividad de los datos. 1–2: datos primarios predominantes; 3: estimaciones justificadas; 4–5: proxies de baja calidad. Un dato ausente o exclusión no justificada recibe 5 en este cribado; No aplica solo se excluye con justificación.','Rate source and representativeness. 1–2: predominantly primary data; 3: justified estimates; 4–5: low-quality proxies. A data gap or unjustified exclusion receives 5 in this screening; not applicable is excluded only with rationale.')}</p>
          <p role="status" className={quality.complete?'cy-help':'cy-error'}>
            {t('Indicador orientativo ASRI (1 mejor, 5 peor): ','ASRI screening indicator (1 best, 5 worst): ')}
            {quality.score===null?t('Sin evaluar','Not assessed'):quality.score.toFixed(2)}{' · '}
            {quality.gaps.length} {t('actividades pendientes o sin justificar','unassessed or unjustified activities')}
          </p>
          {ACTIVITIES.map((id:ActivityId)=>{
            const row=review.activities[id]??{rating:'unknown' as const,rationale:''};
            return <div key={id} className="cy-field-grid">
              <label className="cy-field"><span>{activityNames[id][lang]}</span>
                <select value={row.rating} onChange={e=>patchReview(option.id,r=>({...r,activities:{...r.activities,[id]:{...row,rating:e.target.value as ActivityRating}}}))}>
                  {(['unknown','gap','na','1','2','3','4','5'] as const).map(value=><option key={value} value={value}>{ratingNames[value][lang]}</option>)}
                </select>
              </label>
              <label className="cy-field"><span>{t('Justificación / referencia de datos','Rationale / data reference')}</span>
                <input value={row.rationale} maxLength={1200} onChange={e=>patchReview(option.id,r=>({...r,activities:{...r.activities,[id]:{...row,rationale:e.target.value}}}))}/>
              </label>
            </div>;
          })}
          <p className="cy-help">{t('El indicador no mide el impacto ambiental ni acredita una mejora. La metodología debe validarse por especialistas.','This indicator does not measure environmental impact or substantiate an improvement. Specialists must validate the methodology.')}</p>
        </details>
      </section>;
    })}
    <p className="cy-help">{t('Aunque coincidan los metadatos, deben revisarse los factores de emisión y calidad, representatividad, incertidumbres y límites del análisis por especialistas. Ningún resultado se convierte automáticamente en beneficio validado.',
      'Even with matching metadata, qualified specialists must review factor quality, representativeness, uncertainty and analysis limitations. No output automatically becomes a validated benefit.')}</p>
  </details>;
}
