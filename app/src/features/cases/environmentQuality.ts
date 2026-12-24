/**
 * ESA ESSB-HB-U-005 Issue 2, Annex B (pp. 121–136), Annex D and §8.2.3.
 * ASRI screening adaptation only: user-declared, unweighted activity review.
 * No product tree, characterised impact weighting or independent LCA verification.
 */
export const ACTIVITIES = [
  'materials','processes','office','travel','transport','testing','cleanroom','maintenance','endOfLife'
] as const;
export type ActivityId=typeof ACTIVITIES[number];
export type ActivityRating='unknown'|'gap'|'na'|'1'|'2'|'3'|'4'|'5';
export type AssessmentLevel='notDeclared'|'boundedInventory'|'simplifiedLca'|'fullLca';
export interface ActivityReview { rating:ActivityRating; rationale:string }
export interface EnvironmentalReview {
  level:AssessmentLevel;
  serviceRequirement:string;
  serviceDuration:string;
  exclusions:string;
  activities:Partial<Record<ActivityId,ActivityReview>>;
}
export const emptyEnvironmentalReview=():EnvironmentalReview=>({
  level:'notDeclared',serviceRequirement:'',serviceDuration:'',exclusions:'',activities:{}
});
export const activityNames:Record<ActivityId,[string,string]>={
  materials:['Materiales y componentes','Materials and components'],
  processes:['Procesos, consumibles y energía','Processes, consumables and energy'],
  office:['Trabajo de oficina / instalaciones','Office work / facilities'],
  travel:['Desplazamientos del personal','Staff travel'],
  transport:['Transporte y logística','Transport and logistics'],
  testing:['Ensayos','Testing'],
  cleanroom:['Sala limpia (si procede)','Cleanroom (where applicable)'],
  maintenance:['Uso, mantenimiento y reparación (adaptación aeronáutica)','Use, maintenance and repair (aviation adaptation)'],
  endOfLife:['Fin de vida (adaptación aeronáutica)','End of life (aviation adaptation)']
};
export const levelNames:Record<AssessmentLevel,[string,string]>={
  notDeclared:['Nivel no declarado','Level not declared'],
  boundedInventory:['Inventario ambiental acotado','Bounded environmental inventory'],
  simplifiedLca:['ACV simplificado declarado','Declared simplified LCA'],
  fullLca:['ACV completo declarado (no verificado por ASRI)','Declared full LCA (not verified by ASRI)']
};
export const ratingNames:Record<ActivityRating,[string,string]>={
  unknown:['Sin evaluar','Not assessed'],gap:['Dato ausente','Data gap'],na:['No aplica (justificar)','Not applicable (justify)'],
  '1':['1 - Muy buena','1 - Very good'],'2':['2 - Buena','2 - Good'],
  '3':['3 - Aceptable','3 - Acceptable'],'4':['4 - Baja','4 - Poor'],'5':['5 - Muy baja','5 - Very poor']
};
export function evaluateActivityReview(review?:EnvironmentalReview){
  const applicable:number[]=[];
  const gaps:ActivityId[]=[];
  const started=!!review&&Object.keys(review.activities).length>0;
  for(const id of ACTIVITIES){
    const row=review?.activities[id];
    const justified=!!row?.rationale.trim();
    if(row?.rating==='na'&&justified)continue;
    if(!row||row.rating==='unknown'||row.rating==='gap'||row.rating==='na'||!justified){
      gaps.push(id);applicable.push(5);
    }else applicable.push(Number(row.rating));
  }
  return {score:started&&applicable.length?applicable.reduce((a,b)=>a+b,0)/applicable.length:null,
    gaps, applicable:applicable.length, complete:started&&applicable.length>0&&gaps.length===0};
}
export function validateEnvironmentalReview(value:unknown):EnvironmentalReview|undefined{
  if(value===undefined)return undefined;
  if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Invalid environmental quality review');
  const x=value as Partial<EnvironmentalReview>;
  if(typeof x.level!=='string'||!Object.keys(levelNames).includes(x.level)||
    [x.serviceRequirement,x.serviceDuration,x.exclusions].some(v=>typeof v!=='string'||v.length>1200)||
    !x.activities||typeof x.activities!=='object'||Array.isArray(x.activities))
    throw new Error('Invalid environmental quality review');
  for(const [id,row] of Object.entries(x.activities)){
    if(!ACTIVITIES.includes(id as ActivityId)||!row||typeof row!=='object'||
      typeof row.rating!=='string'||!Object.keys(ratingNames).includes(row.rating)||typeof row.rationale!=='string'||row.rationale.length>1200)
      throw new Error('Invalid environmental activity review');
  }
  return x as EnvironmentalReview;
}
/** Intentionally cannot grant approval or certify an environmental claim. */
export function environmentalClaimBoundary(review:EnvironmentalReview|undefined,locale:'es'|'en'){
  const es=locale==='es',idx=es?0:1;
  const level=review?.level??'notDeclared';
  return levelNames[level][idx]+'. '+(level==='fullLca'
    ?(es?'La revisión independiente, el alcance y la autorización de comunicación deben verificarse fuera de ASRI.':'Independent review, scope and communication approval must be verified outside ASRI.')
    :(es?'Uso preliminar para decisión interna; no comunicar como beneficio ambiental demostrado.':'Preliminary internal decision support; do not communicate as a demonstrated environmental benefit.'));
}
export function environmentalReviewReport(review:EnvironmentalReview|undefined,locale:'es'|'en'):string[]{
  const es=locale==='es',idx=es?0:1;
  const result=evaluateActivityReview(review);
  const none=es?'no declarado':'not declared';
  const lines=[
    environmentalClaimBoundary(review,locale),
    (es?'Requisito de servicio: ':'Service requirement: ')+(review?.serviceRequirement||none),
    (es?'Duración del servicio: ':'Service duration: ')+(review?.serviceDuration||none),
    (es?'Exclusiones y justificación: ':'Exclusions and rationale: ')+(review?.exclusions||none),
    (es?'Indicador orientativo ASRI (1 mejor, 5 peor; NO DQR oficial ESA): ':'ASRI screening indicator (1 best, 5 worst; NOT official ESA DQR): ')+(result.score===null?none:result.score.toFixed(2)),
    (es?'Actividades sin evaluar, sin datos o sin justificación: ':'Unassessed, missing or unjustified activities: ')+(result.gaps.map(id=>activityNames[id][idx]).join(', ')||'—')
  ];
  if(review)for(const id of ACTIVITIES){
    const row=review.activities[id];
    lines.push('- '+activityNames[id][idx]+': '+ratingNames[row?.rating??'unknown'][idx]+'; '+(row?.rationale||none));
  }
  return lines;
}
