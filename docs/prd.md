# Nigerian VTU & Bills Payment SaaS 需求文档

## 1. 应用概述

### 1.1 应用名称\nNigerian VTU & Bills Payment Platform

### 1.2 应用描述
面向尼日利亚市场的VTU（Virtual Top-Up）和账单支付SaaS平台，专注于转售商业务模式，提供话费充值、数据套餐、电费、有线电视和博彩钱包充值等服务。现新增完全免费的公共API服务，面向Tier-3转售商和开发者。
\n### 1.3 目标用户
- 尼日利亚地区的服务转售商\n- Tier-3转售商和开发者（通过API接入）

## 2. 核心服务

### 2.1 话费充值服务
- 支持运营商：MTN、Airtel、Glo、9mobile
- 功能：为尼日利亚手机号码充值话费

### 2.2 数据套餐服务
- MTN SME数据套餐
- Airtel CG数据套餐
- Glo全系列套餐
- 9mobile全系列套餐
\n### 2.3 电费支付服务
- 支持电力公司：IKEJA Electric、EEDC、PHCN、ABUJA、KADUNA等\n- 功能：电表号码缴费
\n### 2.4 有线电视订阅
- 支持平台：DSTV、GOTV、Startimes
- 功能：订阅号充值续费

### 2.5 博彩钱包充值
- 支持平台：Bet9ja、Sportybet等\n- 功能：博彩账户余额充值\n
## 3. 核心功能

### 3.1 用户认证系统
- 转售商注册和登录功能
- 使用NextAuth v5实现邮箱密码认证
- 禁止使用Google OAuth方式

### 3.2 钱包系统
- 奈拉（₦）余额显示
- 充值历史记录
- 余额变动追踪\n
### 3.3 钱包充值功能
- 支持支付网关：Monnify、Paystack、Flutterwave、Squad
- 完整的webhook接收和验证机制
- 充值状态实时更新

### 3.4 转售商仪表板\n- 美观的用户界面设计
- 余额概览
- 快速服务入口
- 交易统计数据

### 3.5 交易管理
- 完整的交易历史记录
- CSV格式导出功能
- 交易状态追踪

### 3.6 利润率设置\n- 管理员可为每项服务设置5-30%的利润率
- 灵活的定价策略

### 3.7 PWA功能
- 可安装到设备
- 离线访问历史记录
- 原生应用体验

### 3.8 SIM网关集成
- 预留SIM网关接口
- 包含占位函数供后续集成

### 3.9 API访问功能（新增）
- 仪表板新增'API Access'菜单（仅登录后可见）
- 一键生成API Key和Secret功能
- 即时生成，无需审核
- 100%免费的Tier-3定价模式

### 3.10 API定价策略（新增）
- 话费充值：成本价+ ₦2-₦5利润
- 数据套餐：成本价 + ₦10-₦30利润
- 电费/有线电视：成本价 + ₦20-₦50利润
- 平台保留70-90%利润，API用户获得小额利润

### 3.11 API文档页面（新增）
- 公共访问URL：zap.ng/api/docs 或 app.zap.ng/api/docs
- 采用Swagger UI或类似Paystack文档的精美页面设计
- 提供完整的API端点说明和代码示例

### 3.12 API端点（新增）
- POST /api/v1/airtime - 话费充值
- POST /api/v1/data - 数据套餐购买
- POST /api/v1/electricity - 电费支付
- POST /api/v1/cable - 有线电视订阅
- GET /api/v1/balance - 查询余额
- GET /api/v1/transactions - 查询交易记录
\n### 3.13 Webhook支持（新增）\n- 支持用户配置webhook URL
- 实时推送交易状态更新
- 安全的webhook签名验证机制

### 3.14 速率限制（新增）\n- 免费层级：500次请求/小时
- 足够支持小型网站运营需求
\n### 3.15 自动升级路径（新增）
- 监控API用户月交易额\n- 当月交易额超过₦5,000,000时自动发送升级邮件
- 引导升级至Tier-2以获得2倍利润

## 4. 技术栈要求

