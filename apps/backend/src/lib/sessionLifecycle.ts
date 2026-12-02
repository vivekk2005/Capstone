import { prisma } from './prisma';
import { logAudit } from './audit';

/**
 * Transitions eligible ACTIVE training sessions whose endTime has passed to COMPLETED.
 * Leaves SCHEDULED sessions that never started untouched and avoids modifying attendance rows.
 */
export async function completeExpiredActiveSessions(now: Date = new Date()): Promise<number> {
  const result = await prisma.trainingSession.updateMany({
    where: {
      status: 'ACTIVE',
      endTime: { lt: now },
    },
    data: {
      status: 'COMPLETED',
    },
  });

  if (result.count > 0) {
    await logAudit({
      action: 'AUTO_COMPLETE_SESSIONS',
      entityType: 'TRAINING_SESSION',
      details: {
        completedCount: result.count,
        triggeredAt: now.toISOString(),
      },
    });
  }

  return result.count;
}

/**
 * Starts a periodic interval to finalize expired ACTIVE training sessions automatically.
 */
export function startSessionCompletionScheduler(intervalMs: number = 60_000): NodeJS.Timeout {
  const timer = setInterval(() => {
    completeExpiredActiveSessions().catch((err) => {
      console.error('Automatic session completion sweep failed:', err);
    });
  }, intervalMs);

  // Allow Node to exit cleanly if only the scheduler timer remains active
  timer.unref();
  return timer;
}
