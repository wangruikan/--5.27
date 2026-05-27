<template>
    <view class="characterbox">
        <image :src="characterBoxImage" mode="" class="Character-box"></image>
        <image :src="path" mode="" class="character"></image>
        <text class="charactername">{{name}}</text>
    </view>
</template>

<script setup>
import { CLOUD_IMAGES } from '../../config/index.js';

defineProps({
	path:{
		type:String,
		default: CLOUD_IMAGES.CHARACTER.HEART_KING
	},
	name:{
		type:String,
		default:"红桃国王"
	}
})

const characterBoxImage = CLOUD_IMAGES.CHARACTER_BOX;
</script>

<style lang="scss" scoped>
.characterbox {
    display: flex;
    justify-content: center;
    align-items: center; 
    position: relative;
    width: 100%;
    
    .Character-box {
        width: 320px;
        height: 410px;
        position: relative;
        z-index: 1;
    }
    
    .character {
        width: 370px;
        height: 370px;
        position: absolute;
        z-index: 2;
        left: 50%;
        transform: translateX(-50%); /* 水平居中 */
        top: 30px; /* 微调垂直位置 */
    }
	.charactername{
		position: absolute;
		color: #fff;
		z-index: 3;
		top: 10px;
	}
}
</style>    