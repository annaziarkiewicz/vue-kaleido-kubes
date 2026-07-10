import type { Edges, Tile } from '@/types/kaleidoKubes'

export const colors: string[] = [
    'mint',
    'rose',
    'navy',
    'skin',
    'lilac'
]

export const useKaleidoKubesMovement = () => {
    const getRandomColor = (availableColors: string[]) => {
        return availableColors[Math.floor(Math.random() * availableColors.length)]
    }

    const rotate = (
        edges: Edges,
        rotation: number
    ): Edges => {
        const normalizedRotation = ((rotation % 4) + 4) % 4

        if (normalizedRotation === 0) return edges
        if (normalizedRotation === 1) return [edges[3], edges[0], edges[1], edges[2]]
        if (normalizedRotation === 2) return [edges[2], edges[3], edges[0], edges[1]]

        return [edges[1], edges[2], edges[3], edges[0]]
    }

    const rotateRight = (tile: Tile): Tile => {
        return {
            edges: [...tile.edges],
            rotation: tile.rotation + 1
        }
    }

    const getRoundColors = (colorCount: number) => {
        return colors.slice(0, colorCount)
    }

    const createTile = (colorCount: number): Tile => {
        const roundColors = getRoundColors(colorCount)

        return {
            edges: [
                getRandomColor(roundColors),
                getRandomColor(roundColors),
                getRandomColor(roundColors),
                getRandomColor(roundColors)
            ],
            rotation: 0
        }
    }

    return {
        colors,
        createTile,
        getRandomColor,
        getRoundColors,
        rotate,
        rotateRight
    }
}