export type SecurityPropertyId =
  | 'gizlilik'
  | 'butunluk'
  | 'erisilebilirlik'
  | 'inkar_edilemezlik'
  | 'yetkilendirme'
  | 'kimlik_sinamasi'
  | 'izlenebilirlik';

export interface SecurityPropertyOption {
  id: SecurityPropertyId;
  label: string;
  shortDesc: string;
}

export interface ScenarioItem {
  id: number;
  text: string;
  correctProperty: SecurityPropertyId;
  sampleJustification: string;
}

export interface ScenarioResponse {
  selectedProperty: SecurityPropertyId | '';
  justification: string;
  checked: boolean;
}

export interface EquifaxRow {
  id: string;
  question: string;
  placeholder: string;
  modelAnswer: string;
}

export interface RiskRow {
  id: string;
  asset: string;
  property: string;
  threat: string;
  vulnerability: string;
  likelihood: 1 | 2 | 3;
  impact: 1 | 2 | 3;
  control: string;
  isExample?: boolean;
}

export interface ManualLsbRow {
  byteIndex: number;
  originalDecimal: number;
  binaryInput: string;
  messageBitInput: string;
  newBinaryInput: string;
  newDecimalInput: string;
  changedInput: '' | 'Evet' | 'Hayır';
}

export interface StageFiveMeasurements {
  beuBitCount: string;
  beuChangedBytes: string;
  beuMaxDiff: string;
  beuVisualDiff: string;
  beuDecoded: string;
  customName: string;
  customBitCount: string;
  customChangedBytes: string;
  customMaxDiff: string;
  customVisualDiff: string;
  customDecoded: string;
}

export interface LabState {
  studentName: string;
  studentNumber: string;
  partnerName: string;
  stage0Checks: boolean[];
  stage1Responses: Record<number, ScenarioResponse>;
  stage1S1: string;
  stage1S2: string;
  stage2Responses: Record<string, string>;
  stage2S1: string;
  stage2S2: string;
  stage3Rows: RiskRow[];
  stage3S1: string;
  stage3S2: string;
  stage4TargetChar: string;
  stage4Rows: ManualLsbRow[];
  stage4S1: string;
  stage4S2: string;
  stage5Measurements: StageFiveMeasurements;
  stage5S1: string;
  stage5S2: string;
  stage5S3: string;
}

export type StageKey = 'stage0' | 'stage1' | 'stage2' | 'stage3' | 'stage4' | 'stage5';
