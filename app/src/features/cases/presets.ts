import { createCase, type CaseKind, type StrategicCase } from './model';

export type PresetKey = Exclude<CaseKind,'general'>;

interface Preset {
  title:string; programme:string; scenario:string; decision:string; initiative:string;
  vulnerability:string; mechanism:string; boundary:string; timeHorizon:string;
  names:[string,string,string];
  explanations:[string,string,string];
  // Every number is deliberately fictional: not Airbus, supplier, programme or customer data.
  values:[number[],number[],number[]];
}
export const PRESETS: Record<PresetKey,Preset> = {
  ecodesign:{
    title:'Eurodrone · Eco-design and critical material dependencies',
    programme:'Hypothetical Eurodrone support subsystem — no programme data',
    scenario:'A fictional support-system component has stopped working. Its support function must be restored within 100 days. Replacing it depends on a new component, while qualified repair also faces a critical supply lead time. Could repair, or repair with an alternative supply route, restore the function sooner?',
    decision:'Could a qualified repair and multiple sourcing strategy reduce vulnerability in long-term support?',
    initiative:'Evaluate repairability, traceable material options and qualified alternative sourcing for ONE support component. Engineering defines qualification, Procurement verifies independent supply options and In-Service assesses recovery and maintainability.',
    vulnerability:'Long replenishment time and dependence on scarce, concentrated supply sources.',
    mechanism:'A qualified repair or alternate supply pathway could avoid some new material and shorten replacement delays.',
    boundary:'Same fictional component, same functional requirement and support horizon. Any design change must pass programme controls.',
    timeHorizon:'Illustrative 12-month support period',
    names:['Conventional replacement','Qualified repair option','Repair plus alternate supplier'],
    explanations:['Single-source new component only','Use authorised repair where feasible','Combine repair capability with an additional qualified supply route'],
    values:[[110,1,18,195000],[78,1,12,175000],[64,2,14,210000]]
  },
  climate:{
    title:'Ground-support climate adaptation · Extreme-heat scenario',
    programme:'Hypothetical aircraft ground-support activity',
    scenario:'During a fictional extreme-heat episode, a ground-support system overheats and the support activity is interrupted. The target is to restore service within 24 hours. Should we keep the current configuration, protect the equipment or combine protection with changed operating procedures?',
    decision:'Which adaptation better preserves a defined support activity during an extreme-heat event?',
    initiative:'Evaluate equipment hardening, revised maintenance and protective infrastructure under a fixed heat scenario. Identify the hazard, exposed ground-support function, vulnerability, residual risk and evidence required.',
    vulnerability:'Weather-related disruption and slower restoration of the same service.',
    mechanism:'Tested mitigations may preserve service hours and reduce recovery time; added material and investment have trade-offs.',
    boundary:'Same fictional 10-day heat event, base, mission profile and scope. No fleet-wide availability inference.',
    timeHorizon:'One defined 10-day event',
    names:['Current configuration','Equipment hardening','Hardening plus operating changes'],
    explanations:['Existing operational restrictions','Thermal protection for critical equipment','Thermal protection and revised support practices'],
    values:[[68,30,0,0],[83,18,550,175000],[89,12,850,270000]]
  },
  saf:{
    title:'SAF · Fuel-supply resilience for an equivalent mission',
    programme:'Hypothetical military aviation base and mission — no fleet approval inferred',
    scenario:'During planning for a fictional mission, the team identifies a risk of not obtaining the required fuel in time through the current supply route. The supply-recovery target is 15 days. We compare the existing contract with possible SAF routes, subject to fuel compatibility, qualification and availability.',
    decision:'Could an authorised SAF supply route reduce lifecycle impact while preserving fuel availability?',
    initiative:'Assess authorised fuel blends, contracts, traceability and a fallback supply route before deployment. Examine energy security through independent supply, stock availability and contingency arrangements; no Arctic operating or fuel qualification is modelled.',
    vulnerability:'Limited suppliers, uncertain availability, incremental costs and platform-specific approvals.',
    mechanism:'A documented low-carbon fuel pathway might lower lifecycle emissions; diversified supply could improve access if approved.',
    boundary:'Same fictional mission energy demand and boundaries; values do not indicate SAF certification or military fuel availability.',
    timeHorizon:'One equivalent mission and annual supply planning',
    names:['Current fuel contract','SAF from one supplier','SAF plus contingency supply'],
    explanations:['Current approved fuel under a single supply arrangement','Hypothetical SAF route requiring platform approval','Hypothetical SAF route with independently contracted fallback'],
    values:[[92,1,10000,32000],[75,1,6500,42000],[96,2,7100,48500]]
  },
  wildfire:{
    title:'Wildfires · Connected detection and emergency response',
    programme:'Hypothetical multi-agency fire-response exercise',
    scenario:'In a fictional wildfire-response exercise, an actionable alert is delayed by fragmented observations and unreliable communications. The goal is to have useful information available within 30 minutes. We compare the current process with integrated observations and a more resilient communications route.',
    decision:'Can integrated satellite/airborne intelligence improve actionable alert time without weakening communications?',
    initiative:'Compare existing reporting with an integrated observation and emergency coordination information flow. Evaluate alert latency alongside false-alert rate and communication uptime; these last two are separately declared, not calculated by the recovery model.',
    vulnerability:'Delayed alerts, fragmented information, unreliable communications and false positives.',
    mechanism:'Faster validated information sharing may reduce alert latency; false alarms and cost need explicit measurement.',
    boundary:'Same fictional exercise area, fire events and emergency teams. No claims on hectares saved or casualty reduction.',
    timeHorizon:'One controlled operational exercise',
    names:['Existing coordination','Integrated observation feeds','Integration plus resilient communications'],
    explanations:['Conventional monitoring and radio reporting','Joint satellite / airborne observation flow','Joint observation with redundancy of critical communications'],
    values:[[40,82,15,35000],[19,84,10,85000],[15,97,8,120000]]
  }
};


