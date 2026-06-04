<template>
  <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h3>登录心之树洞</h3>
        <button @click="$emit('close')" class="close-btn">×</button>
      </div>
      <div class="modal-body">
        <input 
          type="text" 
          v-model="form.username" 
          placeholder="用户名"
          class="modal-input"
          @keyup.enter="submit"
        >
        <input 
          type="password" 
          v-model="form.password" 
          placeholder="密码"
          class="modal-input"
          @keyup.enter="submit"
        >
        <div v-if="error" class="error-message">{{ error }}</div>
        <button @click="submit" class="modal-submit" :disabled="loading">{{ loading ? '登录中...' : '登录' }}</button>
        <p class="modal-tip">还没有账号？<a @click="$emit('switch-to-register')">去注册</a></p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'LoginModal',
  props: {
    visible: Boolean,
    loading: {
      type: Boolean,
      default: false
    }
  },
  emits: ['close', 'submit', 'switch-to-register'],
  data() {
    return {
      form: { username: '', password: '' },
      error: ''
    };
  },
  watch: {
    visible(val) {
      if (!val) {
        this.form = { username: '', password: '' };
        this.error = '';
      }
    }
  },
  methods: {
    async submit() {
      if (!this.form.username || !this.form.password) {
        this.error = '请填写用户名和密码';
        return;
      }
      this.$emit('submit', this.form);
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

.modal-input {
  width: 100%;
  padding: 0.8rem 1rem;
  margin-bottom: 1rem;
  border: 1.5px solid #e9dfd3;
  border-radius: 1rem;
  font-size: 0.9rem;
  background: #fefcf8;
}

.modal-input:focus {
  outline: none;
  border-color: #c6a87b;
}

.modal-submit {
  width: 100%;
  padding: 0.8rem;
  background: #5c4b3a;
  color: white;
  border: none;
  border-radius: 2rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 0.5rem;
}

.modal-submit:hover {
  background: #3f3225;
}

.error-message {
  color: #c47a6e;
  font-size: 0.75rem;
  margin-bottom: 0.8rem;
  text-align: center;
}

.modal-tip {
  text-align: center;
  font-size: 0.75rem;
  color: #8b7558;
  margin-top: 1rem;
}

.modal-tip a {
  color: #5c4b3a;
  cursor: pointer;
  text-decoration: underline;
}
</style>