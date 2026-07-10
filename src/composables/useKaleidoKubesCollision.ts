import { useKaleidoKubesMovement } from '@/composables/useKaleidoKubesMovement'

import type { PlacedTile, Tile } from '@/types/kaleidoKubes'

type EdgeIndex = 0 | 1 | 2 | 3

type NeighborPosition = {
    opposite: EdgeIndex
    side: EdgeIndex
    x: number
    y: number
}

export const useKaleidoKubesCollision = () => {
    const { rotate } = useKaleidoKubesMovement()

    const getPosition = (index: number, cols: number) => {
        return {
            x: index % cols,
            y: Math.floor(index / cols)
        }
    }

    const getNeighborPositions = (
        x: number,
        y: number,
        cols: number,
        rows: number
    ) => {
        const neighbors: NeighborPosition[] = []

        if (y > 0) {
            neighbors.push({
                opposite: 2,
                side: 0,
                x,
                y: y - 1
            })
        }

        if (x < cols - 1) {
            neighbors.push({
                opposite: 3,
                side: 1,
                x: x + 1,
                y
            })
        }

        if (y < rows - 1) {
            neighbors.push({
                opposite: 0,
                side: 2,
                x,
                y: y + 1
            })
        }

        if (x > 0) {
            neighbors.push({
                opposite: 1,
                side: 3,
                x: x - 1,
                y
            })
        }

        return neighbors
    }

    const getTileEdges = (tile: Tile) => {
        return rotate(tile.edges, tile.rotation)
    }

    const getNeighbor = (
        neighbor: NeighborPosition,
        tiles: (PlacedTile | null)[],
        cols: number
    ) => {
        return tiles[neighbor.y * cols + neighbor.x]
    }

    const getMatches = (
        index: number,
        tile: Tile,
        tiles: (PlacedTile | null)[],
        cols: number,
        rows: number
    ) => {
        const { x, y } = getPosition(index, cols)
        const edges = getTileEdges(tile)

        return getNeighborPositions(x, y, cols, rows).reduce((matches, neighbor) => {
            const neighborTile = getNeighbor(neighbor, tiles, cols)
            if (!neighborTile) return matches

            const neighborEdges = getTileEdges(neighborTile)

            if (edges[neighbor.side] !== neighborEdges[neighbor.opposite]) {
                return matches
            }

            return matches + 1
        }, 0)
    }

    const hasMismatch = (
        index: number,
        tile: Tile,
        tiles: (PlacedTile | null)[],
        cols: number,
        rows: number
    ) => {
        const { x, y } = getPosition(index, cols)
        const edges = getTileEdges(tile)

        return getNeighborPositions(x, y, cols, rows).some(neighbor => {
            const neighborTile = getNeighbor(neighbor, tiles, cols)
            if (!neighborTile) return false

            const neighborEdges = getTileEdges(neighborTile)

            return edges[neighbor.side] !== neighborEdges[neighbor.opposite]
        })
    }

    const hasNeighbor = (
        index: number,
        tiles: (PlacedTile | null)[],
        cols: number,
        rows: number
    ) => {
        const { x, y } = getPosition(index, cols)

        return getNeighborPositions(x, y, cols, rows).some(neighbor => {
            return getNeighbor(neighbor, tiles, cols) !== null
        })
    }

    const canPlace = (
        index: number,
        tile: Tile,
        tiles: (PlacedTile | null)[],
        cols: number,
        rows: number
    ) => {
        if (tiles[index]) return false
        if (!hasNeighbor(index, tiles, cols, rows)) return false
        if (hasMismatch(index, tile, tiles, cols, rows)) return false

        return getMatches(index, tile, tiles, cols, rows) > 0
    }

    const hasPossibleMoves = (
        tile: Tile,
        tiles: (PlacedTile | null)[],
        cols: number,
        rows: number
    ) => {
        for (let rotation = 0; rotation < 4; rotation++) {
            const rotatedTile: Tile = {
                edges: [...tile.edges],
                rotation: (tile.rotation + rotation) % 4
            }

            for (let index = 0; index < tiles.length; index++) {
                if (canPlace(index, rotatedTile, tiles, cols, rows)) {
                    return true
                }
            }
        }

        return false
    }

    return {
        canPlace,
        getMatches,
        hasMismatch,
        hasNeighbor,
        hasPossibleMoves
    }
}