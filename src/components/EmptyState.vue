<template>
  <div class="empty-state">
    <div class="empty-icon">{{ icon }}</div>
    <h4 class="empty-title">{{ title }}</h4>
    <p class="empty-desc">{{ description }}</p>
    <button v-if="action" class="empty-action" @click="$emit('action')">
      {{ action }}
    </button>
  </div>
</template>

<script>
export default {
  name: 'EmptyState',
  props: {
    icon: { type: String, default: '📭' },
    title: { type: String, default: '这里空空的' },
    description: { type: String, default: '' },
    action: { type: String, default: '' }
  },
  emits: ['action']
};
</script>

<style scoped>
.empty-state {
  text-align: center;
  padding: 3rem 2rem;
}

.empty-icon {
  font-size: 3.5rem;
  margin-bottom: 1rem;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

.empty-title {
  font-size: 1.1rem;
  color: #5a4a3a;
  margin: 0 0 0.5rem 0;
}

.empty-desc {
  font-size: 0.85rem;
  color: #ab9a86;
  margin: 0 0 1.2rem 0;
}

.empty-action {
  background: #5c4b3a;
  color: white;
  border: none;
  padding: 0.6rem 1.5rem;
  border-radius: 2rem;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
}

.empty-action:hover {
  background: #3f3225;
  transform: translateY(-1px);
}
</style>
