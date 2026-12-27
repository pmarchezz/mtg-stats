import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '@/views/HomeView/HomeView.vue'
import EventsView from '@/views/EventsView/EventsView.vue'
import EventDetailView from '@/views/EventDetailView/EventDetailView.vue'
import CreateEventView from '@/views/CreateEventView/CreateEventView.vue'
import StatsView from '@/views/StatsView/StatsView.vue'
import PlayersView from '@/views/PlayersView/PlayersView.vue'

const router = createRouter({
	history: createWebHashHistory(),
	routes: [
		{ path: '/', redirect: '/home' },
		{ path: '/home', name: 'home', component: HomeView },
		{ path: '/events', name: 'events', component: EventsView },
		{ path: '/events/create', name: 'create-event', component: CreateEventView },
		{ path: '/events/:id/edit', name: 'edit-event', component: CreateEventView, props: true },
		{ path: '/events/:id', name: 'event-detail', component: EventDetailView, props: true },
		{ path: '/stats', name: 'stats', component: StatsView },
		{ path: '/players', name: 'players', component: PlayersView }
	]
})

export default router
