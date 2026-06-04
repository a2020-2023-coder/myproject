<template>
  <div class="user-center-page">
    <!-- 头部导航 -->
    <div class="page-header">
      <button @click="goBack" class="back-btn">← 返回首页</button>
      <h2>个人中心</h2>
      <button @click="handleLogout" class="logout-btn">退出登录</button>
    </div>

    <!-- 主要内容 -->
    <div class="page-content">
      <!-- 左侧信息 -->
      <div class="left-sidebar">
        <!-- 头像区域 -->
        <div class="avatar-section">
          <img 
            :src="avatarUrl" 
            alt="头像" 
            class="user-avatar-img" 
            @click="triggerFileInput"
          />
          <div class="avatar-tip">点击更换头像</div>
          <input 
            type="file" 
            ref="fileInput" 
            @change="uploadAvatar" 
            accept="image/jpeg,image/png,image/gif" 
            style="display:none"
          />
        </div>
        <div class="user-name">{{ user?.username }}</div>
        <div class="user-stats">
          <div class="stat-item">
            <span class="stat-value">{{ myStories.length }}</span>
            <span class="stat-label">树洞</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ myComments.length }}</span>
            <span class="stat-label">评论</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ totalReceivedHugs }}</span>
            <span class="stat-label">收到拥抱</span>
          </div>
        </div>
        <button @click="exportStories('json')" class="sidebar-export-btn">📥 导出我的数据</button>
        <div class="menu-tabs">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            :class="['menu-btn', { active: currentTab === tab.key }]"
            @click="currentTab = tab.key"
          >
            {{ tab.icon }} {{ tab.label }}
            <span v-if="tab.key === 'notifications' && unreadCount > 0" class="tab-badge">{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
          </button>
        </div>
      </div>

      <!-- 右侧内容 -->
      <div class="right-content">
        <!-- 个人资料 -->
        <div v-if="currentTab === 'profile'" class="tab-panel">
          <h3>个人资料</h3>
          <div class="section">
            <div class="form-group">
              <label>用户名</label>
              <input type="text" :value="user?.username" disabled class="disabled-input">
            </div>
            <div class="form-group">
              <label>注册时间</label>
              <input type="text" :value="formatDate(user?.createdAt)" disabled class="disabled-input">
            </div>
          </div>
        </div>

        <!-- 安全设置 -->
        <div v-if="currentTab === 'security'" class="tab-panel">
          <h3>安全设置</h3>

          <!-- 修改密码 -->
          <div class="security-card">
            <div class="security-card-header">
              <span class="security-icon">🔑</span>
              <div>
                <h4>修改密码</h4>
                <p class="security-desc">定期更换密码可以保护账号安全</p>
              </div>
            </div>
            <div class="security-card-body">
              <div class="form-row">
                <div class="form-group">
                  <label>原密码</label>
                  <input type="password" v-model="passwordForm.oldPassword" placeholder="请输入原密码">
                </div>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label>新密码</label>
                  <input type="password" v-model="passwordForm.newPassword" placeholder="至少6位">
                </div>
                <div class="form-group">
                  <label>确认密码</label>
                  <input type="password" v-model="passwordForm.confirmPassword" placeholder="再次输入新密码">
                </div>
              </div>
              <button @click="updatePassword" class="save-btn">保存修改</button>
              <p v-if="passwordMessage" :class="['message', passwordSuccess ? 'success' : 'error']">{{ passwordMessage }}</p>
            </div>
          </div>

          <!-- 注销账号 -->
          <div class="security-card danger-card">
            <div class="security-card-header">
              <span class="security-icon">⚠️</span>
              <div>
                <h4>注销账号</h4>
                <p class="security-desc">此操作不可恢复，请谨慎操作</p>
              </div>
            </div>
            <div class="security-card-body">
              <div class="warning-list">
                <p>注销后将发生：</p>
                <ul>
                  <li>🗑️ 所有树洞将被永久删除</li>
                  <li>🗑️ 所有评论将被永久删除</li>
                  <li>🗑️ 个人信息将被清除</li>
                </ul>
              </div>
              <div class="form-group">
                <label>请输入密码确认</label>
                <input type="password" v-model="deletePassword" placeholder="输入密码以确认注销">
              </div>
              <button @click="deleteAccount" class="delete-account-btn" :disabled="deleting">
                {{ deleting ? '注销中...' : '确认注销账号' }}
              </button>
              <p v-if="deleteMessage" :class="['message', deleteSuccess ? 'success' : 'error']">{{ deleteMessage }}</p>
            </div>
          </div>
        </div>

        <!-- 我的树洞 -->
        <div v-if="currentTab === 'mystories'" class="tab-panel">
          <div class="panel-header">
            <h3>我的树洞</h3>
            <div class="export-btns" v-if="myStories.length > 0">
              <button @click="exportStories('json')" class="export-btn">📥 导出 JSON</button>
              <button @click="exportStories('txt')" class="export-btn">📥 导出 TXT</button>
            </div>
          </div>
          <EmptyState
            v-if="myStories.length === 0"
            icon="📝"
            title="还没有发布过树洞"
            description="写下第一个秘密吧"
          />
          <div v-else class="story-list">
            <div v-for="story in myStories" :key="story.id" class="story-card">
              <div class="story-header">
                <span class="story-date">{{ formatDate(story.created_at || story.date) }}</span>
                <div class="story-actions">
                  <button @click="startEdit(story)" class="edit-btn">✏️</button>
                  <button @click="confirmDelete(story.id)" class="delete-btn">🗑️</button>
                </div>
              </div>
              <p class="story-content">{{ story.content }}</p>
              <div class="story-footer">
                <span>🤗 {{ story.hugs }}</span>
                <span>💬 {{ story.comments?.length || 0 }}</span>
                <span v-if="story.isBottle" class="bottle-tag">🍾 漂流瓶</span>
              </div>
              <!-- 编辑框 -->
              <div v-if="editingId === story.id" class="edit-box">
                <textarea v-model="editContent" rows="3"></textarea>
                <div class="edit-mood-selector">
                  <span class="edit-label">💭 心情</span>
                  <div class="edit-options">
                    <button
                      v-for="mood in [{ value: 'calm', icon: '😌', label: '平静' }, { value: 'happy', icon: '😊', label: '快乐' }, { value: 'sad', icon: '😢', label: '难过' }]"
                      :key="mood.value"
                      :class="['mood-btn', { active: editMood === mood.value }]"
                      @click="editMood = mood.value"
                    >{{ mood.icon }} {{ mood.label }}</button>
                  </div>
                </div>
                <div class="edit-tag-selector">
                  <span class="edit-label">🏷️ 标签</span>
                  <div class="edit-options">
                    <button
                      v-for="tag in [{ value: 'study', icon: '📚', label: '学业' }, { value: 'work', icon: '💼', label: '工作' }, { value: 'love', icon: '💕', label: '情感' }, { value: 'family', icon: '🏠', label: '家庭' }, { value: 'self', icon: '🌱', label: '成长' }]"
                      :key="tag.value"
                      :class="['tag-btn', { active: editTag === tag.value }]"
                      @click="editTag = editTag === tag.value ? '' : tag.value"
                    >{{ tag.icon }} {{ tag.label }}</button>
                  </div>
                </div>
                <label class="checkbox-label">
                  <input type="checkbox" v-model="editIsBottle">
                  <span>🍾 投入漂流瓶</span>
                </label>
                <div class="edit-actions">
                  <button @click="saveEdit(story.id)" class="save-btn">保存</button>
                  <button @click="cancelEdit" class="cancel-btn">取消</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 我的收藏 -->
        <div v-if="currentTab === 'favorites'" class="tab-panel">
          <h3>我的收藏</h3>
          <EmptyState
            v-if="myFavorites.length === 0"
            icon="⭐"
            title="还没有收藏过树洞"
            description="看到喜欢的树洞，点击收藏吧"
          />
          <div v-else class="story-list">
            <div v-for="fav in myFavorites" :key="fav.id" class="story-card">
              <div class="story-header">
                <span class="story-date">{{ formatDate(fav.favoritedAt) }}</span>
                <button @click="removeFavorite(fav.id)" class="delete-btn">取消收藏</button>
              </div>
              <p class="story-content">{{ fav.content }}</p>
              <div class="story-footer">
                <span>{{ fav.moodIcon }} {{ fav.moodLabel }}</span>
                <span>🤗 {{ fav.hugs }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 我的评论 -->
        <div v-if="currentTab === 'mycomments'" class="tab-panel">
          <h3>我的评论</h3>
          <EmptyState
            v-if="myComments.length === 0"
            icon="💬"
            title="还没有发表过评论"
            description="去树洞里留下你的回应吧"
          />
          <div v-else class="comment-list">
            <div v-for="comment in myComments" :key="comment.id" class="comment-card">
              <div class="comment-header">
                <span class="comment-time">{{ formatDate(comment.created_at) }}</span>
                <button @click="deleteComment(comment.id)" class="delete-btn">删除</button>
              </div>
              <p class="comment-content">{{ comment.content }}</p>
              <div class="comment-story">
                <span v-if="comment.storyDeleted" class="deleted-tag">⚠️ 原树洞已删除</span>
                <span v-else>回复于：{{ comment.story_content?.substring(0, 80) }}...</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 消息通知 -->
        <div v-if="currentTab === 'notifications'" class="tab-panel">
          <h3>消息通知</h3>
          <div class="notification-actions">
            <button @click="markAllRead" class="mark-btn">全部标为已读</button>
          </div>
          <EmptyState
            v-if="notifications.length === 0"
            icon="🔔"
            title="暂无新消息"
            description="有人拥抱或评论你的树洞时会通知你"
          />
          <div v-else class="notification-list">
            <div 
              v-for="notif in notifications" 
              :key="notif.id" 
              :class="['notification-card', { unread: !notif.isRead }]"
              @click="markAsRead(notif.id)"
            >
              <div class="notif-icon">{{ getNotifIcon(notif.type) }}</div>
              <div class="notif-content">
                <p>{{ notif.message }}</p>
                <span class="notif-time">{{ formatDate(notif.createdAt) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { moodMap, formatDate } from '@/utils/helpers'
import { request, upload } from '@/utils/request'
import EmptyState from './EmptyState.vue'

export default {
  name: 'UserCenter',
  components: { EmptyState },
  data() {
    return {
      user: null,
      token: null,
      currentTab: 'mystories',
      tabs: [
        { key: 'mystories', label: '我的树洞', icon: '📝' },
        { key: 'favorites', label: '我的收藏', icon: '⭐' },
        { key: 'mycomments', label: '我的评论', icon: '💬' },
        { key: 'notifications', label: '消息通知', icon: '🔔' },
        { key: 'profile', label: '个人资料', icon: '👤' },
        { key: 'security', label: '安全设置', icon: '🔒' }
      ],
      myStories: [],
      myFavorites: [],
      myComments: [],
      notifications: [],
      totalReceivedHugs: 0,
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      passwordMessage: '',
      passwordSuccess: false,
      editingId: null,
      saving: false,
      editContent: '',
      editMood: 'calm',
      editTag: '',
      editIsBottle: false,
      avatarUrl: '',
      uploading: false,
      deletePassword: '',
      deleteMessage: '',
      deleteSuccess: false,
      deleting: false
    }
  },
  mounted() {
    this.checkLogin()
    this.loadData()
  },
  computed: {
    unreadCount() {
      return this.notifications.filter(n => !n.isRead).length;
    }
  },
  methods: {
    formatDate,
    
    checkLogin() {
      const token = localStorage.getItem('token')
      const user = localStorage.getItem('user')
      if (token && user) {
        this.token = token
        this.user = JSON.parse(user)
        this.loadAvatar()
      } else {
        window.location.href = '/'
      }
    },
    
    // 加载头像
    loadAvatar() {
      if (this.user && this.user.id) {
        this.avatarUrl = `http://localhost:3000/api/user/avatar/${this.user.id}?t=${Date.now()}`
      }
    },
    
    // 触发文件选择
    triggerFileInput() {
      this.$refs.fileInput.click()
    },
    
    // 上传头像
    async uploadAvatar(event) {
      const file = event.target.files[0]
      if (!file) return
      
      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件')
        return
      }
      
      if (file.size > 2 * 1024 * 1024) {
        alert('图片大小不能超过2MB')
        return
      }
      
      const formData = new FormData()
      formData.append('file', file)
      
      this.uploading = true
      
      try {
        const data = await upload('/api/user/avatar', formData)

        if (data.success) {
          this.avatarUrl = `http://localhost:3000/api/user/avatar/${this.user.id}?t=${Date.now()}`
          alert('头像上传成功')
        } else {
          alert(data.message)
        }
      } catch (error) {
        console.error('上传失败', error)
        alert('上传失败，请重试')
      } finally {
        this.uploading = false
        event.target.value = ''
      }
    },
    
    async loadData() {
      await this.loadMyStories()
      await this.loadFavorites()
      await this.loadMyComments()
      await this.loadNotifications()
      await this.loadReceivedHugs()
    },
    
    async loadMyStories() {
      try {
        const data = await request('/api/my-stories')
        this.myStories = data.map(s => ({
          ...s,
          moodIcon: moodMap[s.mood]?.icon || '😌'
        }))
      } catch (error) {
        console.error('加载失败', error)
      }
    },
    
    async loadMyComments() {
      try {
        this.myComments = await request('/api/my-comments')
      } catch (error) {
        console.error('加载失败', error)
      }
    },

    async loadFavorites() {
      try {
        this.myFavorites = await request('/api/favorites')
      } catch (error) {
        console.error('加载失败', error)
      }
    },

    async removeFavorite(storyId) {
      try {
        await request(`/api/favorites/${storyId}`, { method: 'DELETE' })
        this.myFavorites = this.myFavorites.filter(f => f.id !== storyId)
      } catch (error) {
        alert('操作失败')
      }
    },

    async exportStories(format) {
      try {
        const data = await request('/api/my-stories/export')
        let content, filename, mimeType

        if (format === 'json') {
          content = JSON.stringify(data, null, 2)
          filename = '我的树洞.json'
          mimeType = 'application/json'
        } else {
          // TXT 格式
          content = data.map((s, i) => {
            let text = `【第${i + 1}条树洞】\n`
            text += `时间：${s.createdAt}\n`
            text += `心情：${s.mood}\n`
            if (s.tag && s.tag !== '无') text += `标签：${s.tag}\n`
            text += `拥抱：${s.hugs}次\n`
            text += `内容：\n${s.content}\n`
            if (s.comments && s.comments.length > 0) {
              text += `评论（${s.comments.length}条）：\n`
              s.comments.forEach((c, j) => {
                text += `  ${j + 1}. ${c.user}：${c.content}\n`
              })
            }
            text += '\n' + '─'.repeat(40) + '\n'
            return text
          }).join('\n')
          filename = '我的树洞.txt'
          mimeType = 'text/plain'
        }

        // 触发下载
        const blob = new Blob([content], { type: mimeType + ';charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        a.click()
        URL.revokeObjectURL(url)
      } catch (error) {
        alert('导出失败')
      }
    },
    
    async loadNotifications() {
      try {
        this.notifications = await request('/api/notifications')
      } catch (error) {
        console.error('加载失败', error)
      }
    },
    
    async loadReceivedHugs() {
      try {
        const data = await request('/api/my-received-hugs')
        this.totalReceivedHugs = data.total || 0
      } catch (error) {
        console.error('加载失败', error)
      }
    },
    
    async updatePassword() {
      if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
        this.passwordMessage = '两次输入的新密码不一致'
        this.passwordSuccess = false
        return
      }
      
      if (this.passwordForm.newPassword && this.passwordForm.newPassword.length < 6) {
        this.passwordMessage = '新密码至少需要6个字符'
        this.passwordSuccess = false
        return
      }
      
      try {
        const data = await request('/api/user/password', {
          method: 'PUT',
          body: JSON.stringify({
            oldPassword: this.passwordForm.oldPassword,
            newPassword: this.passwordForm.newPassword
          })
        })

        if (data.success) {
          this.passwordMessage = data.message
          this.passwordSuccess = true
          this.passwordForm = { oldPassword: '', newPassword: '', confirmPassword: '' }
          setTimeout(() => {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            window.location.href = '/'
          }, 1500)
        } else {
          this.passwordMessage = data.message
          this.passwordSuccess = false
        }
      } catch (error) {
        this.passwordMessage = '网络错误，请重试'
        this.passwordSuccess = false
      }
    },
    
    // 注销账号
    async deleteAccount() {
      if (!this.deletePassword) {
        this.deleteMessage = '请输入密码'
        this.deleteSuccess = false
        return
      }
      
      if (!confirm('确定要注销账号吗？此操作不可恢复！')) {
        return
      }
      
      this.deleting = true
      
      try {
        const data = await request('/api/user/account', {
          method: 'DELETE',
          body: JSON.stringify({ password: this.deletePassword })
        })

        if (data.success) {
          this.deleteMessage = data.message
          this.deleteSuccess = true
          setTimeout(() => {
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            window.location.href = '/'
          }, 1500)
        } else {
          this.deleteMessage = data.message
          this.deleteSuccess = false
        }
      } catch (error) {
        this.deleteMessage = '网络错误，请重试'
        this.deleteSuccess = false
      } finally {
        this.deleting = false
      }
    },
    
    startEdit(story) {
      this.editingId = story.id
      this.editContent = story.content
      this.editMood = story.mood || 'calm'
      this.editTag = story.tag || ''
      this.editIsBottle = story.isBottle || false
    },
    
    cancelEdit() {
      this.editingId = null
      this.editContent = ''
      this.editMood = 'calm'
      this.editTag = ''
      this.editIsBottle = false
    },
    
    async saveEdit(id) {
      if (this.saving) return;
      this.saving = true;
      try {
        await request(`/api/stories/${id}`, {
          method: 'PUT',
          body: JSON.stringify({
            content: this.editContent,
            mood: this.editMood,
            tag: this.editTag,
            isBottle: this.editIsBottle
          })
        })

        this.editingId = null
        await this.loadMyStories()
        alert('修改成功')
      } catch (error) {
        alert('修改失败')
      } finally {
        this.saving = false;
      }
    },
    
    async confirmDelete(id) {
      if (!confirm('确定删除这条树洞吗？')) return
      try {
        await request(`/api/stories/${id}`, {
          method: 'DELETE'
        })
        await this.loadMyStories()
        alert('删除成功')
      } catch (error) {
        alert('删除失败')
      }
    },
    
    async deleteComment(id) {
      if (!confirm('确定删除这条评论吗？')) return
      try {
        await request(`/api/comments/${id}`, {
          method: 'DELETE'
        })
        await this.loadMyComments()
        alert('删除成功')
      } catch (error) {
        alert('删除失败')
      }
    },
    
    async markAsRead(id) {
      try {
        await request(`/api/notifications/${id}/read`, {
          method: 'PUT'
        })
        await this.loadNotifications()
      } catch (error) {
        console.error('标记失败', error)
      }
    },
    
    async markAllRead() {
      try {
        await request('/api/notifications/read-all', {
          method: 'PUT'
        })
        await this.loadNotifications()
      } catch (error) {
        console.error('操作失败', error)
      }
    },
    
    getNotifIcon(type) {
      const icons = { hug: '🤗', comment: '💬', bottle_reply: '📬', story_deleted: '🗑️' }
      return icons[type] || '🔔'
    },
    
    goBack() {
      window.location.href = '/'
    },
    
    handleLogout() {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/'
    }
  }
}
</script>

<style scoped>
.user-center-page {
  min-height: 100vh;
  background: #f5f0e8;
}

.page-header {
  background: #2e241f;
  padding: 1rem 2rem;
  color: #fdf8ed;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.back-btn, .logout-btn {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  padding: 0.4rem 1rem;
  border-radius: 2rem;
  color: white;
  cursor: pointer;
  font-size: 0.85rem;
}

.back-btn:hover, .logout-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.page-header h2 {
  font-size: 1.3rem;
}

.page-content {
  display: flex;
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  gap: 2rem;
}

.left-sidebar {
  width: 280px;
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  height: fit-content;
}

.avatar-section {
  text-align: center;
  margin-bottom: 0.5rem;
  cursor: pointer;
}

.user-avatar-img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #dbbf94;
  transition: opacity 0.2s;
}

.user-avatar-img:hover {
  opacity: 0.8;
}

.avatar-tip {
  font-size: 0.65rem;
  color: #8b7558;
  margin-top: 0.3rem;
}

.user-name {
  font-size: 1.2rem;
  font-weight: 600;
  color: #2e241f;
  margin: 0.5rem 0;
}

.user-stats {
  display: flex;
  justify-content: space-around;
  padding: 1rem 0;
  border-top: 1px solid #f0e6da;
  border-bottom: 1px solid #f0e6da;
  margin-bottom: 1rem;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #5c4b3a;
  display: block;
}

.stat-label {
  font-size: 0.7rem;
  color: #8b7558;
}

.menu-tabs {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.menu-btn {
  padding: 0.7rem 1rem;
  background: transparent;
  border: none;
  border-radius: 0.8rem;
  text-align: left;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.menu-btn.active {
  background: #f0e8df;
  color: #5c4b3a;
  font-weight: 500;
}

.tab-badge {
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
  margin-left: auto;
}

.sidebar-export-btn {
  width: 100%;
  padding: 0.6rem;
  background: #e8f4f8;
  border: none;
  border-radius: 0.8rem;
  font-size: 0.8rem;
  color: #2c5f8a;
  cursor: pointer;
  margin-bottom: 1rem;
  transition: all 0.2s;
}

.sidebar-export-btn:hover {
  background: #d4eaf5;
}

.right-content {
  flex: 1;
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.tab-panel h3 {
  margin-bottom: 1.5rem;
  color: #2e241f;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.panel-header h3 {
  margin-bottom: 0;
}

.export-btns {
  display: flex;
  gap: 0.5rem;
}

.export-btn {
  background: #e8f4f8;
  border: none;
  padding: 0.4rem 0.8rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  cursor: pointer;
  color: #2c5f8a;
  transition: all 0.2s;
}

.export-btn:hover {
  background: #d4eaf5;
}

.section {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #f0e6da;
}

.section h4 {
  margin-bottom: 1rem;
  color: #2e241f;
  font-size: 1rem;
}

.danger-section {
  border-bottom: none;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  font-size: 0.8rem;
  color: #8b7558;
  margin-bottom: 0.3rem;
}

.form-group input {
  width: 100%;
  max-width: 300px;
  padding: 0.6rem 1rem;
  border: 1px solid #e9dfd3;
  border-radius: 0.8rem;
  font-size: 0.9rem;
}

.disabled-input {
  background: #f5efe7;
}

.save-btn {
  background: #5c4b3a;
  color: white;
  border: none;
  padding: 0.6rem 1.5rem;
  border-radius: 2rem;
  cursor: pointer;
  margin-top: 0.5rem;
}

.save-btn:hover {
  background: #3f3225;
}

.delete-account-btn {
  background: #c47a6e;
  color: white;
  border: none;
  padding: 0.6rem 1.5rem;
  border-radius: 2rem;
  cursor: pointer;
  margin-top: 0.5rem;
}

.delete-account-btn:hover {
  background: #a85a4e;
}

.delete-account-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.warning-box {
  background: #fef8f0;
  border-left: 3px solid #c47a6e;
  padding: 1rem;
  margin-bottom: 1.5rem;
  border-radius: 0.8rem;
}

.warning-box p {
  color: #c47a6e;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.warning-box ul {
  margin-left: 1.5rem;
}

.security-card {
  background: #fefcf8;
  border: 1px solid #e9dfd3;
  border-radius: 1rem;
  margin-bottom: 1.5rem;
  overflow: hidden;
}

.security-card-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.2rem 1.5rem;
  background: #f5efe7;
  border-bottom: 1px solid #e9dfd3;
}

.security-icon {
  font-size: 1.5rem;
}

.security-card-header h4 {
  margin: 0;
  color: #2e241f;
  font-size: 1rem;
}

.security-desc {
  margin: 0.2rem 0 0 0;
  font-size: 0.75rem;
  color: #ab9a86;
}

.security-card-body {
  padding: 1.5rem;
}

.form-row {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.form-row .form-group {
  flex: 1;
  margin-bottom: 0;
}

.danger-card {
  border-color: #f5cdc4;
}

.danger-card .security-card-header {
  background: #fef0ec;
  border-bottom-color: #f5cdc4;
}

.warning-list {
  background: #fef8f0;
  border-radius: 0.8rem;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.warning-list p {
  color: #c47a6e;
  font-weight: 600;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
}

.warning-list ul {
  margin: 0;
  padding-left: 1.2rem;
  list-style: none;
}

.warning-list li {
  color: #8b6b4a;
  font-size: 0.8rem;
  margin-bottom: 0.3rem;
}

.message {
  margin-top: 1rem;
  font-size: 0.8rem;
}

.message.success {
  color: #5a8f6c;
}

.message.error {
  color: #c47a6e;
}

.story-list, .comment-list, .notification-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.story-card, .comment-card, .notification-card {
  background: #fefaf5;
  border-radius: 1rem;
  padding: 1rem;
  border: 1px solid #f2eadf;
}

.story-header, .comment-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.story-date, .comment-time {
  font-size: 0.7rem;
  color: #b5a088;
}

.story-actions {
  display: flex;
  gap: 0.5rem;
}

.edit-btn, .delete-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
}

.edit-btn:hover {
  background: #e8f4f8;
}

.delete-btn:hover {
  background: #fde8e4;
}

.story-content, .comment-content {
  color: #2f2922;
  line-height: 1.5;
  margin-bottom: 0.5rem;
}

.story-footer {
  display: flex;
  gap: 1rem;
  font-size: 0.7rem;
  color: #b5a088;
}

.bottle-tag {
  background: #e8f4f8;
  padding: 0.1rem 0.5rem;
  border-radius: 20px;
}

.edit-box {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #f0e6da;
}

.edit-box textarea {
  width: 100%;
  border: 1px solid #e9dfd3;
  border-radius: 0.8rem;
  padding: 0.6rem;
  font-family: inherit;
}

.edit-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.cancel-btn {
  background: #f0e8df;
  border: none;
  padding: 0.3rem 0.8rem;
  border-radius: 2rem;
  cursor: pointer;
}

.edit-mood-selector, .edit-tag-selector {
  margin-bottom: 0.6rem;
}

.edit-label {
  font-size: 0.75rem;
  color: #8b6b4a;
  font-weight: 600;
  margin-bottom: 0.3rem;
  display: block;
}

.edit-options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.2rem;
}

.mood-btn, .tag-btn {
  padding: 0.25rem 0.6rem;
  border-radius: 1.5rem;
  border: 1px solid #e9dfd3;
  background: #fefcf8;
  font-size: 0.7rem;
  cursor: pointer;
  transition: all 0.2s;
}

.mood-btn.active {
  background: #e8f4f8;
  border-color: #2c5f8a;
  color: #2c5f8a;
}

.tag-btn.active {
  background: #fde8e4;
  border-color: #c47a6e;
  color: #c47a6e;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: #5a4a3a;
  margin-bottom: 0.6rem;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  accent-color: #8b6b4a;
}

.comment-story {
  font-size: 0.7rem;
  color: #b5a088;
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px dashed #f0e6da;
}

.deleted-tag {
  color: #b8860b;
  font-weight: 600;
}

.notification-card {
  cursor: pointer;
}

.notification-card.unread {
  background: #fef8f0;
  border-left: 3px solid #c47a6e;
}

.notification-actions {
  margin-bottom: 1rem;
}

.mark-btn {
  background: #f0e8df;
  border: none;
  padding: 0.3rem 1rem;
  border-radius: 2rem;
  font-size: 0.7rem;
  cursor: pointer;
}

.notification-card {
  display: flex;
  gap: 0.8rem;
  align-items: flex-start;
}

.notif-icon {
  font-size: 1.5rem;
}

.notif-content {
  flex: 1;
}

.notif-content p {
  margin: 0 0 0.3rem;
}

.notif-time {
  font-size: 0.65rem;
  color: #b5a088;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: #ab9a86;
}
</style>