### 4.1 前端框架
- Next.js 15 App Router
- TypeScript
- Tailwind CSS\n- Shadcn/ui组件库

### 4.2 后端与数据库
- Drizzle ORM
- Supabase PostgreSQL
\n### 4.3 认证系统
- NextAuth v5

### 4.4 禁用技术
- 禁止使用：Stripe、Clerk、Prisma、Firebase

## 5. 数据库架构更新

### 5.1 users表新增字段
- api_key (unique) - API密钥
- api_secret - API密钥对应的Secret
- webhook_url - 用户配置的webhook地址
- is_api_user - 标识是否为API用户\n
### 5.2 新增api_requests表
- 用于API速率限制追踪
- 记录请求时间、用户ID、端点等信息

## 6. 交付文件清单
\n### 6.1 数据库架构文件
- Drizzle schema定义
- 包含表：users、wallets、transactions、services、gateways、api_requests
- Drizzle migration文件（包含users表字段更新和api_requests表创建）

### 6.2 钱包充值页面
- 包含4个支付网关按钮（Monnify、Paystack、Flutterwave、Squad）

### 6.3 服务页面
- 话费充值页面
- 数据套餐购买页面
- 电费支付页面
- 有线电视订阅页面
- 博彩钱包充值页面

### 6.4 API访问页面（新增）
- API Access菜单页面
- 一键生成API Key功能
- API密钥展示和管理界面
- Webhook URL配置界面

### 6.5 API文档页面（新增）\n- 公共API文档页面（zap.ng/api/docs）
- 包含所有API端点的详细说明
- 提供PHP、Node.js、Python、Laravel代码示例
- 采用精美的文档设计风格

### 6.6 API路由文件（新增）
- POST /api/v1/airtime路由
- POST /api/v1/data 路由\n- POST /api/v1/electricity 路由
- POST /api/v1/cable 路由
- GET /api/v1/balance 路由
- GET /api/v1/transactions 路由\n
### 6.7 Webhook路由\n- Monnify webhook处理路由
- Paystack webhook处理路由
- Flutterwave webhook处理路由
- Squad webhook处理路由
- API用户webhook推送路由（新增）

### 6.8 SIM网关占位文件
- 文件路径：lib/gateway.ts
- 包含函数：\n  - sendAirtime(network, phone, amount, port)\n  - sendData(network, phone, planCode, port)
  - payElectricity(meterNumber, amount, disco, port)
  - payCable(subscriptionId, amount, provider, port)
\n### 6.9 API速率限制中间件（新增）
- 速率限制检查逻辑
- 基于api_requests表的请求追踪
\n### 6.10 自动升级邮件模板（新增）
- 月交易额超过₦5M的升级提醒邮件
- 引导用户升级至Tier-2\n\n### 6.11 配置文件\n- .env.example文件，包含所有必需的环境变量
- 新增环境变量：
  - API_RATE_LIMIT=500
  - API_WEBHOOK_SECRET_LENGTH=32\n\n### 6.12 PWA配置
- PWA manifest文件\n- Service worker文件
\n### 6.13 部署文档
- Vercel部署说明
- Supabase配置说明
- API服务部署说明（新增）

## 7. 本地化要求

### 7.1 地区设置
- 目标市场：仅限尼日利亚
- 货币单位：奈拉（₦）\n- 手机号格式：尼日利亚标准格式
- 电力公司代码：使用真实的disco代码

## 8. 设计风格

### 8.1 配色方案
- 主题色：深蓝色（#1E3A8A）搭配活力橙色（#F97316），体现金融科技的专业性与活力
\n### 8.2 视觉细节
- 圆角弧度：中等圆角（8-12px），现代感与亲和力平衡
- 卡片阴影：柔和多层阴影，营造层次感
- 图标风格：线性图标，简洁清晰

### 8.3 整体布局
- 采用卡片式布局，服务模块清晰分区
- 仪表板参考PiggyVest和Risevest的视觉风格，注重数据可视化和操作便捷性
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

### 10.2 盈利模式
- 平台保留70-90%利润\n- API用户获得小额利润激励
- 高交易额用户自动引导升级至更高利润层级