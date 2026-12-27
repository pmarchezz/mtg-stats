<script setup lang="ts">
import Button from '@/shared/components/Button/Button.vue'

const props = withDefaults(
	defineProps<{
		open: boolean
		title: string
		message: string
		confirmLabel?: string
		danger?: boolean
	}>(),
	{ confirmLabel: 'Confirm', danger: true }
)
const emit = defineEmits<{ confirm: []; cancel: [] }>()
</script>

<template>
	<Teleport to="body">
		<Transition name="fade">
			<div v-if="props.open" class="mtgs__dialog" @click.self="emit('cancel')">
				<div class="mtgs__dialog__panel">
					<h2 class="mtgs__dialog__title">{{ props.title }}</h2>
					<p class="mtgs__dialog__message">{{ props.message }}</p>
					<div class="mtgs__dialog__actions">
						<Button variant="ghost" size="sm" @click="emit('cancel')">Cancel</Button>
						<Button
							:variant="props.danger ? 'danger' : 'primary'"
							size="sm"
							@click="emit('confirm')"
						>
							{{ props.confirmLabel }}
						</Button>
					</div>
				</div>
			</div>
		</Transition>
	</Teleport>
</template>

<style lang="scss" scoped>
.mtgs__dialog {
	position: fixed;
	inset: 0;
	z-index: 50;
	display: flex;
	align-items: center;
	justify-content: center;
	background: rgba(0, 0, 0, 0.7);

	&__panel {
		width: 100%;
		max-width: 24rem;
		margin: 0 16px;
		padding: 24px;
		border-radius: $radius-lg;
		background: $color-surface;
		box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
	}

	&__title {
		margin-bottom: 8px;
		font-size: $font-lg;
		font-weight: 600;
		color: $color-text-primary;
	}

	&__message {
		margin-bottom: 24px;
		font-size: $font-sm;
		color: $color-text-secondary;
	}

	&__actions {
		display: flex;
		justify-content: flex-end;
		gap: 12px;
	}
}

.fade-enter-active,
.fade-leave-active {
	transition: opacity 0.15s;
}

.fade-enter-from,
.fade-leave-to {
	opacity: 0;
}
</style>
