<template>
	<view class="homepage">
		<image src="../../static/background.png" mode="aspectFill" class="bg-image"></image>
		
		<!-- 加载状态 -->
		<view v-if="loading" class="loading-overlay">
			<uni-load-more status="loading" :content-text="{ contentdown: '下拉刷新', contentrefresh: '正在刷新...', contentnomore: '没有更多数据了' }"></uni-load-more>
		</view>
		
		<!-- 主要内容 -->
		<scroll-view 
			class="scroll-content" 
			scroll-y="true" 
			@scrolltoupper="onPullRefresh"
			refresher-enabled="true"
			:refresher-triggered="refreshing"
			@refresherrefresh="onRefresh"
			@refresherrestore="onRestore"
		>
			<goldinfo :score="score" @refresh="refreshBalance"></goldinfo>
			<characterinfo :path="personinfo.path" :name="personinfo.name" :user-info="userInfo"></characterinfo>
			<function1 :game-list="gameList"></function1>
			<function2></function2>
			<rankinfo :ranking="ranking"></rankinfo>
			
			<!-- 调试信息面板（可选，用于测试） -->
			<view v-if="showDebug" class="debug-panel">
				<text class="debug-title">调试信息</text>
				<text class="debug-text">用户信息: {{ JSON.stringify(userInfo) }}</text>
				<text class="debug-text">金币余额: {{ score }}</text>
				<text class="debug-text">游戏数量: {{ gameList.length }}</text>
				<text class="debug-text">排行榜数量: {{ ranking.length }}</text>
				<button @click="testApiCall" class="debug-btn">测试API调用</button>
				<button @click="showDebug = false" class="debug-btn">关闭调试</button>
			</view>
			
			<!-- 测试按钮（长按显示调试面板） -->
			<view @longtap="showDebug = true" class="test-area"></view>
		</scroll-view>
	</view>
</template>

