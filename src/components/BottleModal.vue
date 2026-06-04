
<template>
  <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content bottle-modal">
      <div class="modal-header">
        <h3>🍾 你捞到了一个漂流瓶</h3>
        <button @click="$emit('close')" class="close-btn">×</button>
      </div>
      <div class="modal-body">
        <div v-if="loading" class="bottle-loading">
          <div class="loading-wave">🌊</div>
          <p>正在大海中寻找漂流瓶...</p>
        </div>
        
        <div v-else-if="bottle" class="bottle-content">
          <div class="bottle-meta">
            <span class="bottle-anonymous">🌊 {{ bottle.anonymousId }}</span>
            <span class="bottle-mood">{{ bottle.moodIcon }} {{ bottle.moodLabel }}</span>
          </div>
          <p class="bottle-message">{{ bottle.content }}</p>
          <div class="bottle-stats">
            <span>🤗 {{ bottle.hugs }} 人给过拥抱</span>
          </div>
          
          <div class="bottle-reply-section">
            <textarea 
              v-model="replyContent" 
              placeholder="写下你的回应，它会漂回给TA..."
              rows="3"
              class="bottle-reply-input"
            ></textarea>
            <div class="bottle-reply-actions">
              <button @click="$emit('hug')" class="bottle-hug-btn">
                🤗 给TA一个拥抱
              </button>
              <button @click="$emit('reply', replyContent)" class="bottle-send-btn">
                💌 漂回回应
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'BottleModal',
  props: {
    visible: Boolean,
    loading: Boolean,
    bottle: Object
  },
  emits: ['close', 'hug', 'reply'],
  data() {
    return {
      replyContent: ''
    };
  },
  watch: {
    bottle(val) {
      if (val) {
        this.replyContent = '';
      }
    }
  }
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.modal-content {
  background: #fffef7;
  border-radius: 1.5rem;
  width: 90%;
  max-width: 400px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.modal-content.bottle-modal {
  max-width: 500px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.2rem 1.5rem;
  background: #2e241f;
  color: #fdf8ed;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.2rem;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #fdf8ed;
  opacity: 0.7;
}

.close-btn:hover {
  opacity: 1;
}

.modal-body {
  padding: 1.5rem;
}

.bottle-content {
  padding: 0.5rem 0;
}

.bottle-meta {
  display: flex;
  gap: 0.8rem;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px dashed #e0d5c5;
}

.bottle-anonymous {
  font-size: 0.8rem;
  color: #5a8fb0;
  background: #e8f4f8;
  padding: 0.2rem 0.8rem;
  border-radius: 20px;
}

.bottle-mood {
  font-size: 0.8rem;
  color: #aa947c;
}

.bottle-message {
  font-size: 1rem;
  line-height: 1.6;
  color: #2f2922;
  background: #fefcf8;
  padding: 1rem;
  border-radius: 1rem;
  margin: 1rem 0;
  white-space: pre-wrap;
  font-style: italic;
  border-left: 3px solid #5a8fb0;
}

.bottle-stats {
  font-size: 0.7rem;
  color: #b5a088;
  margin-bottom: 1rem;
}

.bottle-reply-section {
  margin-top: 1rem;
  border-top: 1px solid #e0d5c5;
  padding-top: 1rem;
}

.bottle-reply-input {
  width: 100%;
  border: 1.5px solid #e9dfd3;
  border-radius: 1rem;
  padding: 0.8rem;
  font-size: 0.9rem;
  font-family: inherit;
  resize: vertical;
  background: #fefcf8;
}

.bottle-reply-input:focus {
  outline: none;
  border-color: #5a8fb0;
}

.bottle-reply-actions {
  display: flex;
  gap: 1rem;
  margin-top: 0.8rem;
}

.bottle-hug-btn, .bottle-send-btn {
  flex: 1;
  padding: 0.6rem;
  border: none;
  border-radius: 2rem;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
}

.bottle-hug-btn {
  background: #f0e8df;
  color: #8b6b4a;
}

.bottle-hug-btn:hover {
  background: #e5d5c2;
}

.bottle-send-btn {
  background: #5a8fb0;
  color: white;
}

.bottle-send-btn:hover {
  background: #2c5f8a;
}

.bottle-loading {
  text-align: center;
  padding: 2rem;
}

.loading-wave {
  font-size: 3rem;
  animation: wave 1s ease-in-out infinite;
}

@keyframes wave {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(10deg); }
}
</style>