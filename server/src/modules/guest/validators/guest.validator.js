import { z } from "zod";

export const serialNumberSchema = z.object({
    serial_number: z.string("Device serial number is required."),
});