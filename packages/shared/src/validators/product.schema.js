"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateProductSchema = exports.NutritionalTableSchema = void 0;
const zod_1 = require("zod");
const DataSourceSchema = zod_1.z.enum(['openfoodfacts', 'ocr_auto', 'manual', 'estimate']);
exports.NutritionalTableSchema = zod_1.z.object({
    source: DataSourceSchema,
    servingSizeG: zod_1.z.number().positive(),
    calories: zod_1.z.number().nonnegative(),
    proteinG: zod_1.z.number().nonnegative(),
    carbsG: zod_1.z.number().nonnegative(),
    fatG: zod_1.z.number().nonnegative(),
    sodiumMg: zod_1.z.number().nonnegative().optional(),
    fiberG: zod_1.z.number().nonnegative().optional(),
});
exports.CreateProductSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    ean: zod_1.z.string().optional(),
    brand: zod_1.z.string().optional(),
    category: zod_1.z.string().optional(),
    nutritionalTable: exports.NutritionalTableSchema.optional(),
});