// Localised case briefs: all values remain invented in both languages.
const ES_PRESETS: Record<PresetKey,Omit<Preset,'values'>> = {
  ecodesign:{
    title:'Eurodrone · Ecodiseño y dependencia de materiales críticos',
    programme:'Subsistema hipotético de soporte de Eurodrone — sin datos del programa',
    scenario:'En un ejercicio ficticio de soporte de Eurodrone, un componente de un subsistema de apoyo se ha averiado. Hay que restablecer su función en un máximo de 100 días. Sustituirlo depende de recibir una pieza nueva; repararlo requiere una intervención cualificada y también tiene un plazo de suministro. ¿Qué opción permite recuperar antes el servicio?',
    decision:'¿Podría una reparación cualificada y la diversificación de suministro reducir vulnerabilidades del soporte a largo plazo?',
    initiative:'Evaluar reparabilidad, alternativas de materiales trazables y abastecimiento cualificado de un único componente de soporte. Ingeniería define la cualificación, Compras verifica fuentes independientes e In-Service evalúa la recuperación y mantenibilidad.',
    vulnerability:'Plazos prolongados de reposición y dependencia de fuentes de suministro concentradas.',
    mechanism:'Una reparación aprobada o un proveedor alternativo podría reducir reposiciones y necesidades de material nuevo.',
    boundary:'Mismo componente ficticio, función equivalente y horizonte de soporte. Cualquier cambio requiere control formal del programa.',
    timeHorizon:'Periodo hipotético de soporte de 12 meses',
    names:['Sustitución convencional','Reparación cualificada','Reparación y proveedor alternativo'],
    explanations:['Componente nuevo con una única fuente','Reparación autorizada cuando resulte viable','Reparación más una fuente de suministro adicional cualificada']
  },
  climate:{
    title:'Adaptación climática · Escenario de calor extremo',
    programme:'Actividad hipotética de soporte de aeronaves en tierra',
    scenario:'Durante un episodio simulado de calor extremo, un equipo de apoyo en tierra se sobrecalienta e interrumpe una actividad de soporte. El objetivo es restablecerla en 24 horas. Comparamos la configuración actual, la protección térmica del equipo y esa protección combinada con cambios operativos.',
    decision:'¿Qué medida protege mejor la actividad de soporte durante un episodio de calor extremo?',
    initiative:'Evaluar protección térmica de equipos, mantenimiento adaptado e infraestructura de apoyo bajo el mismo episodio. Identificar amenaza, función de apoyo expuesta, vulnerabilidad, riesgo residual y evidencias necesarias.',
    vulnerability:'Interrupciones por meteorología extrema y recuperación lenta del servicio.',
    mechanism:'Las medidas probadas podrían conservar horas de servicio y acelerar la recuperación, con costes y consumo de materiales adicionales.',
    boundary:'Mismo episodio ficticio de calor de 10 días, base y perfil de misión. No extrapolar a disponibilidad de flota.',
    timeHorizon:'Un episodio de 10 días',
    names:['Configuración actual','Protección térmica del equipo','Protección y cambios operativos'],
    explanations:['Restricciones operativas existentes','Protección térmica de equipamiento crítico','Protección térmica y procedimientos de soporte adaptados']
  },
  saf:{
    title:'SAF · Resiliencia de abastecimiento para una misión equivalente',
    programme:'Base y misión militar hipotéticas — sin asumir aprobación de la flota',
    scenario:'Al preparar una misión ficticia, aparece el riesgo de no recibir a tiempo el combustible necesario por la dependencia de una ruta de suministro. El plazo objetivo es de 15 días. Comparamos el contrato actual con posibles vías de SAF, siempre condicionadas a autorización técnica y disponibilidad.',
    decision:'¿Puede una vía autorizada de SAF reducir el impacto de ciclo de vida sin comprometer la disponibilidad de combustible?',
    initiative:'Evaluar mezclas autorizadas, contratos, trazabilidad y suministro de contingencia antes de desplegar. Examinar la seguridad energética mediante suministro independiente, reservas y contingencias; no se modelizan operaciones en el Ártico ni cualificación del combustible.',
    vulnerability:'Proveedores limitados, disponibilidad incierta, costes adicionales y autorizaciones específicas por plataforma.',
    mechanism:'Una vía de combustible de menor huella podría reducir emisiones; la diversificación podría mejorar acceso si está autorizada.',
    boundary:'Misma demanda energética y alcance ficticios por misión; las cifras no indican certificación ni disponibilidad militar real.',
    timeHorizon:'Una misión equivalente y planificación anual de suministro',
    names:['Contrato de combustible actual','SAF de un solo proveedor','SAF y suministro alternativo'],
    explanations:['Combustible autorizado actual con una única fuente','SAF hipotético sujeto a aprobación de plataforma','SAF hipotético con respaldo contratado de modo independiente']
  },
  wildfire:{
    title:'Incendios forestales · Detección y respuesta conectada',
    programme:'Ejercicio hipotético de emergencias con múltiples organismos',
    scenario:'En un simulacro ficticio de incendio forestal, la alerta útil para los equipos de respuesta llega tarde porque la información está dispersa y las comunicaciones son vulnerables. El objetivo es disponer de una alerta en 30 minutos. Se comparan los medios actuales con observación integrada y comunicaciones redundantes.',
    decision:'¿Puede la integración de datos aéreos y satelitales acelerar alertas útiles sin debilitar las comunicaciones?',
    initiative:'Comparar avisos actuales con observación integrada y coordinación de emergencias. Evaluar el tiempo de alerta junto con la tasa de falsas alarmas y la disponibilidad de comunicaciones; estos dos últimos son datos declarados, no calculados por el modelo de recuperación.',
    vulnerability:'Avisos tardíos, información fragmentada, interrupciones de comunicaciones y falsos positivos.',
    mechanism:'El intercambio de información validada podría reducir latencia, siempre que se controlen falsas alarmas y costes.',
    boundary:'Misma zona ficticia, incidencias y equipos. No atribuir hectáreas salvadas ni reducción de víctimas.',
    timeHorizon:'Un ejercicio operacional controlado',
    names:['Coordinación actual','Observación integrada','Integración y comunicaciones redundantes'],
    explanations:['Vigilancia y comunicación convencional por radio','Intercambio conjunto de información aérea y satelital','Observación conjunta con redundancia de comunicaciones']
  }
};
export function presetTitle(kind:PresetKey,locale:'es'|'en'):string {
  return locale==='es'?ES_PRESETS[kind].title:PRESETS[kind].title;
}


