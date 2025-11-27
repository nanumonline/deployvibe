import type { Officer } from '@/types';

export interface AsRequest {
  id: number;
  asNo: string;
  officerId: number;
  officerName: string;
  stationId: number;
  stationName: string;
  department?: string; // 부서
  gender?: 'M' | 'F'; // 성별
  rank?: string; // 계급
  type: 'REPAIR' | 'DEFECT' | 'SIZE_CHANGE' | 'OTHER' | 'REWORK' | 'EXCHANGE' | 'RETURN' | 'RENTAL';
  receiptType?: 'UNPAID' | 'DESIRED_PAYMENT' | 'ADDITIONAL_PAYMENT' | 'FREE_PAYMENT' | 'ADVANCE_PAYMENT' | 'REPLACEMENT' | 'DEPOSIT'; // 접수구분
  status: 'RECEIVED' | 'IN_PROGRESS' | 'PACKED' | 'SHIPPED' | 'COMPLETED' | 'ON_HOLD';
  productName?: string; // 제품명
  requestDetails?: string; // 요구내용
  requestedAt: string; // 접수일
  requestQuantity?: number; // 접수 수량
  dueDate?: string; // 납기일
  inputDate?: string; // 투입일
  inputQuantity?: number; // 투입 수량
  packedDate?: string; // 포장일
  packedQuantity?: number; // 포장 수량
  shippedAt?: string; // 출고일
  shippedQuantity?: number; // 출고 수량
  deliveryType?: string; // 배송구분
  invoiceNo?: string; // 송장번호
  paymentDate?: string; // 입금일
  paymentAmount?: number; // 입금액
  channel?: 'PHONE' | 'VISIT' | 'ONLINE';
  summary: string;
  details?: string;
  callLog?: string;
  shippingMethod?: string;
  salesManager?: string; // 영업담당
  region?: string; // 지역
  createdAt: string;
  updatedAt: string;
}

export const mockAsRequests: AsRequest[] = [
  {
    id: 1,
    asNo: 'A20250902001',
    officerId: 1001,
    officerName: '방호원남',
    stationId: 1,
    stationName: '미도1',
    department: '개별주문건',
    gender: 'M',
    rank: '경위',
    type: 'REPAIR',
    receiptType: 'DESIRED_PAYMENT',
    status: 'SHIPPED',
    productName: '여름기본형하의(남)',
    requestDetails: '방호 하의',
    requestedAt: '2025-09-02',
    requestQuantity: 1,
    dueDate: '2025-09-05',
    inputDate: '2025-09-04',
    inputQuantity: 1,
    packedDate: '2025-09-04',
    packedQuantity: 1,
    shippedAt: '2025-09-05',
    shippedQuantity: 1,
    deliveryType: '택배',
    invoiceNo: 'INV-2025-001',
    paymentDate: '2025-09-11',
    paymentAmount: 48000,
    channel: 'PHONE',
    summary: '여름기본형하의 수선',
    details: '방호 하의 수선 필요',
    callLog: '2025-09-02 14:30 전화 접수',
    salesManager: '홍길동',
    region: '서울',
    createdAt: '2025-09-02T14:30:00Z',
    updatedAt: '2025-09-11T10:00:00Z',
  },
  {
    id: 2,
    asNo: 'A20250912001',
    officerId: 1002,
    officerName: '미도남',
    stationId: 1,
    stationName: '미도1',
    department: '범죄예방위원회',
    gender: 'M',
    rank: '경위',
    type: 'REPAIR',
    receiptType: 'DESIRED_PAYMENT',
    status: 'PACKED',
    productName: '겨울정복상의(남)',
    requestDetails: '범죄예방위원회',
    requestedAt: '2025-09-12',
    requestQuantity: 1,
    dueDate: '2025-09-19',
    inputDate: '2025-09-15',
    inputQuantity: 1,
    packedDate: '2025-09-19',
    packedQuantity: 1,
    channel: 'PHONE',
    summary: '겨울정복상의 수선',
    details: '범죄예방위원회 요청',
    salesManager: '김철수',
    region: '서울',
    createdAt: '2025-09-12T09:00:00Z',
    updatedAt: '2025-09-19T15:00:00Z',
  },
  {
    id: 3,
    asNo: 'A20250912002',
    officerId: 1003,
    officerName: '미도남',
    stationId: 1,
    stationName: '미도1',
    department: '범죄예방위원회',
    gender: 'M',
    rank: '경위',
    type: 'REPAIR',
    receiptType: 'DESIRED_PAYMENT',
    status: 'PACKED',
    productName: '겨울정복하의(남)',
    requestDetails: '범죄예방위원회',
    requestedAt: '2025-09-12',
    requestQuantity: 1,
    dueDate: '2025-09-19',
    inputDate: '2025-09-15',
    inputQuantity: 1,
    packedDate: '2025-09-16',
    packedQuantity: 1,
    channel: 'PHONE',
    summary: '겨울정복하의 수선',
    details: '범죄예방위원회 요청',
    salesManager: '김철수',
    region: '서울',
    createdAt: '2025-09-12T09:00:00Z',
    updatedAt: '2025-09-16T14:00:00Z',
  },
  {
    id: 4,
    asNo: 'A20250916001',
    officerId: 1004,
    officerName: '미도남',
    stationId: 1,
    stationName: '미도1',
    department: '청원경찰',
    gender: 'M',
    rank: '경위',
    type: 'SIZE_CHANGE',
    receiptType: 'DESIRED_PAYMENT',
    status: 'PACKED',
    productName: '겨울매직밴드하의(남)',
    requestDetails: '허리 32',
    requestedAt: '2025-09-16',
    requestQuantity: 1,
    dueDate: '2025-09-22',
    inputDate: '2025-09-18',
    inputQuantity: 1,
    packedDate: '2025-09-18',
    packedQuantity: 1,
    channel: 'PHONE',
    summary: '겨울매직밴드하의 사이즈 변경',
    details: '허리 32 사이즈 변경 요청',
    salesManager: '이영희',
    region: '서울',
    createdAt: '2025-09-16T10:00:00Z',
    updatedAt: '2025-09-18T11:00:00Z',
  },
];

