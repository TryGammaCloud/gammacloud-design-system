import { onBeforeUnmount, onMounted, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from "vue"

/**
 * Deterministically returns a progress value between 0 and 100 that decays as it approaches 100,
 * based on a maximum duration and the elapsed time.
 */
export function getSimulatedProgress(maxTime: number, elapsedTime: number) {
  const P_max = 99.9
  const P1 = 35
  const initialRate = (3 * 100) / maxTime
  const t1 = P1 / initialRate
  let percentage
  if (elapsedTime <= t1) {
    percentage = initialRate * elapsedTime
  } else {
    const k = 4
    const remainingTime = maxTime - t1
    const timeSinceT1 = elapsedTime - t1
    percentage = P1 + (P_max - P1) * (1 - Math.exp(-k * (timeSinceT1 / remainingTime)))
  }
  return Math.min(percentage, P_max)
}

/** A number that increases over time, decaying as it approaches 100, without ever reaching it. */
export function useSimulatedProgress(
  startAt: number,
  maxDuration: MaybeRefOrGetter<number>,
  completed?: MaybeRefOrGetter<boolean>,
): Ref<number> {
  const progress = ref(getSimulatedProgress(toValue(maxDuration), Date.now() - startAt))
  let timer: ReturnType<typeof setInterval> | undefined
  const stop = () => timer !== undefined && clearInterval(timer)
  const tick = () => {
    const elapsed = Date.now() - startAt
    const max = toValue(maxDuration)
    progress.value = elapsed >= max ? 100 : getSimulatedProgress(max, elapsed)
  }
  const sync = () => {
    stop()
    if (toValue(completed)) progress.value = 100
    else timer = setInterval(tick, 100)
  }
  onMounted(sync)
  watch(() => toValue(completed), sync)
  onBeforeUnmount(stop)
  return progress
}
