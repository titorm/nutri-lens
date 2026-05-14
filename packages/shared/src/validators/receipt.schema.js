"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImportReceiptSchema = void 0;
const zod_1 = require("zod");
exports.ImportReceiptSchema = zod_1.z.object({
    nfceUrl: zod_1.z.string().url(),
});
