const map = new Map<number, number>()

let waitingIntervalId = 0

function getLastUntilOneLeft(arr: number[]): number {
  // we should ensure that arr is not empty
  if (arr.length === 0) {
    throw new Error("Array can't be empty!")
  }

  if (arr.length > 1) {
    const item = arr.pop()

    // can be omited, because arr is typed as number[]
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
  // we should ensure that timeouts is not empty
  if (timeouts.length === 0) {
    throw new Error('Timeouts array cannot be empty')
  }

  waitingIntervalId += 1

  // we introduce the isExecuting flag in order to stop execution of new handlers until current is running
  let isExecuting = false

  function internalHandler(...argsInternal: any[]): void {
    // if some handler is running, dont start new one
    if (isExecuting) {
      return
    }

    isExecuting = true

    // we introduce promise to ensure that handler is running asynchronously
    // that way next timeout won't be set until the current handler is executed
    Promise.resolve(handler(...argsInternal))
      .then(() => {
        // reset flag
        isExecuting = false

        // set the next timeout after the handler execution
        map.set(
          waitingIntervalId,
          window.setTimeout(
            internalHandler,
            getLastUntilOneLeft(timeouts),
            ...args
          )
        )
      })
      .catch((e) => {
        console.error('Error executing handler:', e)
        isExecuting = false
      })
  }

  // invoke internalHandler first time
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
    // ensure that we remove timeout from the map too
    map.delete(intervalId)
  } else {
    // handling the edge case when the passed intervalId doesnt exist
    throw new Error(`Interval ID ${intervalId} does not exist!`)
  }
}
