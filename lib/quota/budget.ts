import { z } from "zod";
import { prisma } from "@/lib/db";

const QUOTA_QUERY_KEY = "__serpapi_quota__";
const QUOTA_SOURCE_ID = "__quota__";

const QuotaStateSchema = z.object({
  dayKey: z.string(),
  dailyUsed: z.number().int().nonnegative(),
  monthKey: z.string(),
  monthlyUsed: z.number().int().nonnegative(),
});

export interface BudgetStatus {
  dailyUsed: number;
  dailyLimit: number;
  monthlyUsed: number;
  monthlyLimit: number;
  exhausted: boolean;
}

function getISTKeys(now: Date = new Date()): { dayKey: string; monthKey: string } {
  const ist = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now); // YYYY-MM-DD
  return {
    dayKey: ist,
    monthKey: ist.slice(0, 7),
  };
}

export function getBudgetLimits(): { dailyLimit: number; monthlyLimit: number } {
  const daily = Number.parseInt(process.env.SERPAPI_DAILY_BUDGET ?? "15", 10);
  const monthly = Number.parseInt(process.env.SERPAPI_MONTHLY_BUDGET ?? "250", 10);
  return {
    dailyLimit: Number.isFinite(daily) && daily > 0 ? daily : 15,
    monthlyLimit: Number.isFinite(monthly) && monthly > 0 ? monthly : 250,
  };
}

async function readQuotaState(now: Date = new Date()): Promise<z.infer<typeof QuotaStateSchema>> {
  const { dayKey, monthKey } = getISTKeys(now);
  try {
    const row = await prisma.searchCache.findUnique({
      where: {
        normalizedQuery_sourceId: {
          normalizedQuery: QUOTA_QUERY_KEY,
          sourceId: QUOTA_SOURCE_ID,
        },
      },
    });
    if (row) {
      const parsed = QuotaStateSchema.safeParse(JSON.parse(row.payloadJson));
      if (parsed.success) {
        return {
          dayKey,
          dailyUsed: parsed.data.dayKey === dayKey ? parsed.data.dailyUsed : 0,
          monthKey,
          monthlyUsed: parsed.data.monthKey === monthKey ? parsed.data.monthlyUsed : 0,
        };
      }
    }
  } catch {
    // Fall back to zeroed state if DB read fails
  }
  return { dayKey, dailyUsed: 0, monthKey, monthlyUsed: 0 };
}

export async function getBudgetStatus(now: Date = new Date()): Promise<BudgetStatus> {
  const { dailyLimit, monthlyLimit } = getBudgetLimits();
  const state = await readQuotaState(now);
  return {
    dailyUsed: state.dailyUsed,
    dailyLimit,
    monthlyUsed: state.monthlyUsed,
    monthlyLimit,
    exhausted: state.dailyUsed >= dailyLimit || state.monthlyUsed >= monthlyLimit,
  };
}

export async function recordSerpApiCreditUsed(
  count: number = 1,
  now: Date = new Date()
): Promise<void> {
  if (count <= 0) return;
  const state = await readQuotaState(now);
  const next = {
    dayKey: state.dayKey,
    dailyUsed: state.dailyUsed + count,
    monthKey: state.monthKey,
    monthlyUsed: state.monthlyUsed + count,
  };

  await prisma.searchCache.upsert({
    where: {
      normalizedQuery_sourceId: {
        normalizedQuery: QUOTA_QUERY_KEY,
        sourceId: QUOTA_SOURCE_ID,
      },
    },
    update: {
      payloadJson: JSON.stringify(next),
      checkedAt: now,
      expiresAt: new Date(now.getTime() + 31 * 24 * 60 * 60 * 1000),
    },
    create: {
      normalizedQuery: QUOTA_QUERY_KEY,
      sourceId: QUOTA_SOURCE_ID,
      payloadJson: JSON.stringify(next),
      checkedAt: now,
      expiresAt: new Date(now.getTime() + 31 * 24 * 60 * 60 * 1000),
    },
  });
}
