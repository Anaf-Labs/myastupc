// Server only. Use these in every route handler so all responses share one shape:
//   { success: boolean, message: string, body?: {...} }
import { NextResponse } from "next/server";
import type { ApiResponse } from "./api-types";

/** Success with data:  return ok({ students }, "Loaded.")   (message and status are optional) */
export function ok<B>(data: B, message = "OK", status = 200) {
  const payload: ApiResponse<B> = { success: true, message, data };
  return NextResponse.json(payload, { status });
}

/** Success with nothing to return:  return done("Device deleted.") */
export function done(message = "OK", status = 200) {
  const payload: ApiResponse = { success: true, message };
  return NextResponse.json(payload, { status });
}

/** Failure:  return fail("This email is already in use.", 409)   (an optional body can carry details) */
export function fail<B = undefined>(message: string, status = 400, body?: B) {
  const payload: ApiResponse<B> = { success: false, message, ...(body !== undefined ? { body } : {}) };
  return NextResponse.json(payload, { status });
}