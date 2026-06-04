<template>
  <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h3>👤 个人资料</h3>
        <button @click="$emit('close')" class="close-btn">×</button>
      </div>
      <div class="modal-body">
        <!-- 用户信息 -->
        <div class="info-section">
          <div class="info-item">
            <span class="info-label">用户名：</span>
            <span class="info-value">{{ user?.username }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">ID：</span>
            <span class="info-value">{{ user?.id }}</span>
          </div>
        </div>

        <!-- 修改密码 -->
        <div class="password-section">
          <h4>修改密码</h4>
          <input 
            type="password" 
            v-model="passwordForm.oldPassword" 
            placeholder="请输入原密码"
            class="modal-input"
          />
          <input 
            type="password" 
            v-model="passwordForm.newPassword" 
            placeholder="请输入新密码（至少6位）"
            class="modal-input"
          />
          <input 
            type="password" 
            v-model="passwordForm.confirmPassword" 
            placeholder="请确认新密码"
            class="modal-input"
            @keyup.enter="changePassword"
          />
          <div v-if="passwordError" class="error-message">{{ passwordError }}</div>
          <button @click="changePassword" class="save-btn">保存修改</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { request } from '@/utils/request';

export default {
  name: 'ProfileModal',
  props: {
    visible: Boolean,
    user: Object,
    token: String
  },
  emits: ['close', 'password-changed'],
  data() {
    return {
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      passwordError: ''
    };
  },
  watch: {
    visible(val) {
      if (!val) {
        this.resetForm();
      }
    }
  },
  methods: {
    resetForm() {
      this.passwordForm = {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      };
      this.passwordError = '';
    },
    
    async changePassword() {
      // 验证
      if (!this.passwordForm.oldPassword) {
        this.passwordError = '请输入原密码';
        return;
      }
      if (!this.passwordForm.newPassword) {
        this.passwordError = '请输入新密码';
        return;
      }
      if (this.passwordForm.newPassword.length < 6) {
        this.passwordError = '新密码至少需要6个字符';
        return;
      }
      if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
        this.passwordError = '两次输入的新密码不一致';
        return;
      }
      
      try {
        const data = await request('/api/user/password', {
          method: 'PUT',
          body: JSON.stringify({
            oldPassword: this.passwordForm.oldPassword,
            newPassword: this.passwordForm.newPassword
          })
        });

        if (data.success) {
          alert(data.message);
          this.$emit('password-changed');
          this.$emit('close');
        } else {
          this.passwordError = data.message;
        }
      } catch (error) {
        this.passwordError = '网络错误，请重试';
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

.info-section {
  background: #fefaf5;
  border-radius: 1rem;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.info-item {
  margin-bottom: 0.5rem;
}

.info-label {
  font-weight: 600;
  color: #5c4b3a;
  width: 70px;
  display: inline-block;
}

.info-value {
  color: #2f2922;
}

.password-section h4 {
  margin-bottom: 1rem;
  color: #2e241f;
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

.save-btn {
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

.save-btn:hover {
  background: #3f3225;
}

.error-message {
  color: #c47a6e;
  font-size: 0.75rem;
  margin-bottom: 0.8rem;
  text-align: center;
}
</style>