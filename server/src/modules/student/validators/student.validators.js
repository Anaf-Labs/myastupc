import { z } from "zod";

export const UpdateNameSchema = z.object({
    name: z.string("New name is mandatory."),
    serial_number: z.string("Device serial number is required."),
});