import legacySamplesJson from '@/data/legacySamples.json';
import { BodyMeasurements } from '@/types';
import type {
  LegacySamplesPayload,
  LegacyPoPolSizeRecord,
  LegacyPoPolJepumRecord,
  LegacyOrderDetailRecord,
  LegacyOrderMasterRecord,
} from '@/types/legacy';

interface LegacyMeasurementChartPoint {
  date: string;
  height?: number;
  weight?: number;
  chest?: number;
  waist?: number;
  hip?: number;
}

interface LegacyOfficerSnapshot {
  userId: string;
  name: string;
  rank: string;
  sex: 'M' | 'F';
  station: string;
  base: string;
  latestMeasurements?: BodyMeasurements;
  recentItems: string[];
}

// 레거시 샘플 데이터 (전역으로 사용)
export const legacySamples = legacySamplesJson as LegacySamplesPayload;

const toFloat = (value?: string | null): number | undefined => {
  if (value === undefined || value === null) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed.replace(/[^0-9.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : undefined;
};

const inchToCm = (value?: string | null): number | undefined => {
  const num = toFloat(value);
  if (num === undefined) return undefined;
  return Math.round(num * 2.54 * 10) / 10;
};

const estimateWeightKg = (record: LegacyPoPolSizeRecord): number | undefined => {
  const chestInch = toFloat(record.GaSeum);
  if (chestInch === undefined) return undefined;
  return Math.round(chestInch * 2.2 * 10) / 10;
};

const mapToBodyMeasurements = (record: LegacyPoPolSizeRecord): BodyMeasurements => ({
  neck: inchToCm(record.WonMOK),
  chest: inchToCm(record.GaSeum),
  waist: inchToCm(record.HeoRi),
  hip: inchToCm(record.HIP),
  shoulder: inchToCm(record.EoKae),
  armLength: inchToCm(record.SoMae),
  legLength: inchToCm(record.GiJang),
});

const mapToChartPoint = (record: LegacyPoPolSizeRecord): LegacyMeasurementChartPoint => ({
  date: `${record.YEARAB}-${record.SERNO.padStart(3, '0')}`,
  weight: estimateWeightKg(record),
  chest: inchToCm(record.GaSeum),
  waist: inchToCm(record.HeoRi),
  hip: inchToCm(record.HIP),
});

const summarizeRecords = () => {
  const sexDistribution = legacySamples.poPolJepum.reduce(
    (acc, row) => {
      const key = row.SEX === '여' ? 'F' : 'M';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    },
    {} as Record<'M' | 'F', number>,
  );

  const topJepumCodes = legacySamples.poPolJepum.reduce((acc, row) => {
    acc[row.JepumCode] = (acc[row.JepumCode] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topOrderItems = legacySamples.smJepumOrderDetail.reduce((acc, row) => {
    acc[row.AccJepumName] = (acc[row.AccJepumName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const measurementRanges = legacySamples.poPolSize.reduce(
    (acc, row) => {
      const updateRange = (key: keyof typeof acc, value?: number) => {
        if (value === undefined) return;
        acc[key].min = Math.min(acc[key].min, value);
        acc[key].max = Math.max(acc[key].max, value);
      };
      updateRange('chest', inchToCm(row.GaSeum));
      updateRange('waist', inchToCm(row.HeoRi));
      updateRange('hip', inchToCm(row.HIP));
      updateRange('shoulder', inchToCm(row.EoKae));
      return acc;
    },
    {
      chest: { min: Number.POSITIVE_INFINITY, max: Number.NEGATIVE_INFINITY },
      waist: { min: Number.POSITIVE_INFINITY, max: Number.NEGATIVE_INFINITY },
      hip: { min: Number.POSITIVE_INFINITY, max: Number.NEGATIVE_INFINITY },
      shoulder: { min: Number.POSITIVE_INFINITY, max: Number.NEGATIVE_INFINITY },
    },
  );

  return {
    recordCounts: {
      poPolJepum: legacySamples.poPolJepum.length,
      poPolSize: legacySamples.poPolSize.length,
      smJepumOrderMaster: legacySamples.smJepumOrderMaster.length,
      smJepumOrderDetail: legacySamples.smJepumOrderDetail.length,
    },
    sexDistribution,
    topJepumCodes: Object.entries(topJepumCodes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([code, count]) => ({ code, count })),
    topOrderItems: Object.entries(topOrderItems)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([item, count]) => ({ item, count })),
    measurementRanges: {
      chest: measurementRanges.chest,
      waist: measurementRanges.waist,
      hip: measurementRanges.hip,
      shoulder: measurementRanges.shoulder,
    },
  };
};

const buildOfficerSnapshots = () => {
  const groupedItems = legacySamples.poPolJepum.reduce((acc, row) => {
    const bucket = acc.get(row.USERID) ?? [];
    bucket.push(row);
    acc.set(row.USERID, bucket);
    return acc;
  }, new Map<string, LegacyPoPolJepumRecord[]>());

  const sizeIndex = legacySamples.poPolSize.reduce((acc, row) => {
    acc.set(row.UserID, row);
    return acc;
  }, new Map<string, LegacyPoPolSizeRecord>());

  return Array.from(groupedItems.entries()).map(([userId, records]) => {
    const latest = records[records.length - 1];
    const measurement = sizeIndex.get(userId);
    const measurementBody = measurement ? mapToBodyMeasurements(measurement) : undefined;
    const recentItems = Array.from(
      new Set(
        records
          .map((r) => r.JepumCode)
          .slice(-3),
      ),
    );
    return {
      userId,
      name: latest.NAME,
      rank: latest.RANK,
      sex: latest.SEX === '여' ? 'F' : 'M',
      station: latest.KUNG,
      base: latest.BASE,
      latestMeasurements: measurementBody,
      recentItems,
    } as LegacyOfficerSnapshot;
  });
};

const buildMeasurementSeries = () => {
  return legacySamples.poPolSize.reduce((acc, row) => {
    const bucket = acc.get(row.UserID) ?? [];
    bucket.push(mapToChartPoint(row));
    acc.set(row.UserID, bucket.sort((a, b) => a.date.localeCompare(b.date)));
    return acc;
  }, new Map<string, LegacyMeasurementChartPoint[]>());
};

const legacySummary = summarizeRecords();
const legacyOfficerSnapshots = buildOfficerSnapshots();
const legacyMeasurementSeries = buildMeasurementSeries();

export const legacyDataSummary = legacySummary;
export const legacyOfficers = legacyOfficerSnapshots;
export const legacyMeasurementSeriesByUserId = legacyMeasurementSeries;

export const getLegacyOfficerSnapshot = (userId: string) =>
  legacyOfficerSnapshots.find((snapshot) => snapshot.userId === userId);

export const getLegacyMeasurementSeries = (userId: string) =>
  legacyMeasurementSeries.get(userId) ?? [];

export const getLegacyTopOrderDetails = (limit = 10) => {
  const detailGroups = legacySamples.smJepumOrderDetail.reduce((acc, row) => {
    const key = `${row.AccJepumName}|${row.SPEC}`;
    const bucket = acc.get(key) ?? { item: row.AccJepumName, spec: row.SPEC, count: 0 };
    bucket.count += 1;
    acc.set(key, bucket);
    return acc;
  }, new Map<string, { item: string; spec: string; count: number }>());

  return Array.from(detailGroups.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
};

export const findLegacyOrderDetailsByMember = (memberNo: string): LegacyOrderDetailRecord[] => {
  const masters = legacySamples.smJepumOrderMaster.filter((row) => row.MemberNo.includes(memberNo));
  const billKeys = new Set(masters.map((row) => `${row.BillYear}-${row.BillSerNo}`));
  return legacySamples.smJepumOrderDetail.filter((detail) =>
    billKeys.has(`${detail.BillYear}-${detail.BillSerNo}`),
  );
};

export const getLegacyOfficers = () => {
  const uniqueOfficers = new Map<string, LegacyPoPolSizeRecord>();
  legacySamples.poPolSize.forEach((record) => {
    if (!uniqueOfficers.has(record.UserID)) {
      uniqueOfficers.set(record.UserID, record);
    }
  });
  return Array.from(uniqueOfficers.values());
};

export const getLegacyOfficerByUserId = (userId: string) => {
  return legacySamples.poPolSize.find((record) => record.UserID === userId);
};

export const getLegacyJepumByUserId = (userId: string) => {
  return legacySamples.poPolJepum.filter((record) => record.USERID === userId);
};

export type { LegacyMeasurementChartPoint, LegacyOfficerSnapshot };

