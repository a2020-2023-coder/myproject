<template>
  <div class="bottle-entrance">
    <div class="bottle-card" @click="$emit('pick-bottle')">
      <div class="bottle-icon">🍾</div>
      <div class="bottle-text">
        <h4>捞一个漂流瓶</h4>
        <p>大海里漂着陌生人的心事</p>
      </div>
      <div class="bottle-arrow">→</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'BottleEntrance',
  emits: ['pick-bottle']
};
</script>

<style scoped>
.bottle-entrance {
  margin: 0 2rem 1.5rem 2rem;
}

.bottle-card {
  background: linear-gradient(135deg, #e8f4f8 0%, #d4eaf5 100%);
  border-radius: 1.5rem;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(100, 150, 200, 0.3);
}

.bottle-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(100, 150, 200, 0.2);
}

.bottle-icon {
  font-size: 2.5rem;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
}

.bottle-text h4 {
  margin: 0;
  color: #2c5f8a;
  font-size: 1rem;
}

.bottle-text p {
  margin: 0;
  font-size: 0.75rem;
  color: #5a8fb0;
}

.bottle-arrow {
  margin-left: auto;
  font-size: 1.2rem;
  color: #2c5f8a;
}

@media (max-width: 550px) {
  .bottle-entrance {
    margin: 0 1rem 1rem 1rem;
  }
}
</style>