# Nigerian VTU & Bills Payment SaaS 需求文档\n
## 1. 应用概述

### 1.1 应用名称
Nigerian VTU & Bills Payment Platform (ZapNG)

### 1.2 应用描述
面向尼日利亚市场的VTU（Virtual Top-Up）和账单支付SaaS平台，专注于转售商业务模式，提供话费充值、数据套餐、电费、有线电视和博彩钱包充值等服务。现新增完全免费的公共API服务，面向Tier-3转售商和开发者。

### 1.3 目标用户
- 尼日利亚地区的服务转售商
- Tier-3转售商和开发者（通过API接入）
\n## 2. 核心服务

### 2.1 话费充值服务
- 支持运营商：MTN、Airtel、Glo、9mobile\n- 功能：为尼日利亚手机号码充值话费
- 品牌展示：使用官方运营商配色和Logo
  - MTN：黄色背景 + 官方MTN Logo
  - Airtel：红色背景 + 官方Airtel Logo
  - Glo：绿色背景 + 官方Glo Logo
  - 9mobile：绿色背景 + 官方9mobile Logo
\n### 2.2 数据套餐服务
- MTN SME数据套餐\n- Airtel CG数据套餐
- Glo全系列套餐
- 9mobile全系列套餐
\n### 2.3 电费支付服务
- 支持电力公司：IKEJA Electric、EEDC、PHCN、ABUJA、KADUNA等
- 功能：电表号码缴费\n\n### 2.4 有线电视订阅\n- 支持平台：DSTV、GOTV、Startimes
- 功能：订阅号充值续费
- 品牌展示：使用官方DSTV、GOtv、Startimes Logo

### 2.5 博彩钱包充值
- 支持平台：Bet9ja、Sportybet等
- 功能：博彩账户余额充值
\n## 3. 核心功能

### 3.1 用户认证系统
- 转售商注册和登录功能
- 使用NextAuth v5实现邮箱密码认证
- 禁止使用Google OAuth方式
-顶部右侧显示用户名和退出按钮（红色）

### 3.2 钱包系统
- 奈拉（₦）余额显示（顶部右侧实时显示）
- 充值历史记录
- 余额变动追踪
- 低余额警告：当余额低于₦5,000时，显示红色横幅提醒

### 3.3 钱包充值功能
- 支持支付网关：Monnify、Paystack、Flutterwave、Squad
- 完整的webhook接收和验证机制
- 充值状态实时更新
\n### 3.4 转售商仪表板
- 采用PiggyVest/Risevest配色方案（深蓝色#0F172A + 橙色强调色#FB923C）
- 发光卡片效果和细微动画
- 余额概览（顶部右侧持续显示）
- 快速服务入口\n- 交易统计数据
- 实时交易动态（显示最近5笔交易）

### 3.5 交易管理
- 完整的交易历史记录
- CSV格式导出功能
- 交易状态追踪
- 交易成功页面包含'分享到WhatsApp'按钮\n
### 3.6 交易PIN系统（新增）
- 4位数字交易PIN
- 所有购买操作必须输入交易PIN验证
- 在设置菜单中提供修改交易PIN功能

### 3.7 利润率设置
- 管理员可为每项服务设置5-30%的利润率
- Tier-3转售商可在平台定价基础上添加自己的小额加价
- 在设置菜单中提供'Pricing / My Margins'页面

### 3.8 PWA功能
- 可安装到设备\n- 离线访问历史记录
- 原生应用体验
- 移动端底部导航栏（Dashboard、Services、History、Wallet、Settings）

### 3.9 SIM网关集成
- 预留SIM网关接口
- 包含占位函数供后续集成
\n### 3.10 API访问功能
- 仪表板新增'API Access'菜单（仅登录后可见）
- 一键生成API Key和Secret功能
  - 点击'Generate API Key'按钮后自动生成
  - api_key：使用UUID格式\n  - api_secret：64位随机字符串
  - 自动保存到users表
  - 仅显示一次，提供复制按钮
- 100%免费的Tier-3定价模式

