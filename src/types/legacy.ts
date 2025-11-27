export interface LegacyPoPolJepumRecord {
  YEARAB: string;
  SERNO: string;
  KUNG: string;
  BASE: string;
  NAME: string;
  RANK: string;
  SEX: string;
  JepumCode: string;
  SPEC: string;
  Option1: string;
  Option2: string;
  Option3: string;
  SujuQty: string;
  USERID: string;
}

export interface LegacyPoPolSizeRecord {
  YEARAB: string;
  SERNO: string;
  KUNG: string;
  BASE: string;
  NAME: string;
  RANK: string;
  SEX: string;
  WonMOK?: string;
  SeongHaMok?: string;
  GaSeum?: string;
  EoKae?: string;
  SoMae?: string;
  ChongJang?: string;
  HeoRi?: string;
  HIP?: string;
  GiJang?: string;
  ChiMa?: string;
  BIGO?: string;
  SideCar?: string;
  SangBigo?: string;
  HaBigo?: string;
  UserID: string;
}

export interface LegacyOrderMasterRecord {
  BillYear: string;
  BillSerNo: string;
  AccDate: string;
  AccTime: string;
  MemberNo: string;
  Kung: string;
  Base: string;
  Name: string;
  Sex: string;
  Rank: string;
  Tel?: string;
  SalesMan?: string;
  Accepter?: string;
  Juso?: string;
  WonMok?: string;
  SeongHaMok?: string;
  GaSeum?: string;
  EoKae?: string;
  SoMae?: string;
  ChongJang?: string;
  HeoRi?: string;
  Hip?: string;
  GiJang?: string;
  ChiMa?: string;
  UserID: string;
}

export interface LegacyOrderDetailRecord {
  BillYear: string;
  BillSerNo: string;
  SubNo: string;
  AccJepumCode: string;
  SPEC: string;
  Option1?: string;
  Option2?: string;
  Option3?: string;
  AccJepumName: string;
  Qty: string;
  PayAmt: string;
  PayDate: string;
  AccGubun: string;
  Request?: string;
  Request2?: string;
}

export interface LegacySamplesPayload {
  poPolJepum: LegacyPoPolJepumRecord[];
  poPolSize: LegacyPoPolSizeRecord[];
  smJepumOrderMaster: LegacyOrderMasterRecord[];
  smJepumOrderDetail: LegacyOrderDetailRecord[];
}

