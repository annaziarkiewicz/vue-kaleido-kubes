export type GameOverlay =
    | null
    | 'input'
    | 'lost'
    | 'roundTransition'

export type GameResult = 'lost' | 'won' | null

export type GameScreen = 'game' | 'highScores' | 'howToPlay' | 'menu'

export type Score = {
    current: number
}

export type Edges = [string, string, string, string]

export type Tile = {
    edges: Edges
    rotation: number
}

export type PlacedTile = Tile & {
    score: number
}