/**
 * Synthetic inputs for the shared advanced simulator. All four example families
 * have the exact same parameter catalogue. Not-applicable controls remain null.
 * No value is a programme/supplier observation or empirical calibration.
 */
const EXAMPLE_CONTROLS:Record<PresetKey,Record<string,[number,number,number]>>={
  ecodesign:{
    baseRecovery:[100,65,50],supplyLead:[110,78,64],recoveryTarget:[100,100,100],
    technicalSuccess:[75,90,95],failureDelay:[35,28,23],
    shockProbability:[45,28,20],shockDelay:[50,40,20],
    baseCost:[195000,175000,210000],logisticsCost:[5000,6000,7000],
    shockSurcharge:[20000,15000,12000],failureCost:[25000,12000,8000],
    cancellationProbability:[15,20,10],cancellationFee:[15000,9000,10000],
    materialKg:[18,12,14],wasteKg:[8,3,4],ghgKg:[200,145,170],lifeExtension:[0,500,600]
  },
  climate:{
    baseRecovery:[30,18,12],recoveryTarget:[24,24,24],
    technicalSuccess:[75,85,93],failureDelay:[15,12,8],
    shockProbability:[50,38,27],shockDelay:[16,12,8],
    baseCost:[45000,65000,70000],logisticsCost:[4000,5000,5000],
    investmentCost:[0,100000,200000],shockSurcharge:[20000,15000,12000],
    materialKg:[0,550,850],ghgKg:[1200,1500,2100]
  },
  saf:{
    baseRecovery:[15,12,10],supplyLead:[20,18,14],recoveryTarget:[15,15,15],
    technicalSuccess:[95,80,90],failureDelay:[10,12,8],
    shockProbability:[30,35,20],shockDelay:[15,15,12],
    baseCost:[32000,42000,48500],logisticsCost:[2000,3000,4000],
    investmentCost:[0,6000,10000],shockSurcharge:[5000,9000,7000],
    reservationFee:[0,1000,1500],cancellationProbability:[10,25,15],
    cancellationFee:[2000,4000,3000],ghgKg:[10000,6500,7100]
  },
  wildfire:{
    baseRecovery:[40,19,15],recoveryTarget:[30,30,30],
    technicalSuccess:[85,90,96],failureDelay:[20,15,12],
    shockProbability:[25,20,12],shockDelay:[20,18,12],
    baseCost:[35000,85000,120000],logisticsCost:[3000,7000,10000],
    investmentCost:[0,20000,35000],shockSurcharge:[10000,12000,8000],
    ghgKg:[5000,7000,9000]
  }
};

