"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogConsumptionSchema = void 0;
const zod_1 = require("zod");
const product_schema_1 = require("./product.schema");
exports.LogConsumptionSchema = zod_1.z.object({
    productId: zod_1.z.string().optional(),
    genericFood: zod_1.z.string().optional(),
    quantityG: zod_1.z.number().positive(),
    nutritionalSnapshot: product_schema_1.NutritionalTableSchema,
    mealType: zod_1.z.enum(['breakfast', 'lunch', 'dinner', 'snack']).optional(),
    loggedAt: zod_1.z.string().datetime().optional(),
});
