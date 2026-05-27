<template>
  <view class="functionfox">
    <view class="button1">
      <dailyPlan></dailyPlan>
    </view>
    <view class="button2">
      <UserProfilePage></UserProfilePage>
    </view>
    <view class="button3">
      <points></points>
    </view>
    <view class="button4">
      <backpack></backpack>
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

  /* 每日计划 */
  .button1 {
    width: 90px;
    height: 100px;
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
  }

  /* 个人中心 */
  .button2 {
    width: 90px;
    height: 100px;
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
  }

  /* 积分商城 */
  .button3 {
    width: 90px;
    height: 100px;
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
  }

  /* 个人背包 */
  .button4 {
    width: 90px;
    height: 100px;
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
  }
}
</style>