/**
 * A COMPLETE, FICTIONAL evidence trail for the Eurodrone learning exercise.
 *
 * These reference numbers are intentionally generated exercise artefacts, not
 * Airbus documents. The reviewer and approval gates represent a SIMULATED
 * tabletop verification, NEVER real engineering qualification or validation.
 * "estimate" is deliberate: no made-up source is marked as observed data.
 * The case remains hypothetical and canDescribeAsMeasured remains false.
 *
 * Six synthetic dossiers x three options = 18 reviewed-in-exercise records,
 * covering all 17 applicable universal inputs in all three options.
 */
function populateEurodroneExercise(result:StrategicCase,locale:'es'|'en'):void {
  const es=locale==='es';
  const groups={
    operational:{
      code:'OPS',
      es:'Definición del perímetro, unidad funcional y plazos comparables',
      en:'Comparable boundary, functional unit and schedule assumptions',
      ownerEs:'Equipo de análisis del ejercicio (ficticio)',
      ownerEn:'Exercise analysis team (fictional)'
    },
    technical:{
      code:'TEC',
      es:'Evaluación simulada de reparabilidad y contingencia técnica',
      en:'Simulated repairability and technical contingency assessment',
      ownerEs:'Equipo técnico del ejercicio (ficticio)',
      ownerEn:'Exercise technical team (fictional)'
    },
    supply:{
      code:'SUM',
      es:'Evaluación simulada de concentración de proveedores y disrupciones',
      en:'Simulated supplier concentration and disruption assessment',
      ownerEs:'Equipo de compras del ejercicio (ficticio)',
      ownerEn:'Exercise sourcing team (fictional)'
    },
    economic:{
      code:'ECO',
      es:'Estimación simulada de costes y sobrecostes por alternativa',
      en:'Simulated costs and conditional expenses by option',
      ownerEs:'Equipo económico del ejercicio (ficticio)',
      ownerEn:'Exercise finance team (fictional)'
    },
    contract:{
      code:'CON',
      es:'Supuestos contractuales ficticios y penalizaciones',
      en:'Fictional contractual commitments and cancellation charges',
      ownerEs:'Equipo contractual del ejercicio (ficticio)',
      ownerEn:'Exercise contract team (fictional)'
    },
    environmental:{
      code:'AMB',
      es:'Inventario ambiental supuesto: materiales, residuos, GEI y vida útil',
      en:'Assumed environmental inventory: material, waste, GHG and service life',
      ownerEs:'Equipo ambiental del ejercicio (ficticio)',
      ownerEn:'Exercise environment team (fictional)'
    }
  } as const;
  type Group=keyof typeof groups;
  const groupFor:Record<string,Group>={
    baseRecovery:'operational',supplyLead:'operational',recoveryTarget:'operational',
    technicalSuccess:'technical',failureDelay:'technical',failureCost:'technical',
    shockProbability:'supply',shockDelay:'supply',shockSurcharge:'supply',
    baseCost:'economic',logisticsCost:'economic',investmentCost:'economic',
    reservationFee:'contract',cancellationProbability:'contract',cancellationFee:'contract',
    materialKg:'environmental',wasteKg:'environmental',ghgKg:'environmental',
    lifeExtension:'environmental'
  };
  const optionLabels=es?['situación actual','reparación cualificada','reparación y suministro alternativo']:
    ['current baseline','qualified repair','repair and alternate sourcing'];
  result.owner=es?'Equipo responsable del ejercicio Eurodrone (ficticio)':
    'Eurodrone exercise case team (fictional)';
  result.gates={
    comparableBoundary:true,
    technicalEligibility:true,
    measurementMethod:true,
    independentReview:true
  }; // These four gates have been ticked ONLY within the fictional tabletop exercise.
  result.evidence=[];
  const keys=Object.keys(groups) as Group[];
  for(let optionIndex=0;optionIndex<result.options.length;optionIndex++){
    const option=result.options[optionIndex];
    const suffix=['REF','A','B'][optionIndex];
    for(const group of keys){
      const def=groups[group];
      const id='SIM-EURO-'+def.code+'-'+suffix;
      result.evidence.push({
        id,
        title:(es?'EJERCICIO SIMULADO · ':'SIMULATED EXERCISE · ')+(es?def.es:def.en)+
          ' — '+optionLabels[optionIndex],
        reference:'SIM-EURO-'+def.code+'-'+suffix+'-v1 '+(es?'(ficticio)':'(fictional)'),
        owner:es?def.ownerEs:def.ownerEn,
        reviewer:es?'Revisión metodológica del ejercicio (ficticia)':
          'Exercise methodology reviewer (fictional)',
        reviewedOn:'2026-11-01',
        status:'reviewed', // Reviewed IN THE EXERCISE, not reviewed by Airbus.
        nature:'estimate', // Never claim these are observations.
        limitations:es?
          'DOCUMENTO FICTICIO SIN EXISTENCIA EXTERNA. Revisión exclusivamente simulada para enseñar las etapas de ASRI. No certifica resultados, autorizaciones de Ingeniería, aprobaciones de programa ni decisiones del cliente.':
          'FICTIONAL RECORD WITH NO EXTERNAL DOCUMENT. Review is simulated only to demonstrate the ASRI workflow. It does not certify outcomes, engineering qualification, programme approvals or customer decisions.'
      });
    }
    option.parameterValues=Object.fromEntries(Object.entries(option.parameterValues).map(([id,value])=>{
      const group=groupFor[id];
      const evidenceId=result.parameters[id].applicability==='applies' && group
        ?'SIM-EURO-'+groups[group].code+'-'+suffix:'';
      return [id,{...value,evidenceId}];
    }));
    // Also cover the four retained input metrics for backward-compatible JSON.
    option.measures=Object.fromEntries(Object.entries(option.measures).map(([id,value])=>[
      id,{...value,evidenceId:'SIM-EURO-'+
        groups[id==='cost'?'economic':id==='environment'?'environmental':'operational'].code+'-'+suffix}
    ]));
  }
}


