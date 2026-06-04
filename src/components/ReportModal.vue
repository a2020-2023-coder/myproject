<template>
  <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h3>⚠️ 举报内容</h3>
        <button @click="$emit('close')" class="close-btn">×</button>
      </div>
      <div class="modal-body">
        <p class="report-hint">请选择举报原因：</p>
        <div class="reason-options">
          <button
            v-for="r in reasons"
            :key="r.value"
            :class="['reason-btn', { active: selectedReason === r.value }]"
            @click="selectedReason = r.value"
          >{{ r.icon }} {{ r.label }}</button>
        </div>
        <div class="report-actions">
          <button
            class="submit-btn"
            :disabled="!selectedReason || submitting"
            @click="submitReport"
          >{{ submitting ? '提交中...' : '提交举报' }}</button>
          <button class="cancel-btn" @click="$emit('close')">取消</button>
        </div>
        <p v-if="message" class="report-message" :class="messageType">{{ message }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import { request } from '@/utils/request';

export default {
  name: 'ReportModal',
  props: {
    visible: Boolean,
    targetType: String,
    targetId: Number,
    token: String
  },
  emits: ['close'],
  data() {
    return {
      selectedReason: '',
      submitting: false,
      message: '',
      messageType: '',
      reasons: [
        { value: '违规内容', icon: '🚫', label: '违规内容' },
        { value: '广告垃圾', icon: '📢', label: '广告垃圾' },
        { value: '恶意辱骂', icon: '😡', label: '恶意辱骂' },
        { value: '其他', icon: '📝', label: '其他' }
      ]
    };
  },
  methods: {
    async submitReport() {
      if (!this.selectedReason) return;
      this.submitting = true;
      this.message = '';

      try {
        const data = await request('/api/reports', {
          method: 'POST',
          body: JSON.stringify({
            targetType: this.targetType,
            targetId: this.targetId,
            reason: this.selectedReason
          })
        });

        if (data.success) {
          this.message = '✅ ' + data.message;
          this.messageType = 'success';
          setTimeout(() => this.$emit('close'), 1500);
        } else {
          this.message = '❌ ' + data.message;
          this.messageType = 'error';
        }
      } catch (error) {
        this.message = '❌ 举报失败，请重试';
        this.messageType = 'error';
      } finally {
        this.submitting = false;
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
  max-width: 360px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: #2e241f;
  color: #fdf8ed;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.1rem;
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

.report-hint {
  font-size: 0.85rem;
  color: #5a4a3a;
  margin-bottom: 0.8rem;
}

.reason-options {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.reason-btn {
  padding: 0.6rem 1rem;
  border-radius: 1rem;
  border: 1px solid #e9dfd3;
  background: #fefcf8;
  font-size: 0.85rem;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s;
}

.reason-btn.active {
  background: #fde8e4;
  border-color: #c47a6e;
  color: #c47a6e;
}

.report-actions {
  display: flex;
  gap: 0.8rem;
}

.submit-btn, .cancel-btn {
  flex: 1;
  padding: 0.6rem;
  border-radius: 2rem;
  font-size: 0.85rem;
  cursor: pointer;
  border: none;
}

.submit-btn {
  background: #c47a6e;
  color: white;
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.submit-btn:hover:not(:disabled) {
  background: #b06a5e;
}

.cancel-btn {
  background: #f0e8df;
  color: #8b6b4a;
}

.cancel-btn:hover {
  background: #e5d5c2;
}

.report-message {
  margin-top: 0.8rem;
  font-size: 0.8rem;
  text-align: center;
}

.report-message.success {
  color: #2e7d32;
}

.report-message.error {
  color: #c47a6e;
}
</style>
