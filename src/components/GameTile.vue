<template>
    <div
        class="az-tile"
        :class="{ 'az-tile--preview': props.preview }"
    >
        <svg
            class="az-tile__svg"
            :style="svgStyle"
            viewBox="0 0 100 100"
        >
            <polygon
                :fill="edgeColors[props.edges[0]]"
                points="50,50 0,0 100,0"
                stroke="#E7E7E3"
                stroke-width="2"
            />

            <polygon
                :fill="edgeColors[props.edges[1]]"
                points="50,50 100,0 100,100"
                stroke="#E7E7E3"
                stroke-width="2"
            />

            <polygon
                :fill="edgeColors[props.edges[2]]"
                points="50,50 100,100 0,100"
                stroke="#E7E7E3"
                stroke-width="2"
            />

            <polygon
                :fill="edgeColors[props.edges[3]]"
                points="50,50 0,100 0,0"
                stroke="#E7E7E3"
                stroke-width="2"
            />
        </svg>
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'

import type { Edges } from '@/types/kaleidoKubes'

const props = withDefaults(defineProps<{
    edges: Edges
    preview?: boolean
    rotation?: number
}>(), {
    preview: false,
    rotation: 0
})

const edgeColors: Record<string, string> = {
    mint: '#8FD8D6',
    rose: '#E08DA6',
    navy: '#587993',
    skin: '#F4D1B6',
    lilac: '#C875BA'
}

const svgStyle = computed(() => {
    return {
        transform: `rotate(${props.rotation * 90}deg)`
    }
})
</script>

<style lang="scss" scoped>
.az-tile {
    width: 64px;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: center;

    &--preview {
        cursor: pointer;
    }

    &__svg {
        width: 100%;
        height: 100%;
        display: block;
        transition: transform 0.15s ease-in-out;
    }
}
</style>