/**
 * Fully worked, explicitly simulated evidence and methodology checks for
 * climate adaptation, SAF and wildfire examples. These are exercise records
 * only: they do NOT assert the existence of Airbus documents, observations,
 * technical approvals, fuel certifications or operational performance.
 * Keeping nature='estimate' and hypothetical=true prevents any live claim.
 */
function populateOtherSimulatedExercise(result:StrategicCase,kind:'climate'|'saf'|'wildfire',locale:'es'|'en'):void{
  const es=locale==='es';
  const kindCode={climate:'CLIM',saf:'SAF',wildfire:'FIRE'}[kind];
  const kindLabel={
    climate:es?'Adaptación climática: calor extremo':'Climate adaptation: extreme heat',
    saf:es?'SAF: suministro de combustible':'SAF: fuel supply',
    wildfire:es?'Incendios forestales: observación y respuesta':'Wildfires: observation and response'
  }[kind];
  const families={
    OPS:{es:'Perímetro, función equivalente y condiciones operativas',en:'Comparable boundary, operating scope and timelines',ownerEs:'Equipo de operaciones del ejercicio (ficticio)',ownerEn:'Exercise operations team (fictional)'},
    TEC:{es:'Viabilidad y riesgos técnicos simulados',en:'Simulated technical feasibility and failure risks',ownerEs:'Equipo técnico del ejercicio (ficticio)',ownerEn:'Exercise engineering team (fictional)'},
    SUM:{es:'Exposición a interrupciones y continuidad del suministro o servicio',en:'Disruption exposure and continuity of supply or service',ownerEs:'Equipo de resiliencia del ejercicio (ficticio)',ownerEn:'Exercise resilience team (fictional)'},
    ECO:{es:'Estimación de costes e inversiones por escenario',en:'Estimated scenario costs and investments',ownerEs:'Equipo financiero del ejercicio (ficticio)',ownerEn:'Exercise finance team (fictional)'},
    CON:{es:'Condiciones y compromisos contractuales simulados',en:'Simulated contracts and commitments',ownerEs:'Equipo de contratación del ejercicio (ficticio)',ownerEn:'Exercise contracts team (fictional)'},
    AMB:{es:'Inventario ambiental y perímetro de comparación',en:'Environmental inventory and comparison boundary',ownerEs:'Equipo de sostenibilidad del ejercicio (ficticio)',ownerEn:'Exercise sustainability team (fictional)'}
  } as const;
  type Family=keyof typeof families;
  const familyByParameter:Record<string,Family>={
    baseRecovery:'OPS',supplyLead:'OPS',recoveryTarget:'OPS',
    technicalSuccess:'TEC',failureDelay:'TEC',failureCost:'TEC',
    shockProbability:'SUM',shockDelay:'SUM',shockSurcharge:'SUM',
    baseCost:'ECO',logisticsCost:'ECO',investmentCost:'ECO',
    reservationFee:'CON',cancellationProbability:'CON',cancellationFee:'CON',
    materialKg:'AMB',wasteKg:'AMB',ghgKg:'AMB',lifeExtension:'AMB'
  };
  const active=Object.keys(result.parameters).filter(id=>result.parameters[id].applicability==='applies');
  const usedFamilies=(Object.keys(families) as Family[]).filter(group=>active.some(id=>familyByParameter[id]===group));
  result.owner=es
    ?'Equipo responsable del ejercicio '+kindLabel+' (ficticio)'
    :'Exercise team responsible for '+kindLabel+' (fictional)';
  result.gates={
    comparableBoundary:true,
    technicalEligibility:true,
    measurementMethod:true,
    independentReview:true
  }; // All four checks are completed IN THE SIMULATED EXERCISE only.
  result.evidence=[];
  for(let index=0;index<result.options.length;index++){
    const option=result.options[index];
    const optionCode=['REF','A','B'][index];
    for(const group of usedFamilies){
      const definition=families[group];
      const id='SIM-'+kindCode+'-'+group+'-'+optionCode;
      result.evidence.push({
        id,
        title:(es?'REVISIÓN SIMULADA · ':'SIMULATED REVIEW · ')+
          (es?definition.es:definition.en)+' — '+option.name,
        reference:id+'-v1 '+(es?'(ficticio)':'(fictional)'),
        owner:es?definition.ownerEs:definition.ownerEn,
        reviewer:es?'Responsable independiente del ejercicio (ficticio)':
          'Independent exercise reviewer (fictional)',
        reviewedOn:'2026-11-01',
        status:'reviewed',
        nature:'estimate',
        limitations:es
          ?'REGISTRO DIDÁCTICO FICTICIO; NO EXISTE DOCUMENTO DE FUENTE. Revisión exclusivamente simulada. No demuestra resultados reales, ensayos, certificación del combustible, autorización técnica, rendimiento operativo ni aprobación del cliente.'
          :'FICTIONAL TRAINING RECORD; NO SOURCE DOCUMENT EXISTS. Simulated review only. Does not establish actual results, tests, fuel certification, technical authorisation, operational performance or customer approval.'
      });
    }
    option.parameterValues=Object.fromEntries(Object.entries(option.parameterValues).map(([id,item])=>[
      id,{...item,evidenceId:result.parameters[id].applicability==='applies'
        ?'SIM-'+kindCode+'-'+familyByParameter[id]+'-'+optionCode:''}
    ]));
    // The legacy input metric fields are not used for calculated results,
    // but retain exercise traceability in exported case JSON.
    option.measures=Object.fromEntries(Object.entries(option.measures).map(([id,item])=>{
      const group:Family=id==='cost'?'ECO':id==='environment'?'AMB':'OPS';
      const chosen=usedFamilies.includes(group)?group:'OPS';
      return [id,{...item,evidenceId:'SIM-'+kindCode+'-'+chosen+'-'+optionCode}];
    }));
  }
}