<script setup>
	import {ref, onMounted} from "vue";
	import api from "../../api/index.js";
	import { GAME_CONFIG, PAGE_CONFIG, APP_CONFIG } from "../../config/index.js";
	
	// 响应式数据
	const score = ref(0)
	const personinfo = ref({name:"加载中...", path: GAME_CONFIG.DEFAULT_CHARACTER})
	const userInfo = ref({})
	const gameList = ref([])
	const ranking = ref([])
	const loading = ref(true)
	const refreshing = ref(false)
	const showDebug = ref(false)
	
	// 页面加载时获取数据
	onMounted(async () => {
		await loadPageData()
	})
	
	/**
	 * 加载页面所有数据
	 */
	const loadPageData = async () => {
		try {
			loading.value = true
			
			// 并发请求多个接口
			const [userInfoRes, goldBalanceRes, gameListRes, rankingRes] = await Promise.all([
				getUserInfo(),
				getGoldBalance(), 
				getGameList(),
				getRanking()
			])
			
			// 更新页面数据
			if (userInfoRes) {
				updateUserDisplay(userInfoRes)
			}
			
			if (goldBalanceRes) {
				score.value = goldBalanceRes.balance || 0
			}
			
			if (gameListRes) {
				gameList.value = gameListRes.list || []
			}
			
			if (rankingRes) {
				ranking.value = rankingRes.list || []
			}
			
		} catch (error) {
			console.error('加载页面数据失败:', error)
			// 使用默认数据
			setDefaultData()
		} finally {
			loading.value = false
		}
	}
	
	/**
	 * 获取用户信息
	 */
	const getUserInfo = async () => {
		try {
			const result = await api.user.getUserInfo()
			userInfo.value = result
			return result
		} catch (error) {
			console.error('获取用户信息失败:', error)
			return null
		}
	}
	
	/**
	 * 获取金币余额
	 */
	const getGoldBalance = async () => {
		try {
			const result = await api.gold.getBalance()
			return result
		} catch (error) {
			console.error('获取金币余额失败:', error)
			return null
		}
	}
	
	/**
	 * 获取游戏列表
	 */
	const getGameList = async () => {
		try {
					const result = await api.game.getGameList({
			page: 1,
			limit: PAGE_CONFIG.GAME_LIST_SIZE
		})
			return result
		} catch (error) {
			console.error('获取游戏列表失败:', error)
			return null
		}
	}
	
	/**
	 * 获取排行榜
	 */
	const getRanking = async () => {
		try {
			const result = await api.rank.getRanking('points', 1, PAGE_CONFIG.RANK_LIST_SIZE)
			return result
		} catch (error) {
			console.error('获取排行榜失败:', error)
			return null
		}
	}
	
	/**
	 * 更新用户显示信息
	 */
	const updateUserDisplay = (userData) => {
		// 根据用户数据更新角色信息
		if (userData.nickname) {
			personinfo.value.name = userData.nickname
		}
		
		// 根据用户等级或VIP等级选择角色图片
		if (userData.avatar) {
			personinfo.value.path = userData.avatar
		} else if (userData.level) {
			// 根据等级选择角色
			personinfo.value.path = GAME_CONFIG.CHARACTER_MAP[userData.level] || GAME_CONFIG.DEFAULT_CHARACTER
		}
	}
	
	/**
	 * 设置默认数据（接口失败时使用）
	 */
	const setDefaultData = () => {
		score.value = 121212
		personinfo.value = {
			name: GAME_CONFIG.DEFAULT_USERNAME, 
			path: GAME_CONFIG.DEFAULT_CHARACTER
		}
	}
	
	/**
	 * 刷新页面数据
	 */
	const refreshData = async () => {
		await loadPageData()
		uni.showToast({
			title: '刷新成功',
			icon: 'success'
		})
	}
	
	/**
	 * 手动刷新金币余额
	 */
	const refreshBalance = async () => {
		try {
			const result = await api.gold.getBalance()
			if (result) {
				score.value = result.balance || 0
				uni.showToast({
					title: '余额已更新',
					icon: 'success'
				})
			}
		} catch (error) {
			console.error('刷新余额失败:', error)
		}
	}
	
	/**
	 * 下拉刷新
	 */
	const onPullRefresh = async () => {
		await refreshData()
	}
	
	/**
	 * 刷新开始
	 */
	const onRefresh = async () => {
		refreshing.value = true
		await loadPageData()
	}
	
	/**
	 * 刷新结束
	 */
	const onRestore = () => {
		refreshing.value = false
	}
	
	/**
	 * 测试API调用（用于调试）
	 */
	const testApiCall = async () => {
		try {
			uni.showLoading({ title: '测试中...' })
			
			// 测试用户信息接口
			console.log('=== 测试开始 ===')
			
			// 1. 测试获取用户信息
			console.log('1. 测试获取用户信息...')
			const userResult = await api.user.getUserInfo()
			console.log('用户信息结果:', userResult)
			
			// 2. 测试获取金币余额
			console.log('2. 测试获取金币余额...')
			const balanceResult = await api.gold.getBalance()
			console.log('金币余额结果:', balanceResult)
			
			// 3. 测试获取游戏列表
			console.log('3. 测试获取游戏列表...')
			const gameResult = await api.game.getGameList({ page: 1, limit: 5 })
			console.log('游戏列表结果:', gameResult)
			
			// 4. 测试获取排行榜
			console.log('4. 测试获取排行榜...')
			const rankResult = await api.rank.getRanking('points', 1, 10)
			console.log('排行榜结果:', rankResult)
			
			console.log('=== 测试完成 ===')
			
			uni.showToast({
				title: '接口测试完成，请查看控制台',
				icon: 'success',
				duration: 3000
			})
			
		} catch (error) {
			console.error('API测试失败:', error)
			uni.showToast({
				title: `测试失败: ${error.message}`,
				icon: 'none',
				duration: 3000
			})
		} finally {
			uni.hideLoading()
		}
	}
	
	/**
	 * 模拟登录（用于测试，实际项目中应该有专门的登录页面）
	 */
	const simulateLogin = async () => {
		try {
			// 这里使用模拟数据，实际使用时需要真实的登录接口
			const loginData = {
				username: 'testuser',
				password: '123456'
			}
			
			const result = await api.user.login(loginData)
			
			// 保存token
			uni.setStorageSync('token', result.token)
			
			uni.showToast({
				title: '登录成功',
				icon: 'success'
			})
			
			// 重新加载数据
			await loadPageData()
			
		} catch (error) {
			console.error('模拟登录失败:', error)
			uni.showToast({
				title: '登录失败，使用离线数据',
				icon: 'none'
			})
		}
	}
	
	// 暴露方法给子组件使用
	defineExpose({
		refreshData,
		refreshBalance,
		userInfo,
		gameList,
		ranking,
		testApiCall,
		simulateLogin
	})
</script>

<style lang="scss" scoped>
	.homepage{
		width: 100%;
		height: 100vh;
		position: relative;
		overflow: hidden; /* 防止内容溢出 */
		
		.bg-image{
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			z-index: -1; /* 确保图片在最底层 */
		}
		
		.loading-overlay {
			position: absolute;
			top: 50%;
			left: 50%;
			transform: translate(-50%, -50%);
			z-index: 1000;
			background: rgba(0, 0, 0, 0.7);
			border-radius: 10px;
			padding: 20px;
		}
		
		.scroll-content {
			width: 100%;
			height: 100%;
		}
		
		.debug-panel {
			position: fixed;
			top: 20%;
			left: 10%;
			right: 10%;
			background: rgba(0, 0, 0, 0.9);
			border-radius: 10px;
			padding: 20px;
			z-index: 9999;
			max-height: 60%;
			overflow-y: auto;
			
			.debug-title {
				color: #fff;
				font-size: 18px;
				font-weight: bold;
				display: block;
				margin-bottom: 10px;
				text-align: center;
			}
			
			.debug-text {
				color: #fff;
				font-size: 12px;
				display: block;
				margin-bottom: 8px;
				word-wrap: break-word;
				line-height: 1.4;
			}
			
			.debug-btn {
				background: #007aff;
				color: #fff;
				border: none;
				border-radius: 5px;
				padding: 8px 16px;
				margin: 5px;
				font-size: 14px;
				
				&:active {
					background: #0056cc;
				}
			}
		}
		
		.test-area {
			position: fixed;
			bottom: 20px;
			right: 20px;
			width: 40px;
			height: 40px;
			background: transparent;
			z-index: 1;
		}
	}
</style>
