<template>
    <div
        ref="gameBoardRef"
        class="az-board"
        tabindex="0"
        @click="onLeftClick"
        @contextmenu.prevent="onRightClick"
        @mouseleave="game.clearHoverCell"
        @mousemove="onMouseMove"
    >
        <div
            v-for="(tile, index) in game.tiles.value"
            :key="index"
            class="az-board__cell"
        >
            <GameTile
                v-if="tile"
                :edges="tile.edges"
                :rotation="tile.rotation"
            />

            <GameTile
                v-else-if="game.isHoverCell(index)"
                :edges="game.currentTile.value.edges"
                :preview="true"
                :rotation="game.currentTile.value.rotation"
            />
        </div>

        <slot />
    </div>
</template>

<script lang="ts" setup>
import { onUnmounted, ref, toRef, watch } from 'vue'

import GameTile from '@/components/GameTile.vue'

import { useKaleidoKubesGame } from '@/composables/useKaleidoKubesGame'

const props = defineProps<{
    paused: boolean
    round: number
}>()

const emit = defineEmits<{
    (event: 'lost'): void
    (event: 'score', value: number): void
    (event: 'time', value: number): void
    (event: 'won'): void
}>()

const gameBoardRef = ref<HTMLDivElement | null>(null)
const game = useKaleidoKubesGame(
    toRef(props, 'paused'),
    toRef(props, 'round')
)
const resultEmitted = ref(false)

const getCellIndexFromMouse = (event: MouseEvent) => {
    const boardRect = gameBoardRef.value?.getBoundingClientRect()
    if (!boardRect) return null

    const column = Math.floor((event.clientX - boardRect.left) / 64)
    const row = Math.floor((event.clientY - boardRect.top) / 64)

    if (
        row < 0 ||
        column < 0 ||
        row >= game.rows ||
        column >= game.cols
    ) {
        return null
    }

    return row * game.cols + column
}

const emitGameResult = () => {
    if (resultEmitted.value) return

    if (game.winner.value === 'won') {
        resultEmitted.value = true
        emit('won')
        return
    }

    if (game.winner.value === 'lost') {
        resultEmitted.value = true
        emit('lost')
    }
}

const onMouseMove = (event: MouseEvent) => {
    if (props.paused) {
        game.clearHoverCell()
        return
    }

    const index = getCellIndexFromMouse(event)

    if (index === null) {
        game.clearHoverCell()
        return
    }

    game.setHoverCell(index)
}

const onLeftClick = () => {
    if (props.paused) return

    game.handlePlayerClick()
}

const onRightClick = () => {
    if (props.paused) return

    game.rotateTile()
}

watch(game.score, value => {
    emit('score', value)
}, { immediate: true })

watch(game.time, value => {
    emit('time', value)
}, { immediate: true })

watch(game.winner, () => {
    emitGameResult()
})

onUnmounted(() => {
    game.stopAll()
})
</script>

<style lang="scss" scoped>
.az-board {
    position: relative;
    width: 576px;
    height: 576px;
    display: grid;
    grid-template-columns: repeat(9, 64px);
    grid-template-rows: repeat(9, 64px);
    background-color: $color-milk-200;
    background-image:
        repeating-linear-gradient(45deg, $color-milk-200 25%, transparent 25%, transparent 75%, $color-milk-200 75%, $color-milk-200),
        repeating-linear-gradient(45deg, $color-milk-200 25%, #EFEFEB 25%, #EFEFEB 75%, $color-milk-200 75%, $color-milk-200);
    background-position: 0 0, 64px 64px;
    background-size: 128px 128px;
    outline: none;

    &__cell {
        position: relative;
        width: 64px;
        height: 64px;
    }
}
</style>