export function fromPreset(kind: PresetKey, locale:'es'|'en'='en'): StrategicCase {
  const p:Preset=locale==='es'?{...ES_PRESETS[kind],values:PRESETS[kind].values}:PRESETS[kind];
  const result=createCase(kind,locale);
  result.id='SYNTH-'+kind.toUpperCase();
  result.title=p.title;result.programme=p.programme;result.scenario=p.scenario;
  result.decision=p.decision;result.initiative=p.initiative;
  result.vulnerability=p.vulnerability;result.mechanism=p.mechanism;
  result.boundary=p.boundary;result.timeHorizon=p.timeHorizon;
  result.hypothetical=true;
  result.options=result.options.map((o,i)=>({
    ...o,name:p.names[i],explanation:p.explanations[i],
    measures:Object.fromEntries(result.metrics.map((m,j)=>[m.id,{value:p.values[i][j],evidenceId:''}])),
    parameterValues:Object.fromEntries(Object.keys(o.parameterValues).map(id=>[id,{
      value:result.parameters[id].applicability==='applies'?(EXAMPLE_CONTROLS[kind][id]?.[i]??null):null,
      evidenceId:''
    }]))
  }));
  // Eurodrone is a complete learning exercise, with SIMULATED sign-offs and
  // fictional traceability; no exercise-only review is a real Airbus approval.
  if(kind==='ecodesign')populateEurodroneExercise(result,locale);
  else populateOtherSimulatedExercise(result,kind,locale);
  // Comparison metadata is consistent ONLY within the fictional exercise.
  // These are synthetic training assumptions, not ISO-compliant LCA boundaries.
  result.environmentalBasis=result.options.map(option=>({
    optionId:option.id,
    functionalUnit:locale==='es'?'Misma unidad funcional ficticia':'Same fictional functional unit',
    period:result.timeHorizon,
    boundary:result.boundary,
    inventoryMethod:locale==='es'?'Inventario ilustrativo simulado; no es un ACV':'Simulated illustrative inventory; not an LCA',
    allocationRule:locale==='es'?'Supuestos de asignación ficticios idénticos':'Identical simulated allocation assumptions',
    factorSourceVersion:'SYNTHETIC-EXERCISE-ONLY-v1',
    evidenceId:''
  }));
  return result;
}

