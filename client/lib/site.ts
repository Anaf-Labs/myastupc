// lib/site.ts — the few settings you may want to change without touching any page.
export const SITE = {
  name: "ASTU PC Tracker",
  university: "Adama Science and Technology University",
  // Shown in the big red box on the guest page when a device was reported lost.
  // Set these in .env (restart the dev server after changing them):
  //   NEXT_PUBLIC_LOST_RETURN_PLACE="ASTU Security Office, Main Gate"
  //   NEXT_PUBLIC_LOST_RETURN_PHONE="0911000000"      (optional, adds a "Call" button)
  returnPlace: process.env.NEXT_PUBLIC_LOST_RETURN_PLACE || "ASTU Security Office", // "||" so an empty setting also falls back
  returnPhone: process.env.NEXT_PUBLIC_LOST_RETURN_PHONE ?? "",
};