### 3.11 API定价策略
- 话费充值：成本价+₦2-₦5利润
- 数据套餐：成本价 + ₦10-₦30利润
- 电费/有线电视：成本价 + ₦20-₦50利润
- 平台保留70-90%利润，API用户获得小额利润

### 3.12 API文档页面
- 公共访问URL：zap.ng/api/docs 或 app.zap.ng/api/docs
- 采用Swagger UI或类似Paystack文档的精美页面设计
- 提供完整的API端点说明和代码示例

### 3.13 API端点
- POST /api/v1/airtime - 话费充值
- POST /api/v1/data - 数据套餐购买
- POST /api/v1/electricity - 电费支付
- POST /api/v1/cable - 有线电视订阅
- GET /api/v1/balance - 查询余额
- GET /api/v1/transactions - 查询交易记录
\n### 3.14 Webhook支持
- 支持用户配置webhook URL
- 实时推送交易状态更新
- 安全的webhook签名验证机制

### 3.15 速率限制
- 免费层级：500次请求/小时
- 足够支持小型网站运营需求

### 3.16 自动升级路径
- 监控API用户月交易额
- 当月交易额超过₦5,000,000时自动发送升级邮件
- 引导升级至Tier-2以获得2倍利润

### 3.17 用户设置功能（新增）
设置菜单包含以下子页面：
- Change PIN / Transaction PIN：修改4位数字交易PIN
- Change Password：修改登录密码
- Update Profile：更新个人信息（姓名、手机号、银行账户信息用于提现）
- Pricing / My Margins：Tier-3转售商设置自己的加价幅度
- Logout：退出登录（顶部右侧，红色按钮）

### 3.18 用户体验优化（新增）
- 顶部右侧持续显示用户余额和用户名
- 所有操作添加加载动画（Loading spinners）
- 每次操作后自动滚动到页面顶部
- 移动端底部导航栏：Dashboard、Services、History、Wallet、Settings

### 3.19 侧边栏菜单结构（更新）
- Dashboard\n- Services
- Fund Wallet
- Transaction History\n- API Access
- Settings
- Logout
\n## 4. 技术栈要求

### 4.1 前端框架
- Next.js 15App Router
- TypeScript
- Tailwind CSS
- Shadcn/ui组件库
\n### 4.2 后端与数据库
- Drizzle ORM
- Supabase PostgreSQL
\n### 4.3 认证系统
- NextAuth v5\n\n### 4.4 禁用技术
- 禁止使用：Stripe、Clerk、Prisma、Firebase\n\n## 5. 数据库架构更新

### 5.1 users表新增字段
- api_key (unique) - API密钥（UUID格式）
- api_secret - API密钥对应的Secret（64位随机字符串）
- webhook_url - 用户配置的webhook地址
- is_api_user - 标识是否为API用户\n- transaction_pin - 4位数字交易PIN（加密存储）
- bank_name - 银行名称
- account_number - 银行账号
- account_name - 账户名称
\n### 5.2 新增api_requests表
- 用于API速率限制追踪
- 记录请求时间、用户ID、端点等信息
\n## 6. 交付文件清单

### 6.1 数据库架构文件
- Drizzle schema定义
- 包含表：users、wallets、transactions、services、gateways、api_requests
- Drizzle migration文件（包含users表字段更新和api_requests表创建）

### 6.2 钱包充值页面
- 包含4个支付网关按钮（Monnify、Paystack、Flutterwave、Squad）
\n### 6.3 服务页面
- 话费充值页面（包含运营商官方Logo和配色）
- 数据套餐购买页面（包含运营商官方Logo和配色）
- 电费支付页面\n- 有线电视订阅页面（包含DSTV、GOtv、Startimes官方Logo）
- 博彩钱包充值页面
- 所有页面需要交易PIN验证

### 6.4 API访问页面
- API Access菜单页面\n- 一键生成API Key功能（100%可用）
- API密钥展示和管理界面（仅显示一次，提供复制按钮）
- Webhook URL配置界面

### 6.5 API文档页面
- 公共API文档页面（zap.ng/api/docs）
- 包含所有API端点的详细说明
- 提供PHP、Node.js、Python、Laravel代码示例
- 采用精美的文档设计风格