/** Separate training case: assess a non-safety-critical product function, not aircraft performance. */
export function fromProductClimatePreset(locale:'es'|'en'='en'):StrategicCase{
  const es=locale==='es', result=createCase('general',locale);
  result.id='PILOT-PRODUCT-CLIMATE';
  result.hypothetical=true;
  result.title=es?'Resiliencia climática del producto · Ejercicio de adaptación':'Product climate resilience · Adaptation exercise';
  result.programme=es?'Subsistema ficticio no crítico para la seguridad de un producto aeronáutico genérico':'Fictional non-safety-critical subsystem of a generic aerospace product';
  result.scenario=es?'En un ejercicio ficticio de ciclo de vida, una función auxiliar del producto deja de prestar servicio tras una exposición ambiental más exigente que la hipótesis original. El equipo debe revisar el riesgo futuro y comparar tres respuestas. No se simulan prestaciones de aeronaves.':'In a fictional lifecycle exercise, an auxiliary product function stops providing its service following environmental exposure beyond the original assumption. The team must review future risk and compare three responses. Aircraft performance is not simulated.';
  result.decision=es?'¿Qué estrategia de adaptación merece una evaluación técnica formal para conservar la función durante el ciclo de vida?':'Which adaptation strategy merits formal engineering assessment to preserve the function over its lifecycle?';
  result.initiative=es?'Investigar calor extremo, cambios de densidad del aire, polvo y abrasión, y tormentas severas. Identificar exposición, vulnerabilidades, requisitos de diseño afectados, evidencias de ensayo, cambios de mantenimiento y riesgo residual.':'Investigate extreme heat, changes in air density, dust and abrasion, and severe storms. Identify exposure, vulnerabilities, affected design requirements, test evidence, maintenance changes and residual risk.';
  result.vulnerability=es?'Las condiciones ambientales futuras pueden dejar obsoletas las hipótesis de diseño y mantenimiento. Cada amenaza requiere un análisis específico; no se asigna una respuesta universal.':'Future environmental conditions may invalidate design and maintenance assumptions. Each hazard needs a specific assessment; no universal response is assumed.';
  result.mechanism=es?'La revisión de requisitos, evaluación de alternativas y verificación independiente podrían reducir la interrupción de la función. No implica cualificación, aeronavegabilidad ni aprobación de diseño.':'Requirements review, evaluation of alternatives and independent verification could reduce interruption of the function. No qualification, airworthiness or design approval is implied.';
  result.boundary=es?'Misma función auxiliar ficticia, mismo evento ambiental, periodo y objetivo de recuperación. No se extrapola a plataformas, misiones ni prestaciones de vuelo.':'Same fictional auxiliary function, environmental event, period and recovery target. No inference about platforms, missions or flight performance.';
  result.timeHorizon=es?'Un evento ficticio dentro de un ejercicio de ciclo de vida':'One fictional event within a lifecycle exercise';
  result.owner=es?'Equipo multidisciplinar del ejercicio (ficticio)':'Multidisciplinary exercise team (fictional)';
  const names=es?['Mantener el enfoque actual','Revisión de requisitos y mantenimiento','Revisión y concepto de adaptación sujeto a ensayo']:['Retain current approach','Requirements and maintenance review','Review and adaptation concept subject to testing'];
  const descriptions=es?['Conservar las hipótesis actuales; documentar el riesgo residual.','Revisar la exposición y las hipótesis, estudiar cambios de mantenimiento y establecer criterios de aceptación.','Comparar conceptos de adaptación y sus compromisos, pendientes de verificación y control formal del cambio.']:['Retain current assumptions; document residual risk.','Review exposure and assumptions, assess maintenance changes and define acceptance criteria.','Compare adaptation concepts and their trade-offs, subject to verification and formal change control.'];
  const values:Record<string,[number,number,number]>={baseRecovery:[20,13,9],recoveryTarget:[15,15,15],shockProbability:[40,30,20],shockDelay:[10,8,7],baseCost:[25000,38000,65000],logisticsCost:[4000,5000,6000],materialKg:[0,20,45],ghgKg:[100,140,190]};
  result.gates={comparableBoundary:true,technicalEligibility:true,measurementMethod:true,independentReview:true};
  result.options=result.options.map((option,i)=>{
    const evidenceId='SIM-PRODUCT-'+option.id;
    result.evidence.push({id:evidenceId,title:es?'DOSSIER DIDÁCTICO FICTICIO · '+names[i]:'FICTIONAL LEARNING DOSSIER · '+names[i],
      reference:evidenceId,owner:es?'Equipo del ejercicio (ficticio)':'Exercise team (fictional)',reviewer:es?'Revisión independiente simulada':'Simulated independent review',
      reviewedOn:'2026-11-01',status:'reviewed',nature:'estimate',limitations:es?'Supuestos inventados, sin fuente externa. Los controles son simulados; no hay ensayos, cualificación ni aprobación de Ingeniería.':'Invented assumptions, no external source. Checks are simulated; no tests, qualification or engineering approval.'});
    return {...option,name:names[i],explanation:descriptions[i],
      parameterValues:Object.fromEntries(Object.entries(option.parameterValues).map(([id,v])=>[id,{...v,
        value:result.parameters[id].applicability==='applies'?(values[id]?.[i]??null):null,
        evidenceId:result.parameters[id].applicability==='applies'?evidenceId:''}]))};
  });
  result.environmentalBasis=result.options.map(option=>({optionId:option.id,
    functionalUnit:es?'Misma función auxiliar ficticia':'Same fictional auxiliary function',
    period:result.timeHorizon,boundary:result.boundary,
    inventoryMethod:es?'Inventario ilustrativo simulado; no es un ACV':'Simulated illustrative inventory; not an LCA',
    allocationRule:es?'Supuestos de asignación ficticios idénticos':'Identical simulated allocation assumptions',
    factorSourceVersion:'SYNTHETIC-EXERCISE-ONLY-v1',evidenceId:''}));
  return result;
}

