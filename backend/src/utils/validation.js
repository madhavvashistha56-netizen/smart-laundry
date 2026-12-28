const { z } = require('zod');
const orderSchema = z.object({
  customerId: z.string().uuid(),
  serviceId: z.string().uuid().optional().nullable(),
  pricingType: z.enum(['item','weight']).default('item'),
  weightKg: z.number().positive().optional().nullable(),
  pickupSlot: z.string().datetime().optional().nullable(),
  deliverySlot: z.string().datetime().optional().nullable(),
  notes: z.string().max(1000).optional(),
  garments: z.array(z.object({
    itemName: z.string().min(1).max(100),
    quantity: z.number().int().positive(),
    photoUrl: z.string().url().optional().or(z.literal('')),
    unitPrice: z.number().min(0).default(0)
  })).min(1)
});
module.exports = { orderSchema };