### 6.6 API路由文件
- POST /api/v1/airtime路由
- POST /api/v1/data 路由
- POST /api/v1/electricity 路由
- POST /api/v1/cable 路由
- GET /api/v1/balance 路由
- GET /api/v1/transactions 路由

### 6.7 Webhook路由
- Monnify webhook处理路由
- Paystack webhook处理路由
- Flutterwave webhook处理路由
- Squad webhook处理路由
- API用户webhook推送路由

### 6.8 设置页面（新增）
- Change PIN / Transaction PIN页面
- Change Password页面
- Update Profile页面（包含银行账户信息表单）
- Pricing / My Margins页面
- Logout功能\n
### 6.9 交易成功页面（新增）
- 交易成功提示\n- '分享到WhatsApp'按钮
\n### 6.10 SIM网关占位文件
- 文件路径：lib/gateway.ts
- 包含函数：\n  - sendAirtime(network, phone, amount, port)\n  - sendData(network, phone, planCode, port)
  - payElectricity(meterNumber, amount, disco, port)
  - payCable(subscriptionId, amount, provider, port)
\n### 6.11 API速率限制中间件
- 速率限制检查逻辑
- 基于api_requests表的请求追踪
\n### 6.12 自动升级邮件模板
- 月交易额超过₦5M的升级提醒邮件
- 引导用户升级至Tier-2\n\n### 6.13 品牌资源文件（新增）
- /public/logos文件夹
- 包含官方Logo文件：
  - mtn-logo.png
  - airtel-logo.png
  - glo-logo.png\n  - 9mobile-logo.png
  - dstv-logo.png
  - gotv-logo.png
  - startimes-logo.png

### 6.14 配置文件
- .env.example文件，包含所有必需的环境变量
-新增环境变量：
  - API_RATE_LIMIT=500
  - API_WEBHOOK_SECRET_LENGTH=32
\n### 6.15 PWA配置
- PWA manifest文件
- Service worker文件
- 移动端底部导航栏配置

### 6.16 部署文档
- Vercel部署说明
- Supabase配置说明
- API服务部署说明

## 7. 本地化要求

### 7.1 地区设置
- 目标市场：仅限尼日利亚
- 货币单位：奈拉（₦）
- 手机号格式：尼日利亚标准格式
- 电力公司代码：使用真实的disco代码

## 8. 设计风格

### 8.1 配色方案
- 主题色：深蓝色（#0F172A）搭配橙色强调色（#FB923C），参考PiggyVest/Risevest配色方案
- 运营商品牌色：\n  - MTN：黄色背景\n  - Airtel：红色背景
  - Glo：绿色背景
  - 9mobile：绿色背景
\n### 8.2 视觉细节
- 圆角弧度：中等圆角（8-12px）
- 卡片效果：发光卡片，柔和多层阴影
- 图标风格：线性图标，简洁清晰
- 动画效果：细微的过渡动画和加载动画
- 所有操作添加Loading spinners

### 8.3 整体布局
- 采用卡片式布局，服务模块清晰分区
- 仪表板参考PiggyVest和Risevest的视觉风格，注重数据可视化和操作便捷性
- 顶部右侧持续显示用户余额和用户名
- 移动端底部导航栏：Dashboard、Services、History、Wallet、Settings
- API文档页面采用类似Paystack文档的精美设计，代码示例清晰易读

## 9. 部署要求

### 9.1 部署时效
- 所有文件可在2小时内完成部署
- 代码即拷即用，无需额外配置
\n### 9.2 部署平台
- 前端：Vercel\n- 数据库：Supabase\n\n## 10. 商业目标

### 10.1 增长策略
- 通过免费API服务吸引10,000+小型网站接入
- 从₦300M ARR增长至₦3B+ ARR（2026年目标）
- 利用'免费'策略快速占领尼日利亚VTU市场
- 下周向1,000名转售商推出\n
### 10.2 盈利模式
- 平台保留70-90%利润\n- API用户获得小额利润激励
- 高交易额用户自动引导升级至更高利润层级