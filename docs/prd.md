# Nigerian VTU & Bills Payment SaaS 需求文档

## 1. 应用概述

### 1.1 应用名称
Nigerian VTU & Bills Payment Platform

### 1.2 应用描述
面向尼日利亚市场的VTU（Virtual Top-Up）和账单支付SaaS平台，专注于转售商业务模式，提供话费充值、数据套餐、电费、有线电视和博彩钱包充值等服务。
\n### 1.3 目标用户
尼日利亚地区的服务转售商\n
## 2. 核心服务

### 2.1 话费充值服务
- 支持运营商：MTN、Airtel、Glo、9mobile
- 功能：为尼日利亚手机号码充值话费
\n### 2.2 数据套餐服务
- MTN SME数据套餐
- Airtel CG数据套餐
- Glo全系列套餐
- 9mobile全系列套餐
\n### 2.3 电费支付服务
- 支持电力公司：IKEJA Electric、EEDC、PHCN、ABUJA、KADUNA等
- 功能：电表号码缴费\n
### 2.4 有线电视订阅\n- 支持平台：DSTV、GOTV、Startimes
- 功能：订阅号充值续费

### 2.5 博彩钱包充值
- 支持平台：Bet9ja、Sportybet等
- 功能：博彩账户余额充值

## 3. 核心功能

### 3.1 用户认证系统
- 转售商注册和登录功能
- 使用NextAuth v5实现邮箱密码认证
- 禁止使用Google OAuth方式

### 3.2 钱包系统
- 奈拉（₦）余额显示\n- 充值历史记录
- 余额变动追踪
\n### 3.3 钱包充值功能
- 支持支付网关：Monnify、Paystack、Flutterwave、Squad
- 完整的webhook接收和验证机制
- 充值状态实时更新

### 3.4 转售商仪表板
- 美观的用户界面设计
- 余额概览\n- 快速服务入口
- 交易统计数据

### 3.5 交易管理
- 完整的交易历史记录
- CSV格式导出功能
- 交易状态追踪
\n### 3.6 利润率设置
- 管理员可为每项服务设置5-30%的利润率
- 灵活的定价策略\n\n### 3.7 PWA功能
- 可安装到设备\n- 离线访问历史记录
- 原生应用体验

### 3.8 SIM网关集成
- 预留SIM网关接口
- 包含占位函数供后续集成

## 4. 技术栈要求

### 4.1 前端框架
- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- Shadcn/ui组件库

### 4.2 后端与数据库
- Drizzle ORM
- Supabase PostgreSQL
\n### 4.3 认证系统
- NextAuth v5
\n### 4.4 禁用技术
- 禁止使用：Stripe、Clerk、Prisma、Firebase

## 5. 交付文件清单

### 5.1 数据库架构文件
- Drizzle schema定义
- 包含表：users、wallets、transactions、services、gateways
\n### 5.2 钱包充值页面
- 包含4个支付网关按钮（Monnify、Paystack、Flutterwave、Squad）
\n### 5.3 服务页面
- 话费充值页面
- 数据套餐购买页面
- 电费支付页面
- 有线电视订阅页面
- 博彩钱包充值页面

### 5.4 Webhook路由
- Monnify webhook处理路由
- Paystack webhook处理路由
- Flutterwave webhook处理路由
- Squad webhook处理路由

### 5.5 SIM网关占位文件
- 文件路径：lib/gateway.ts\n- 包含函数：\n  - sendAirtime(network, phone, amount, port)\n  - sendData(network, phone, planCode, port)
  - payElectricity(meterNumber, amount, disco, port)
  - payCable(subscriptionId, amount, provider, port)

### 5.6 配置文件
- .env.example文件，包含所有必需的环境变量
\n### 5.7 PWA配置
- PWA manifest文件
- Service worker文件
\n### 5.8 部署文档
- Vercel部署说明
- Supabase配置说明

## 6. 本地化要求

### 6.1 地区设置
- 目标市场：仅限尼日利亚
- 货币单位：奈拉（₦）\n- 手机号格式：尼日利亚标准格式
- 电力公司代码：使用真实的disco代码
\n## 7. 设计风格

### 7.1 配色方案
- 主题色：深蓝色（#1E3A8A）搭配活力橙色（#F97316），体现金融科技的专业性与活力
\n### 7.2 视觉细节
- 圆角弧度：中等圆角（8-12px），现代感与亲和力平衡
- 卡片阴影：柔和多层阴影，营造层次感
- 图标风格：线性图标，简洁清晰

### 7.3 整体布局
- 采用卡片式布局，服务模块清晰分区
- 仪表板参考PiggyVest和Risevest的视觉风格，注重数据可视化和操作便捷性

## 8. 部署要求

### 8.1 部署时效
- 所有文件可在2小时内完成部署
- 代码即拷即用，无需额外配置

### 8.2 部署平台
- 前端：Vercel
- 数据库：Supabase