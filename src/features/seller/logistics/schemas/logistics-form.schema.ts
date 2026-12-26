import { z } from 'zod';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { warehousePurposeSchema, workingHourSchema } from '@/features/seller/logistics/schemas/warehouse.schema';

export const warehouseFormSchema = z.object({
  name: z.string().trim().min(1, 'Nhập tên kho').max(50, 'Tối đa 50 ký tự'),
  purposes: z.array(warehousePurposeSchema).min(1, 'Chọn ít nhất một mục đích'),
  contact: z.object({
    name: z.string().trim().min(1, 'Nhập người liên hệ').max(100, 'Tối đa 100 ký tự'),
    phone: z.string().trim().max(20).refine(value => {
      const phone = parsePhoneNumberFromString(value, 'VN');
      return phone?.country === 'VN' && phone.isValid();
    }, 'Nhập số điện thoại Việt Nam hợp lệ'),
  }),
  address: z.object({
    provinceCode: z.string().min(1, 'Chọn tỉnh/thành phố'), wardCode: z.string().min(1, 'Chọn xã/phường'),
    addressLine: z.string().trim().min(1, 'Nhập địa chỉ chi tiết').max(200, 'Tối đa 200 ký tự'),
  }),
});
const time = /^([01]\d|2[0-3]):[0-5]\d$/;
export const fulfillmentFormSchema = z.object({
  preparationMinutes: z.number().int('Nhập số phút nguyên').min(0).max(10080, 'Tối đa 10.080 phút'),
  workingHours: z.array(workingHourSchema.extend({ start: z.string().regex(time, 'Chọn giờ hợp lệ'), end: z.string().regex(time, 'Chọn giờ hợp lệ') })),
}).superRefine(({ workingHours }, ctx) => {
  workingHours.forEach((row, index) => {
    if (row.end <= row.start) ctx.addIssue({ code: 'custom', path: ['workingHours', index, 'end'], message: 'Giờ kết thúc phải sau giờ bắt đầu' });
    const overlaps = workingHours.some((other, i) => i < index && other.day === row.day && row.start < other.end && other.start < row.end);
    if (overlaps) ctx.addIssue({ code: 'custom', path: ['workingHours', index, 'start'], message: 'Khoảng giờ bị trùng trong ngày' });
  });
});
export const estimateFormSchema = z.object({
  weight: z.number().positive('Nhập trọng lượng lớn hơn 0'), weightUnit: z.enum(['g', 'kg']),
  lengthCm: z.number().nonnegative().optional(), widthCm: z.number().nonnegative().optional(), heightCm: z.number().nonnegative().optional(),
  quantity: z.number().int().min(1).max(99), codEnabled: z.boolean(),
});
export type WarehouseForm = z.infer<typeof warehouseFormSchema>;
export type FulfillmentForm = z.infer<typeof fulfillmentFormSchema>;
export type EstimateForm = z.infer<typeof estimateFormSchema>;