/**
 * Localise the seeded, fictional case without resetting any user-entered inputs,
 * numerical assumptions, selections or evidence IDs. Only text that still
 * exactly matches the original built-in seed is translated.
 */
export function localizePresetCase(data:StrategicCase,locale:'es'|'en'):StrategicCase{
  const kind=data.kind;
  const product=data.id==='PILOT-PRODUCT-CLIMATE';
  if(!data.hypothetical||(!product&&(kind==='general'||data.id!=='SYNTH-'+kind.toUpperCase())))return data;
  const seed=(lang:'es'|'en')=>product?fromProductClimatePreset(lang):kind==='general'?data:fromPreset(kind,lang);
  const source=seed(locale==='es'?'en':'es');
  const target=seed(locale);
  const translate=(value:string|undefined,before:string|undefined,after:string|undefined)=>{
    if(value===before)return after??'';
    if(data.kind==='climate'&&value==='Product climate adaptation · Extreme-heat scenario')return target.title;
    // Old archives used mixed EN/ES text even when a single locale was selected.
    if(value==='SIMULATED illustrative inventory, not an LCA / Inventario ilustrativo ficticio, no ACV')
      return locale==='es'?'Inventario ilustrativo simulado; no es un ACV':'Simulated illustrative inventory; not an LCA';
    if(value==='Identical simulated allocation assumptions / Supuestos de asignación ficticios idénticos')
      return locale==='es'?'Supuestos de asignación ficticios idénticos':'Identical simulated allocation assumptions';
    if(value?.endsWith(' (fictional / ficticio)'))
      return value.replace(' (fictional / ficticio)',locale==='es'?' (ficticio)':' (fictional)');
    return value;
  };
  const fields=['title','programme','scenario','decision','initiative','vulnerability',
    'mechanism','boundary','timeHorizon','owner'] as const;
  const updated={...data};
  for(const key of fields){
    const translated=translate(updated[key],source[key],target[key]);
    if(translated!==undefined)updated[key]=translated;
  }
  updated.metrics=data.metrics.map(metric=>{
    const previous=source.metrics.find(x=>x.id===metric.id);
    const next=target.metrics.find(x=>x.id===metric.id);
    return previous&&next?{...metric,label:translate(metric.label,previous.label,next.label)??metric.label}:metric;
  });
  updated.options=data.options.map(option=>{
    const previous=source.options.find(x=>x.id===option.id);
    const next=target.options.find(x=>x.id===option.id);
    return previous&&next?{...option,
      name:translate(option.name,previous.name,next.name)??option.name,
      explanation:translate(option.explanation,previous.explanation,next.explanation)??option.explanation
    }:option;
  });
  updated.parameters=Object.fromEntries(Object.entries(data.parameters).map(([id,parameter])=>{
    const previous=source.parameters[id],next=target.parameters[id];
    return [id,previous&&next?{...parameter,
      reason:translate(parameter.reason,previous.reason,next.reason)??parameter.reason
    }:parameter];
  }));
  updated.evidence=data.evidence.map(item=>{
    const previous=source.evidence.find(x=>x.id===item.id);
    const next=target.evidence.find(x=>x.id===item.id);
    if(!previous||!next)return item;
    return {...item,
      title:translate(item.title,previous.title,next.title)??item.title,
      reference:translate(item.reference,previous.reference,next.reference)??item.reference,
      owner:translate(item.owner,previous.owner,next.owner)??item.owner,
      reviewer:translate(item.reviewer,previous.reviewer,next.reviewer)??item.reviewer,
      limitations:translate(item.limitations,previous.limitations,next.limitations)??item.limitations
    };
  });
  updated.environmentalBasis=data.environmentalBasis.map(item=>{
    const previous=source.environmentalBasis.find(x=>x.optionId===item.optionId);
    const next=target.environmentalBasis.find(x=>x.optionId===item.optionId);
    if(!previous||!next)return item;
    return {...item,
      functionalUnit:translate(item.functionalUnit,previous.functionalUnit,next.functionalUnit)??item.functionalUnit,
      period:translate(item.period,previous.period,next.period)??item.period,
      boundary:translate(item.boundary,previous.boundary,next.boundary)??item.boundary,
      inventoryMethod:translate(item.inventoryMethod,previous.inventoryMethod,next.inventoryMethod)??item.inventoryMethod,
      allocationRule:translate(item.allocationRule,previous.allocationRule,next.allocationRule)??item.allocationRule,
      factorSourceVersion:translate(item.factorSourceVersion,previous.factorSourceVersion,next.factorSourceVersion)??item.factorSourceVersion
    };
  });
  return updated;
}
