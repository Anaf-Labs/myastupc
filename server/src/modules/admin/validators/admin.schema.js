import { z } from "zod";

export const RegisterStudentSchema = z.object({
    id: z.
            preprocess(val => {
                    return val.toUpperCase();
                },
                z.string("Student ID is mandatory.").length(12, "Invalid student ID length. Make sure to type carefully."),
            ),
    
    email: z.email("Student email address is mandatory."),
    name: z.string("Student name is mandatory."),
    gender: z.
                preprocess(val => {
                        return val.toUpperCase();
                    }, 
                    z.enum(["MALE", "FEMALE"], "Invalid student gender."),
                ),
    phone: z.string("Student phone number is mandatory.").length(10, "Invalid student phone number. Try again with 09...version"),
    section: z.string("Student section is mandatory"),
    department: z.
                    preprocess(val => {
                            return val.toUpperCase();
                        },
                        z.enum(["PRE-ENGINEERING", "PRE-SCIENCE"], "Invalid student department."),
                    ),
});

export const RegisterDeviceSchema = z.object({
    // student ID
    id: z.
            preprocess(val => {
                    return val.toUpperCase();
                },
                z.string("Student ID is mandatory.").length(12, "Invalid student ID."),
            ),
    model: z.
                preprocess(val => {
                        return val.toUpperCase();
                    },
                    z.enum(["HP", "DELL", "ASUS", "LENOVO", "SAMSUNG", "ACER", "OTHER"], "Invalid device model."),
                ),
    name: z.string().default(""),
    serialNumber: z.string("Serial number of the devices is mandatory."),
});

export const YearAndMonthSchema = z.object({
    year: z.string("Year is required."),
    month: z.string("Month is required."),
    limit: z.string().nullable(),
});

export const SerialNumberScehma = z.object({
    serial_number: z.string("Device serial number is a must."),
});