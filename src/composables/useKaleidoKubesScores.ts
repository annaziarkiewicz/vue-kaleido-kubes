type ScoreItem = {
    date: number
    name: string
    score: number
}

export const useKaleidoKubesScores = () => {
    const storageKey = 'vue-kaleido-kubes'
    const maxItems = 8

    const sortScores = (scores: ScoreItem[]): ScoreItem[] => {
        return [...scores].sort((firstScore, secondScore) => {
            if (secondScore.score !== firstScore.score) {
                return secondScore.score - firstScore.score
            }

            return firstScore.date - secondScore.date
        })
    }

    const getScores = (): ScoreItem[] => {
        try {
            const rawScores = localStorage.getItem(storageKey)
            const scores: ScoreItem[] = rawScores
                ? JSON.parse(rawScores)
                : []

            return sortScores(scores)
        } catch {
            return []
        }
    }

    const saveScores = (scores: ScoreItem[]): void => {
        localStorage.setItem(storageKey, JSON.stringify(scores))
    }

    const isHighScore = (score: number): boolean => {
        const scores = getScores()
        const lastScore = scores[scores.length - 1]

        if (scores.length < maxItems) return true
        if (!lastScore) return true

        return score > lastScore.score
    }

    const addScore = (scoreItem: Pick<ScoreItem, 'name' | 'score'>): void => {
        const scores = getScores()
        const nextScores = sortScores([
            ...scores,
            {
                ...scoreItem,
                date: Date.now()
            }
        ]).slice(0, maxItems)

        saveScores(nextScores)
    }

    return {
        addScore,
        getScores,
        isHighScore,
        maxItems
    }
}