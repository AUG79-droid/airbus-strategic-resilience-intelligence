# ASRI Case Studio — environmental review (proposed)

Scope: current Case Studio, Design and In-Service. The retired component exercise is no longer exposed in the application or pilot journeys. No deployment.

## Reference assessment

ESA, Space System Life Cycle Assessment Guidelines, ESSB-HB-U-005 Issue 2 Rev. 0 (19 Dec 2025).
Public source: https://esamultimedia.esa.int/docs/spacesafety/Space_System_Life_Cycle_Assessment_Guidelines.pdf

- §6 and Annex D (pp. 138–145): equivalent functional unit; comparable data availability and perimeter; early screening does not establish a definitive environmental benefit.
- §7 (pp. 92–100): use environmental assessment iteratively to inform an engineering trade-off.
- §8.2.3 (pp. 103–104): simplified LCA primarily serves the project team; no external claim without confirmed evidence. Where discussion beyond the team is necessary, describe the limitations and next steps, not demonstrated benefits.
- Annex B (pp. 121–136): one quality rating per macroactivity, pedigree assessment by the mix of data flows, missing data rated 5, justified non-applicability excluded. Full ESA system DQR requires a complete product tree and category-specific aggregation; ASRI does not implement that calculation.
- NLR–DLR, Life Cycle Assessment in the Air Transport System (2025), §§2.1.3, 3.3.2, 3.4, 5.2: define equivalent component performance and lifetime, and account for MRO. https://elib.dlr.de/217530/1/NLR-DLR%20LCA%20guidance%20document.pdf

## ASRI implementation

The optional review expands existing EnvironmentalMethod, with no new journey:
- Study level, requirement/quality of service, duration of service and justified exclusions for each option. When either option uses the review, study level and service metadata must be declared and match on both options for environmental comparability.
- Seven ESA-inspired activities and two aviation-specific additions (use/MRO and end-of-life). The user assigns the activity score and records its rationale/source. Unknown, gap, unjustified N/A and unjustified numbers receive 5 in the adapted provisional average. Justified N/A is excluded. No value is presented before an activity review is started. No threshold grants a claim.
- The adapted indicator is an unweighted screening average, not the ESA pedigree matrix implementation or system DQR; it does not calculate CO2e, toxicity, resource depletion, or certification. Existing physical inventory calculations and uncertainty bounds remain distinct.
- Translation and both baseline/alternative report paths show environmental communication limitations. Even a declared full ACV requires review and approval externally. Existing measurements are not automatically relabelled as verified environmental benefits.
- Optional nested data are persisted in existing JSON exports and validated on import; old cases remain readable and unchanged until the review is used.

## Airbus compatibility / status

Airbus public reporting describes lifecycle thinking and LCA for Sentinel programmes. Airbus IPS publicly covers supportability and eco-design. These are evidence of conceptual fit, not of approval under Airbus ADS internal procedures. The public GitHub main (30 Nov 2026) is the comparison base. The draft removes the retired journey from the active interface; historical domain code remains for calculation regression tests. Verify the current case journeys before deployment.

No proprietary factors, corporate data, internal requirements or credentials added. The app remains an independent, public prototype. Do not enter internal or customer data. A qualified LCA owner should confirm method, scope, data quality, impact factors and communication before use. Engineering/quality/programme and security owners must confirm applicability where required; ASRI does not replace these approvals.
