import { describe, expect, it } from 'vitest';
import { ACTIVITIES, emptyEnvironmentalReview, evaluateActivityReview, validateEnvironmentalReview, environmentalClaimBoundary, environmentalReviewReport } from './environmentQuality';
import { compareEnvironmentalBasis, validateEnvironmentalBasis, type EnvironmentalBasis } from './environmentBasis';
const baseline=(optionId:string):EnvironmentalBasis=>({optionId,functionalUnit:'one service',
  period:'one year',boundary:'same service',inventoryMethod:'bounded inventory',
  allocationRule:'none',factorSourceVersion:'2026',evidenceId:''});
const review=()=>({...emptyEnvironmentalReview(),level:'simplifiedLca' as const,
  serviceRequirement:'Equivalent qualified service',serviceDuration:'2000 hours',exclusions:'None'});
describe('ESA-inspired ASRI environmental screening, not official DQR',()=>{
  it('does not show a score when not assessed; missing data count as 5 and justified N/A is excluded',()=>{
    expect(evaluateActivityReview().score).toBeNull();
    const r=review();
    r.activities={materials:{rating:'1',rationale:'Measured inventory'},cleanroom:{rating:'na',rationale:'Not used'},
      processes:{rating:'gap',rationale:'No data'}};
    const result=evaluateActivityReview(r);
    expect(result.applicable).toBe(8);
    expect(result.score).toBe(4.5);
    expect(result.gaps).toContain('processes');
    expect(result.gaps).not.toContain('cleanroom');
    expect(result.complete).toBe(false);
  });
  it('does not accept an unexplained N/A or numeric score',()=>{
    const r=review();
    for(const id of ACTIVITIES)r.activities[id]={rating:'2',rationale:'Declared supplier source'};
    r.activities.cleanroom={rating:'na',rationale:''};
    r.activities.testing={rating:'1',rationale:''};
    expect(evaluateActivityReview(r).score).toBeCloseTo(8/3);
    expect(evaluateActivityReview(r).complete).toBe(false);
    r.activities.cleanroom.rationale='No cleanroom used';
    r.activities.testing.rationale='Metered test energy';
    expect(evaluateActivityReview(r).complete).toBe(true);
    expect(evaluateActivityReview(r).score).toBeCloseTo(15/8);
  });
  it('validates import and rejects invalid ratings, activities and levels',()=>{
    expect(validateEnvironmentalReview(undefined)).toBeUndefined();
    expect(validateEnvironmentalReview(review())).toEqual(review());
    for(const invalid of [{...review(),level:'certified'}, {...review(),level:['fullLca']}, {...review(),activities:{unlisted:{rating:'2',rationale:'x'}}},
      {...review(),activities:{materials:{rating:'0',rationale:'x'}}}]){
      expect(()=>validateEnvironmentalReview(invalid)).toThrow(/environmental/i);
    }
    expect(validateEnvironmentalBasis([{...baseline('a'),review:review()}],['a'])[0].review).toEqual(review());
  });
  it('preserves legacy comparison and requires symmetric equivalent service criteria when reviewing',()=>{
    const a=baseline('a'),b=baseline('b');
    expect(compareEnvironmentalBasis(a,b).status).toBe('declaredComparable');
    a.review=review();
    expect(compareEnvironmentalBasis(a,b).status).toBe('missing');
    b.review=review();
    expect(compareEnvironmentalBasis(a,b).status).toBe('declaredComparable');
    b.review.serviceDuration='1000 hours';
    expect(compareEnvironmentalBasis(a,b).status).toBe('incompatible');
    b.review.serviceDuration=a.review.serviceDuration;
    b.review.level='fullLca';
    expect(compareEnvironmentalBasis(a,b).status).toBe('incompatible');
  });
  it('does not authorise external environmental claims and reports caveats in both languages',()=>{
    expect(environmentalClaimBoundary(review(),'en')).toContain('Preliminary internal');
    expect(environmentalClaimBoundary({...review(),level:'fullLca'},'es')).toContain('fuera de ASRI');
    expect(environmentalReviewReport(review(),'en').join(' ')).toContain('NOT official ESA DQR');
    expect(environmentalReviewReport(review(),'es').join(' ')).toContain('NO DQR oficial ESA');
  });
});
