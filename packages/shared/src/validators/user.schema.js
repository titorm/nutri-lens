"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SetGoalsSchema = exports.UpdateProfileSchema = void 0;
const zod_1 = require("zod");
exports.UpdateProfileSchema = zod_1.z.object({
    weightKg: zod_1.z.number().positive().optional(),
    heightCm: zod_1.z.number().positive().optional(),
    biologicalSex: zod_1.z.enum(['M', 'F']).optional(),
    birthYear: zod_1.z.number().int().min(1900).max(new Date().getFullYear()).optional(),
});
exports.SetGoalsSchema = zod_1.z.object({
    dailyCalories: zod_1.z.number().nonnegative(),
    dailyProteinG: zod_1.z.number().nonnegative(),
    dailyCarbsG: zod_1.z.number().nonnegative(),
    dailyFatG: zod_1.z.number().nonnegative(),
    dailySodiumMg: zod_1.z.number().nonnegative().optional(),
    dailyFiberG: zod_1.z.number().nonnegative().optional(),
    activeFrom: zod_1.z.string().date(),
});
