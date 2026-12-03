import { z } from "zod";

export const STATUSES = ["Applied", "Interview", "Offer", "Rejected"] as const;

const getToday = () => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const applicationSchema = z
  .object({
    company: z.string().trim().min(1, "Enter the company name"),

    jobTitle: z.string().trim().min(1, "Enter the job title"),

    location: z.string().trim().min(1, "Enter the location or Remote"),

    dateApplied: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter the date using YYYY-MM-DD"),

    status: z.enum(STATUSES, {
      error: "Select an application status",
    }),

    salaryMin: z.string().regex(/^\d*$/, "Enter whole numbers only"),

    salaryMax: z.string().regex(/^\d*$/, "Enter whole numbers only"),

    interviewDate: z
      .string()
      .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Use the format YYYY-MM-DD"),

    offerAmount: z.string().regex(/^\d*$/, "Enter whole numbers only"),

    contactEmail: z
      .email("Enter a valid email, or leave it empty")
      .or(z.literal("")),

    notes: z.string().max(500, "Notes cannot exceed 500 characters"),
  })

  .refine((data) => data.dateApplied <= getToday(), {
    message: "Application date cannot be in the future",
    path: ["dateApplied"],
  })

  .refine(
    (data) =>
      data.salaryMin === "" ||
      data.salaryMax === "" ||
      Number(data.salaryMax) >= Number(data.salaryMin),
    {
      message: "Maximum salary must be at least the minimum salary",
      path: ["salaryMax"],
    },
  )

  .refine((data) => data.status !== "Interview" || data.interviewDate !== "", {
    message: "Enter the interview date",
    path: ["interviewDate"],
  })

  .refine(
    (data) =>
      data.interviewDate === "" || data.interviewDate >= data.dateApplied,
    {
      message: "Interview date cannot be before the application date",
      path: ["interviewDate"],
    },
  )

  .refine((data) => data.status !== "Offer" || /^\d+$/.test(data.offerAmount), {
    message: "Enter the offer amount as a whole number",
    path: ["offerAmount"],
  })

  .refine((data) => data.status === "Offer" || data.offerAmount === "", {
    message: "Leave the offer amount empty unless the status is Offer",
    path: ["offerAmount"],
  });

export type ApplicationValues = z.infer<typeof applicationSchema>;
