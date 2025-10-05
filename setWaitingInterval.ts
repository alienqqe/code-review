const map = new Map<number, number>()

let waitingIntervalId = 0

function getLastUntilOneLeft(arr: number[]): number {
  // we must ensure that arr is not empty!

  if (arr.length > 1) {
    const item = arr.pop()

    // we can omit this check, because the arr is the array of numbers
    if (typeof item !== 'number') {
      throw new Error('Invalid item type')
    }

    return item
  }

  return arr[0]
}

/**
 * This function mimics the behavior of setInterval with one key difference:
 * if the callback function takes too long to execute or if the browser throttles,
 * subsequent calls to the callback function will not occur.
 *
 * Additionally, we pass an array of timeouts to define an increasing delay period.
 * For example, given the array [16, 8, 4, 2], the delays will be 2, 4, 8, 16, 16, 16...
 */
export function setWaitingInterval(
  handler: Function,
  timeouts: number[],
  ...args: any[]
): number {
  // we must ensure tht timeouts is not empty!

  waitingIntervalId += 1

  function internalHandler(...argsInternal: any[]): void {
    // this way we pass the array of args to the handler, not the args itself
    // pass the ...argsInternal
    handler(argsInternal)
    map.set(
      waitingIntervalId,
      window.setTimeout(internalHandler, getLastUntilOneLeft(timeouts), ...args)
    )
  }

  // we should also make the handler execution and setting of the next timeout asyncronus, so there is no overlap
  // we can make it by introducing promise and isExecuting flag (as shown in the setWaitingIntervalReviewed.ts)

  map.set(
    waitingIntervalId,
    window.setTimeout(internalHandler, getLastUntilOneLeft(timeouts), ...args)
  )

  return waitingIntervalId
}

export function clearWaitingInterval(intervalId: number): void {
  const realTimeoutId = map.get(intervalId)

  if (typeof realTimeoutId === 'number') {
    clearTimeout(realTimeoutId)
    // we didnt delete the intervalId from the map, so it takes up additional memory
    // delete the intervalId from map if we no longer need it
  }
  // we should also handle the case when the intervalId does not exist
}
