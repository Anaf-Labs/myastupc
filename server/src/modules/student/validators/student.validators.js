import { z } from "zod";

export const UpdateNameSchema = z.object({
    name: z.string("New name is mandatory."),
    serial_number: z.string("Device serial number is required."),
});

export const ReportDeviceSchema = z.object({
    status: z.
                preprocess(val => {
                    return val.toUpperCase();
                }
                ,z.enum(["LOST", "FOUND"], "Invalid device status."),
            ),
    serial_number: z.string("Device serial number is required."),
});

export const SerialNumberSchema = z.object({
    serial_number: z.string("Device serial number is a must."),
});