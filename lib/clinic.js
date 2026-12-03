// Single source of truth for clinic content.
// Edit these placeholders with the real clinic details.

export const clinic = {
  name: "Riverside Family Clinic",
  tagline: "Care that feels close to home.",
  phone: "0300 000 0000",
  whatsapp: "0300 000 0000",
  address: "House 14, Street 6, Sector Riverside, your city",
  emergencyNumber: "1122",
  timeZone: "Asia/Karachi",
};

// Machine-readable opening times, indexed like Date.getDay() (0 = Sunday).
// null = closed. Keep in step with the `hours` table below.
export const schedule = [
  null,
  { open: "09:00", close: "20:00" },
  { open: "09:00", close: "20:00" },
  { open: "09:00", close: "20:00" },
  { open: "09:00", close: "20:00" },
  { open: "09:00", close: "20:00" },
  { open: "09:00", close: "17:00" },
];

// Walk-ins stop this many minutes before closing.
export const walkInCutoffMinutes = 30;

// Days are keyed for display only; keep them in order.
export const hours = [
  { label: "Monday – Friday", value: "9:00 AM – 8:00 PM" },
  { label: "Saturday", value: "9:00 AM – 5:00 PM" },
  { label: "Sunday", value: "Closed" },
  { label: "Public holidays", value: "Check before visiting" },
];

export const services = [
  {
    id: "general-checkup",
    title: "General checkups",
    description:
      "Yearly health reviews, blood pressure, blood sugar and a plan for what to watch.",
  },
  {
    id: "vaccinations",
    title: "Vaccinations",
    description:
      "Childhood schedules, travel shots and seasonal flu vaccines for adults.",
  },
  {
    id: "lab-tests",
    title: "Lab tests",
    description:
      "Blood, urine and basic diagnostic tests, with results explained at your visit.",
  },
  {
    id: "child-care",
    title: "Child care",
    description:
      "Growth checks, fever and infection care, and advice for parents at every age.",
  },
  {
    id: "womens-health",
    title: "Women's health",
    description:
      "Antenatal visits, family planning, and routine screening in a private room.",
  },
  {
    id: "minor-procedures",
    title: "Minor procedures",
    description:
      "Dressings, stitches, injections and nebulisation done on the same day.",
  },
];

export const doctors = [
  {
    id: "ayesha-khan",
    name: "Dr. Ayesha Khan",
    initials: "AK",
    specialty: "General physician",
    experienceYears: 12,
    bio: "Leads our family care and women's health visits. Her focus is preventive care and clear, unhurried explanations.",
  },
  {
    id: "hamza-raza",
    name: "Dr. Hamza Raza",
    initials: "HR",
    specialty: "Paediatric consultant",
    experienceYears: 9,
    bio: "Sees children from newborn to adolescence, including vaccinations, growth checks and common childhood illness.",
  },
];

// Values accepted by the booking form's "reason" field.
export const visitReasons = [
  "General checkup",
  "Vaccination",
  "Lab tests",
  "Child care",
  "Women's health",
  "Something else",
];
