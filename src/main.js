import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
// 引入axios与vue-axios
import axios from 'axios'
import VueAxios from 'vue-axios'
// 引入路由
import router from './router'

// 只创建一次应用实例
const app = createApp(App)

// 注册所有插件
app.use(ElementPlus)
app.use(VueAxios, axios)
app.use(router)  // 添加路由

// 挂载应用
app.mount('#app')