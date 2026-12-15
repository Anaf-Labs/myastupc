import { z } from "zod";

export const SerialNumberSchema = z.object({
    serial_number: z.string("Device serial number is required."),
});

export const DeviceEventSchema = z.object({
    event: z.
            preprocess(val => {
                return val.toUpperCase();
            },
            z.string("Event type is a must."),
        ),    
});