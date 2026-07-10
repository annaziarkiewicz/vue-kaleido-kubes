import { computed, ref, watch, type Ref } from 'vue'

import { useKaleidoKubesCollision } from '@/composables/useKaleidoKubesCollision'
import { useKaleidoKubesMap } from '@/composables/useKaleidoKubesMap'
import { useKaleidoKubesMovement } from '@/composables/useKaleidoKubesMovement'

import type {
    GameResult,
    PlacedTile,
    Tile
} from '@/types/kaleidoKubes'

export const useKaleidoKubesGame = (
    paused: Ref<boolean>,
    round: Ref<number>
) => {
    const boardCompletedScore = 100
    const gameActionDelay = 1000
    const initialTime = 30

    const {
        cols,
        initMap,
        isFull,
        placeTile,
        rows,
        tiles
    } = useKaleidoKubesMap()

    const {
        canPlace,
        getMatches,
        hasPossibleMoves
    } = useKaleidoKubesCollision()

    const {
        createTile,
        rotateRight
    } = useKaleidoKubesMovement()

    const currentTile = ref<Tile>(createTile(3))
    const hoverCellIndex = ref<number | null>(null)
    const noMoves = ref(false)
    const score = ref(0)
    const time = ref(initialTime)
    const winner = ref<GameResult>(null)

    let noMovesTimeout: ReturnType<typeof setTimeout> | null = null
    let timer: ReturnType<typeof setInterval> | null = null

    const colorCount = computed(() => {
        if (round.value <= 1) return 3
        if (round.value === 2) return 4

        return 5
    })

    const timerRunning = computed(() => {
        return (
            !paused.value &&
            winner.value === null &&
            !noMoves.value
        )
    })

    const scoreValues: Record<number, number> = {
        1: 5,
        2: 10,
        3: 20,
        4: 40
    }

    const getScoreValue = (matches: number) => {
        return scoreValues[matches] || 0
    }

    const addScore = (scoreValue: number) => {
        score.value += scoreValue
    }

    const addRoundBonus = () => {
        score.value += boardCompletedScore
    }

    const stopTimer = () => {
        if (timer === null) return

        clearInterval(timer)
        timer = null
    }

    const startTimer = () => {
        if (timer !== null) return
        if (!timerRunning.value) return

        timer = setInterval(() => {
            time.value--

            if (time.value > 0) return

            finishGame('lost')
        }, 1000)
    }

    const resetTimer = () => {
        stopTimer()

        time.value = initialTime

        startTimer()
    }

    const stopNoMovesTimeout = () => {
        if (noMovesTimeout === null) return

        clearTimeout(noMovesTimeout)
        noMovesTimeout = null
    }

    const stopAll = () => {
        stopTimer()
        stopNoMovesTimeout()
    }

    const clearHoverCell = () => {
        hoverCellIndex.value = null
    }

    const setHoverCell = (index: number) => {
        if (index < 0 || index >= tiles.value.length) {
            clearHoverCell()
            return
        }

        hoverCellIndex.value = index
    }

    const isHoverCell = (index: number) => {
        return hoverCellIndex.value === index
    }

    const replaceCurrentTile = () => {
        currentTile.value = createTile(colorCount.value)
    }

    const checkLose = () => {
        return !hasPossibleMoves(
            currentTile.value,
            tiles.value,
            cols,
            rows
        )
    }

    const finishGame = (result: GameResult) => {
        if (result === null) return false
        if (winner.value !== null) return false

        if (result === 'won') {
            addRoundBonus()
        }

        winner.value = result

        stopAll()
        clearHoverCell()

        return true
    }

    const finishNoMoves = () => {
        if (noMoves.value) return

        noMoves.value = true
        stopTimer()
        clearHoverCell()

        noMovesTimeout = setTimeout(() => {
            finishGame('lost')
        }, gameActionDelay)
    }

    const evaluateEnd = () => {
        if (isFull()) {
            return finishGame('won')
        }

        if (checkLose()) {
            finishNoMoves()
            return true
        }

        return false
    }

    const handlePlayerClick = () => {
        if (paused.value) return
        if (winner.value !== null) return
        if (noMoves.value) return
        if (hoverCellIndex.value === null) return

        const index = hoverCellIndex.value
        const tile = currentTile.value

        if (!canPlace(index, tile, tiles.value, cols, rows)) return

        const matches = getMatches(
            index,
            tile,
            tiles.value,
            cols,
            rows
        )
        const scoreValue = getScoreValue(matches)

        const placedTile: PlacedTile = {
            edges: [...tile.edges],
            rotation: tile.rotation,
            score: scoreValue
        }

        if (!placeTile(index, placedTile)) return

        addScore(scoreValue)

        if (isFull()) {
            finishGame('won')
            return
        }

        replaceCurrentTile()

        if (evaluateEnd()) return

        resetTimer()
    }

    const rotateTile = () => {
        if (paused.value) return
        if (winner.value !== null) return
        if (noMoves.value) return

        currentTile.value = rotateRight(currentTile.value)
    }

    const initGame = () => {
        stopAll()

        noMoves.value = false
        score.value = 0
        time.value = initialTime
        winner.value = null

        replaceCurrentTile()
        initMap(colorCount.value, currentTile.value)
        clearHoverCell()
    }

    watch(timerRunning, value => {
        if (value) {
            startTimer()
            return
        }

        stopTimer()
    })

    watch(paused, value => {
        if (!value) return

        clearHoverCell()
    })

    initGame()

    return {
        clearHoverCell,
        cols,
        currentTile,
        handlePlayerClick,
        isHoverCell,
        rotateTile,
        rows,
        score,
        setHoverCell,
        stopAll,
        tiles,
        time,
        winner
    }
}