<template>
  <div class="user-bar">
    <div v-if="isLoggedIn" class="user-info">
      <img :src="avatarUrl" alt="头像" class="user-avatar-img" @click="goToUserCenter"/>
      <span class="user-name">{{ currentUser?.username }}</span>
      <button @click="goToUserCenter" class="nav-btn">个人中心</button>
      <button @click="$emit('show-bottle-replies')" class="nav-btn bottle-btn">
        📬 漂流瓶对话
        <span v-if="unreadCount > 0" class="unread-badge">{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
      </button>
      <button @click="$emit('logout')" class="logout-btn">退出</button>
    </div>
    <div v-else class="auth-buttons">
      <button @click="$emit('show-login')" class="auth-btn">登录</button>
      <button @click="$emit('show-register')" class="auth-btn">注册</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'UserBar',
  props: {
    isLoggedIn: Boolean,
    currentUser: Object,
    unreadCount: {
      type: Number,
      default: 0
    }
  },
  emits: ['show-login', 'show-register', 'show-my-stories', 'show-bottle-replies', 'logout'],
  data() {
    return {
      avatarUrl: ''
    }
  },
  watch: {
    currentUser: {
      handler() {
        this.loadAvatar()
      },
      immediate: true
    }
  },
  methods: {
    goToUserCenter() {
      window.location.href = '/user-center'
    },
    loadAvatar() {
      if (this.currentUser && this.currentUser.id) {
        this.avatarUrl = `http://localhost:3000/api/user/avatar/${this.currentUser.id}?t=${Date.now()}`
      }
    }
  }
}
</script>

<style scoped>
.user-bar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 0.6rem 2rem;
  background: #2e241f;
  border-radius: 2rem 2rem 0 0;
  min-height: 48px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.user-avatar-img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  cursor: pointer;
  border: 2px solid rgba(255, 255, 255, 0.3);
  transition: transform 0.2s;
}

.user-avatar-img:hover {
  transform: scale(1.05);
  border-color: #dbbf94;
}

.user-name {
  font-size: 0.85rem;
  font-weight: 500;
  color: #fdf8ed;
}

.nav-btn {
  background: transparent;
  border: none;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.75rem;
  cursor: pointer;
  color: #fdf8ed;
  transition: all 0.2s;
}

.nav-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.logout-btn {
  background: rgba(255, 255, 255, 0.15);
  border: none;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.75rem;
  cursor: pointer;
  color: #fdf8ed;
  transition: all 0.2s;
  margin-left: 0.5rem;
}

.logout-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.auth-buttons {
  display: flex;
  gap: 0.5rem;
}

.auth-btn {
  background: rgba(255, 255, 255, 0.15);
  border: none;
  padding: 0.3rem 1rem;
  border-radius: 20px;
  font-size: 0.75rem;
  cursor: pointer;
  color: #fdf8ed;
  transition: all 0.2s;
}

.auth-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.bottle-btn {
  position: relative;
}

.unread-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #e53935;
  color: white;
  font-size: 0.6rem;
  font-weight: 700;
  min-width: 16px;
  height: 16px;
  line-height: 16px;
  text-align: center;
  border-radius: 8px;
  padding: 0 4px;
}
</style>