import { z } from "zod";

export const SerialNumberSchema = z.object({
    serial_number: z.string("Device serial number is required."),
});