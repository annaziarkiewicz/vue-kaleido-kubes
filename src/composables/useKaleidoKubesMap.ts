import { ref } from 'vue'

import { useKaleidoKubesMovement } from '@/composables/useKaleidoKubesMovement'

import type { PlacedTile, Tile } from '@/types/kaleidoKubes'

export const useKaleidoKubesMap = () => {
    const cols = 9
    const rows = 9

    const {
        createTile,
        getRandomColor
    } = useKaleidoKubesMovement()

    const centerIndex = Math.floor((cols * rows) / 2)
    const tiles = ref<(PlacedTile | null)[]>([])

    const createStartTile = (
        colorCount: number,
        firstTile: Tile
    ): PlacedTile => {
        const startTile = createTile(colorCount)
        const matchingColor = getRandomColor(firstTile.edges)
        const edgeIndex = Math.floor(Math.random() * startTile.edges.length)

        startTile.edges[edgeIndex] = matchingColor

        return {
            edges: [...startTile.edges],
            rotation: startTile.rotation,
            score: 0
        }
    }

    const initMap = (
        colorCount: number,
        firstTile: Tile
    ) => {
        tiles.value = Array.from(
            { length: cols * rows },
            () => null
        )

        tiles.value[centerIndex] = createStartTile(colorCount, firstTile)
    }

    const isFull = () => {
        return tiles.value.every(tile => tile !== null)
    }

    const placeTile = (
        index: number,
        tile: PlacedTile
    ) => {
        if (tiles.value[index]) return false

        tiles.value[index] = {
            edges: [...tile.edges],
            rotation: tile.rotation,
            score: tile.score
        }

        return true
    }

    return {
        cols,
        initMap,
        isFull,
        placeTile,
        rows,
        tiles
    }
}