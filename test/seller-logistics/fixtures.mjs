export const warehouse = {
  _id: 'warehouse-1', name: 'Kho Đà Lạt', purposes: ['DISPATCH', 'RETURN', 'CUSTOMER_PICKUP'],
  contact: { name: 'Nguyễn An', phone: '0901234567' },
  address: { provinceCode: '01', wardCode: '00001', provinceName: 'Hà Nội', wardName: 'Ba Đình', addressLine: '12 Đường A' },
  sellerStatus: 'ACTIVE', adminStatus: 'NORMAL', isDefaultDispatch: true,
  fulfillment: { preparationMinutes: 30, workingHours: [{ day: 1, start: '08:00', end: '17:00' }], holidays: [] },
};
export const catalog = {
  units: [
    { code: '01', name: 'Hà Nội', level: 'PROVINCE', parentCode: null },
    { code: '02', name: 'Tỉnh khác', level: 'PROVINCE' },
    { code: '00001', name: 'Ba Đình', level: 'WARD', parentCode: '01' },
    { code: '00002', name: 'Xã khác', level: 'WARD', parentCode: '02' },
  ], countries: [{ code: 'VN', name: 'Việt Nam' }], sourceVersion: '2026-11', source: 'Địa Chỉ Việt', license: 'CC BY 4.0',
};
export const service = {
  _id: 'service-1', code: 'STANDARD', name: 'Tiêu chuẩn', status: 'ACTIVE', configVersion: 4,
  policy: {
    rate: { type: 'FIXED', amount: 25000 }, estimatedDelivery: { minMinutes: 60, maxMinutes: 1440 },
    limits: { minWeightGrams: 0, maxWeightGrams: 20000, maxLengthCm: 100, maxWidthCm: 100, maxHeightCm: 100, maxTotalDimensionsCm: 450 },
    codSupported: true,
  },
};
export const template = { warehouseId: 'warehouse-1', version: 2, services: [{ serviceId: 'service-1', enabled: true }], pickup: { enabled: true } };
