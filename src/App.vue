<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Home, Swords, BarChart2, Users, Plus } from 'lucide-vue-next'
import { usePlayersStore } from '@/shared/stores/players'
import { useEventsStore } from '@/shared/stores/events'

const route = useRoute()
const router = useRouter()
const playersStore = usePlayersStore()
const eventsStore = useEventsStore()

onMounted(async () => {
	await Promise.all([playersStore.loadAll(), eventsStore.loadAll()])
})

const tabs = [
	{ name: 'home', label: 'Home', icon: Home, path: '/home' },
	{ name: 'events', label: 'Events', icon: Swords, path: '/events' },
	{ name: 'stats', label: 'Stats', icon: BarChart2, path: '/stats' },
	{ name: 'players', label: 'Players', icon: Users, path: '/players' }
]

const activeTab = computed(() => {
	const name = route.name as string
	if (name?.startsWith('event')) return 'events'
	return name
})

const showFab = computed(() => route.name === 'events')
</script>

<template>
	<div class="mtgs__app">
		<main class="mtgs__app__main">
			<RouterView />
		</main>

		<Transition name="fab">
			<button
				v-if="showFab"
				class="mtgs__app__fab"
				aria-label="Create event"
				@click="router.push('/events/create')"
			>
				<Plus :size="24" />
			</button>
		</Transition>

		<nav class="mtgs__app__tab-bar mtgs__safe-bottom">
			<button
				v-for="tab in tabs"
				:key="tab.name"
				class="mtgs__app__tab"
				:class="{ 'mtgs__app__tab--active': activeTab === tab.name }"
				:aria-current="activeTab === tab.name ? 'page' : undefined"
				@click="router.push(tab.path)"
			>
				<component :is="tab.icon" :size="20" />
				<span>{{ tab.label }}</span>
			</button>
		</nav>
	</div>
</template>

<style lang="scss" scoped>
.mtgs__app {
	display: flex;
	flex-direction: column;
	height: 100%;
	background: $color-bg;

	&__main {
		flex: 1;
		overflow-y: auto;
		padding-bottom: calc(#{$tab-bar-height} + env(safe-area-inset-bottom) + 8px);
	}

	&__fab {
		position: fixed;
		right: 16px;
		bottom: calc(#{$tab-bar-height} + 24px + env(safe-area-inset-bottom));
		z-index: 30;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 56px;
		height: 56px;
		border-radius: $radius-full;
		background: $color-accent;
		color: $color-on-accent;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
		transition: transform 0.15s;

		&:active {
			transform: scale(0.95);
		}
	}

	&__tab-bar {
		position: fixed;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: 20;
		display: flex;
		border-top: 1px solid $color-surface-2;
		background: rgba($color-surface, 0.95);
		backdrop-filter: blur(6px);
	}

	&__tab {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 2px;
		padding: 8px 0 6px;
		font-size: $font-xs;
		color: $color-text-secondary;
		transition: color 0.15s;

		&--active {
			color: $color-accent;
		}
	}
}

.fab-enter-active,
.fab-leave-active {
	transition:
		opacity 0.15s,
		transform 0.15s;
}

.fab-enter-from,
.fab-leave-to {
	opacity: 0;
	transform: scale(0.8);
}
</style>
