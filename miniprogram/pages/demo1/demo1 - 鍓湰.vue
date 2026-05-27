<template>
  <view class="functionfox">
    <!-- 酒单 -->
    <view class="button1">
      <PascalCase></PascalCase>
    </view>

    <!-- 预约开局 -->
    <view class="button2">
      <Booking></Booking>
    </view>

    <!-- 充值中心 -->
    <view class="button3">
      <RechargeCenter></RechargeCenter>
    </view>
  </view>
</template>

<script setup>
</script>

<style lang="scss" scoped>
.functionfox {
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  width: 100%;
  background-color: black;

  .button1,
  .button2,
  .button3 {
    width: 90px;
    height: 100px;
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
  }

  .button2 { width: 220px; } /* 预约按钮稍大 */
}
</style>
