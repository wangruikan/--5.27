<template>
	<view class="kkk"></view>
	<view class="functionfox">
	  <!-- 为每个按钮添加外层容器，用于定位 -->
		<view class="button1" @click="handleClick1">
			<image src="/static/activity_center.png" class="activity-center"></image>
			<text class="activity-center-text">每日活动</text>
		</view>
		<view v-if="showOverlay1" class="button1-view1" @click="hideOverlay1">
			<view class="button11" @click.stop>
				<image src="/static/notify2.webp" mode="aspectFill" class="notify-image1"></image>
				<h1 class="text1">asdfadsfa</h1>
				<h1 class="text2">asdfadsfa</h1>
			</view>
		</view>

		<view class="button2" @click="handleClick2">
			<image src="/static/personal_details.png" class="personal-details"></image>
			<text class="personal-details-text">个人中心</text>
		</view>
		<view v-if="showOverlay2" class="button1-view2" @click="hideOverlay2">
			<view class="button12" @click.stop>
				<image src="/static/notify12.webp" mode="aspectFill" class="notify-image2"></image>
			</view>
		</view>
		
		<view class="button3">
			<image src="/static/points_mall.png" class="points-mall"></image>
			<text class="points-mall-text">积分商城</text>
		</view>
		<view class="button4">
			<image src="/static/knapsack.png" class="knapsack"></image>
			<text class="knapsack-text">个人背包</text>
		</view>
	</view>
	
	<!-- 登录弹窗 -->
	<LoginModal 
		:visible="showLoginModal" 
		@close="handleLoginClose" 
		@loginSuccess="handleLoginSuccess" 
	/>
</template>

<script setup>
	import { ref } from 'vue' // 必须导入 ref
import LoginModal from '../../components/LoginModal/LoginModal.vue'
import { isLoggedIn } from '../../utils/auth.js'
	
	const showOverlay1 = ref(false)
	const hideOverlay1 = () => {
	  showOverlay1.value = false
	}
	const handleClick1 = () => {
		showOverlay1.value = true
		uni.showToast({
			title: '按钮被点击了',
			icon: 'none'
		})
	}
	
	const showOverlay2 = ref(false)
	const showLoginModal = ref(false)
	
	const hideOverlay2 = () => {
	  showOverlay2.value = false
	}
	
	// 处理个人中心点击
	const handleClick2 = () => {
		// 检查是否已登录
		// if (isLoggedIn()) {
			// 已登录，显示原有的弹窗
			showOverlay2.value = true
			uni.showToast({
				title: '已登录，显示个人中心',
				icon: 'none'
			})
		// } else {
		// 	// 未登录，显示登录弹窗
		// 	showLoginModal.value = true
		// }
	}
	
	// 处理登录成功
	function handleLoginSuccess(userInfo) {
		console.log('登录成功:', userInfo);
		// 登录成功后显示个人中心
		showOverlay2.value = true
		uni.showToast({
			title: '登录成功，进入个人中心',
			icon: 'none'
		})
	}
	
	// 处理登录弹窗关闭
	function handleLoginClose() {
		showLoginModal.value = false
	}
	
</script>

<style lang="scss" scoped>
	.kkk{
		height: 300px;
	}
	.functionfox{
		display: flex;
		justify-content: center; 
		align-items: center; 
		position: relative;
		width: 100%; 
		.button1 {
		    width: 90px;
		    height: 100px;
		    display: flex;
		    justify-content: center;
		    align-items: center;
		    position: relative;
			border-radius: 50px;
			background: red;
			.activity-center {
			    width: 90px;
			    height: 90px;
			    position: absolute; /* 使用绝对定位 */
			    z-index: 1;
			}
			
			.activity-center-text {
			    position: absolute; /* 使用绝对定位 */
			    z-index: 2;
				top: 72px;
				color: #fff;
			}
		}
		.button1-view1{
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			// opacity: 0.45;
			background: rgba(0, 128, 0, 0.45); 
			z-index: 10; /* 确保在最上层 */
			display: flex;
			justify-content: center;
			align-items: center;
			.button11{
				position: relative;
				width: 350px;
				height: 550px;
				background: red;
				display: flex;
				justify-content: center;
				align-items: center;
				.notify-image1{
					position: relative;
					width: 350px;
					height: 550px;
					z-index: 11;
				}
				.text1{
					color: #fff;
					/* 文字绝对定位，居中显示在图片上方 */
					position: absolute;
					top: 10%;
					left: 50%; /* 水平居中 */
					transform: translate(-50%, -50%); /* 抵消自身宽高的偏移 */
					z-index: 12; 
				}
				.text2{
					color: #fff;
					/* 文字绝对定位，居中显示在图片上方 */
					position: absolute;
					top: 15%;
					left: 50%; /* 水平居中 */
					transform: translate(-50%, -50%); /* 抵消自身宽高的偏移 */
					z-index: 12; 
				}
			}
		}
		
		.button2{
			width: 90px;
			height: 100px;
			display: flex;
			justify-content: center; 
			align-items: center; 
			position: relative;
			border-radius: 50px;
			background: red;
			.personal-details{
				width: 80px;
				height: 80px;
				position: absolute; /* 使用绝对定位 */
				z-index: 1;
			}
			.personal-details-text{
				position: absolute; /* 使用绝对定位 */
				z-index: 2;
				top: 72px;
				color: #fff;
			}
		}
		
		.button1-view2{
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			// opacity: 0.45;
			background: rgba(0, 128, 0, 0.45); 
			z-index: 10; /* 确保在最上层 */
			display: flex;
			justify-content: center;
			align-items: center;
			.button12{
				position: relative;
				width: 350px;
				height: 550px;
				background: red;
				display: flex;
				justify-content: center;
				align-items: center;
				.notify-image2{
					position: relative;
					width: 350px;
					height: 550px;
					z-index: 11;
				}
			}
		}
		
		.button3{
			width: 90px;
			height: 100px;
			display: flex;
			justify-content: center; 
			align-items: center; 
			position: relative;
			border-radius: 50px;
			background: red;
			.points-mall {
			  width: 75px;
			  height: 75px;
			  position: absolute; /* 使用绝对定位 */
			  z-index: 1;
			}
			.points-mall-text{
				position: absolute; /* 使用绝对定位 */
				z-index: 2;
				top: 72px;
				color: #fff;
			}
		}
		.button4{
			width: 90px;
			height: 100px;
			display: flex;
			justify-content: center; 
			align-items: center; 
			position: relative;
			border-radius: 50px;
			background: red;
			.knapsack {
			  width: 80px;
			  height: 80px;
			  position: absolute; /* 使用绝对定位 */
			  z-index: 1;
			}
			.knapsack-text{
				position: absolute; /* 使用绝对定位 */
				z-index: 2;
				top: 72px;
				color: #fff;
			}
		}
	}
</style>