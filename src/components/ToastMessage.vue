<template>
  <transition name="fade">
    <div v-if="visible" class="toast-message">
      {{ message }}
    </div>
  </transition>
</template>

<script>
export default {
  name: 'ToastMessage',
  props: {
    visible: Boolean,
    message: String
  }
};
</script>

<style scoped>
.toast-message {
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: #2e241fe6;
  backdrop-filter: blur(8px);
  color: #fffaef;
  padding: 0.7rem 1.5rem;
  border-radius: 60px;
  font-size: 0.85rem;
  z-index: 1000;
  white-space: nowrap;
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

@media (max-width: 550px) {
  .toast-message {
    white-space: normal;
    max-width: 85vw;
    text-align: center;
  }
}
</style>