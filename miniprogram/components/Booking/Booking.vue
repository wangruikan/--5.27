<template>
  <view class="container">
    <!-- 顶部预约按钮（替换为自定义按钮） -->
    <view class="top-bar">
      <view class="button2" @click="openNewBooking">
        <image :src="bookingImage" mode="" class="booking"></image>
        <text class="booking-text">预约开局</text>
      </view>
    </view>

    <!-- 预约弹窗 -->
    <view v-if="show" class="overlay" @click="handleOverlayClick('show')">
      <view class="popup" @click.stop>
        <view class="header">
          <text class="title">预约场次</text>
          <button class="my-btn-popup" @click.stop="myBookingsShow = true;getPointShopData()">我的预约</button>
        </view>

        <!-- 日期选择 -->
        <scroll-view scroll-x class="date-selector">
          <view
            v-for="(day, index) in weekDays"
            :key="index"
            :class="['date-card', { active: selectedDate === day.date }] "
            @click="selectDate(day.date)"
          >
            {{ day.label }}
          </view>
        </scroll-view>

        <view class="divider"></view>

        <!-- 场次选择 -->
        <view class="sessions">
          <view
            :class="['session-card', { 
              disabled: !canBook(selectedDate, 14) || isSessionBooked(selectedDate, '下午场'), 
              active: selectedSession === '下午场' && canBook(selectedDate, 14),
              booked: isSessionBooked(selectedDate, '下午场')
            }]"
            @click="selectSession('下午场', 14)"
          >
            <text>下午场</text>
            <text class="time">14:00</text>
            <text v-if="isSessionBooked(selectedDate, '下午场')" class="booked-tag">已预约</text>
          </view>

          <view
            :class="['session-card', { 
              disabled: !canBook(selectedDate, 20) || isSessionBooked(selectedDate, '晚上场'), 
              active: selectedSession === '晚上场' && canBook(selectedDate, 20),
              booked: isSessionBooked(selectedDate, '晚上场')
            }]"
            @click="selectSession('晚上场', 20)"
          >
            <text>晚上场</text>
            <text class="time">20:00</text>
            <text v-if="isSessionBooked(selectedDate, '晚上场')" class="booked-tag">已预约</text>
          </view>
        </view>

        <!-- 确认预约按钮 -->
        <button class="confirm-btn" :disabled="!selectedSession" @click="confirmBooking">
          {{ isEditing ? '确认修改' : '确认预约' }}
        </button>
      </view>
    </view>

    <!-- 我的预约弹窗 -->
    <view v-if="myBookingsShow" class="overlay" @click="handleOverlayClick('myBookingsShow')">
      <view class="popup" @click.stop>
        <view class="header">
          <text class="title">我的预约</text>
        </view>

        <view class="booking-list">
          <view v-if="bookings.length === 0" class="empty">暂无预约</view>
          <view
            v-for="(item, idx) in bookings"
            :key="idx"
            class="booking-item"
          >
            <text class="booking-text" @click="viewBookingDetail(item, idx)">
              {{ formatBookingTime(item.time) }} {{ item.session }}
            </text>
          </view>
        </view>
      </view>
    </view>

    <!-- 预约详情弹窗 -->
    <view v-if="detailShow" class="overlay" @click="handleOverlayClick('detailShow')">
      <view class="popup detail-popup" @click.stop>
        <view class="header">
          <text class="title">预约详情</text>
        </view>

        <view class="detail-content">
          <text>日期：{{ currentDetail.date }}</text>
          <text>场次：{{ currentDetail.session }}</text>
        </view>

        <view class="detail-buttons">
          <button class="modify-btn" @click="modifyBooking">修改预约</button>
          <button class="cancel-btn" @click="confirmCancelBooking">取消预约</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue"
import { bookingApi } from "../../api/index.js";
import { CLOUD_IMAGES } from "../../config/index.js";

const bookingImage = CLOUD_IMAGES.BOOKING;

// 弹窗控制
const show = ref(false)
const myBookingsShow = ref(false)
const detailShow = ref(false)

// 日期和场次选择
const selectedDate = ref('')
const selectedSession = ref(null)
const selectedHour = ref(null)

// 已预约记录
const bookings = ref([])
const currentDetail = ref({})
const currentIndex = ref(null)

// 门票数量
const ticketCount = ref(5)

// 优惠券数组
const rechargeCoupons = ref([])
const drinkCoupons = ref([])

// 是否处于修改状态
const isEditing = computed(() => currentIndex.value !== null)

// 格式化预约时间
const formatBookingTime = (timeStr) => {
  if (!timeStr) return ''
  try {
    const date = new Date(timeStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  } catch (e) {
    return timeStr
  }
}

// 我的预约
const getPointShopData = () => {
  bookingApi.getUserBookings().then((data) => {
    bookings.value = data.bookings
	  console.log("我的预约接口返回:", bookings, data);
	});
}
function getWeekDays() {
  const today = new Date()
  const list = []
  for (let i = 0; i < 7; i++) {
    const d = new Date()
    d.setDate(today.getDate() + i)
    let label = `${d.getMonth() + 1}/${d.getDate()}`
    if (i === 0) label = '今天'
    if (i === 1) label = '明天'
    list.push({ date: d.toISOString().split('T')[0], label })
  }
  return list
}
const weekDays = ref(getWeekDays())
selectedDate.value = weekDays.value[0].date

const openNewBooking = () => {
  currentIndex.value = null
  selectedDate.value = weekDays.value[0].date
  selectedSession.value = null
  selectedHour.value = null
  show.value = true
  // 打开时获取用户预约记录，用于判断是否已预约
  getPointShopData()
}

// 监听从背包打开预约的事件
onMounted(() => {
  uni.$on('openBooking', openNewBooking)
})
onUnmounted(() => {
  uni.$off('openBooking', openNewBooking)
})

const selectDate = (date) => {
  selectedDate.value = date
  selectedSession.value = null
  selectedHour.value = null
}

const canBook = (dateStr, hour) => {
  const now = new Date()
  const start = new Date(dateStr)
  start.setHours(hour, 0, 0, 0)
  const deadline = new Date(start.getTime() - 60*60*1000)
  return now.getTime() < deadline.getTime()
}

// 检查某个日期和场次是否已预约
const isSessionBooked = (dateStr, session) => {
  return bookings.value.some(item => {
    // 比较日期（只比较年月日）
    const bookingDate = item.time ? item.time.split('T')[0] : item.time
    return bookingDate === dateStr && item.session === session
  })
}

const selectSession = (session, hour) => {
  if (!canBook(selectedDate.value, hour)) return
  // 如果已预约，不能再选择
  if (isSessionBooked(selectedDate.value, session)) {
    uni.showToast({ title: '该场次已预约', icon: 'none' })
    return
  }
  selectedSession.value = session
  selectedHour.value = hour
}

const isDuplicate = () => {
  return bookings.value.some((item, idx) => {
    if (isEditing.value && idx === currentIndex.value) return false
    return item.time === selectedDate.value && item.session === selectedSession.value
  })
}

const confirmBooking = async () => {
  if (!selectedSession.value) return

  // 如果是修改模式
  if (editingBookingId.value) {
    try {
      uni.showLoading({ title: '修改中...' })
      // 构建本地时间的 ISO 字符串
      const localDate = new Date(selectedDate.value)
      localDate.setHours(selectedHour.value, 0, 0, 0)
      const bookingTime = localDate.toISOString()
      
      await bookingApi.updateBooking(
        editingBookingId.value,
        bookingTime,
        selectedSession.value
      )
      
      uni.hideLoading()
      uni.showToast({ title: '修改成功', icon: 'success' })
      
      // 清除编辑状态
      editingBookingId.value = null
      show.value = false
      
      // 刷新预约列表
      getPointShopData()
      return
    } catch (error) {
      uni.hideLoading()
      console.error('修改预约失败:', error)
      uni.showToast({ title: error.message || '修改失败', icon: 'none' })
      return
    }
  }

  // 新建预约模式
  if (ticketCount.value <= 0) {
    uni.showToast({ title: '门票不足', icon: 'none' })
    return
  }

  if (bookings.value.length > 0 && isDuplicate()) {
    uni.showToast({ title: '该场次已预约', icon: 'none' })
    return
  }

  // 使用用户选择的日期，而不是当前时间
  bookingApi.bookWithTicket(selectedDate.value, selectedSession.value).then(data => {
    if (isEditing.value) {
      bookings.value[currentIndex.value] = { time: selectedDate.value, session: selectedSession.value }
      uni.showToast({ title: `已修改 ${selectedDate.value} ${selectedSession.value}`, icon: 'success' })
      currentIndex.value = null
    } else {
      bookings.value.push({ time: selectedDate.value, session: selectedSession.value })
      ticketCount.value--
      const now = new Date().toISOString()
      rechargeCoupons.value.push({ addedAt: now })
      drinkCoupons.value.push({ addedAt: now })
      uni.showToast({ title: '预约成功', icon: 'success' })
    }
  })

  show.value = false
  detailShow.value = false
  myBookingsShow.value = false
  selectedSession.value = null
  selectedHour.value = null
}

const viewBookingDetail = (item, idx) => {
  currentDetail.value = item
  currentIndex.value = idx
  detailShow.value = true
}

const confirmCancelBooking = async () => {
  if (!currentDetail.value._id) {
    uni.showToast({ title: '预约ID不存在', icon: 'none' })
    return
  }
  
  try {
    uni.showLoading({ title: '取消中...' })
    await bookingApi.cancelBooking(currentDetail.value._id)
    uni.hideLoading()
    uni.showToast({ title: '已取消预约', icon: 'success' })
    
    // 从本地列表移除
    if (currentIndex.value !== null) {
      bookings.value.splice(currentIndex.value, 1)
    }
    
    detailShow.value = false
    currentIndex.value = null
    
    // 刷新预约列表
    getPointShopData()
  } catch (error) {
    uni.hideLoading()
    console.error('取消预约失败:', error)
    uni.showToast({ title: error.message || '取消失败', icon: 'none' })
  }
}

// 修改模式：记录当前正在修改的预约ID
const editingBookingId = ref(null)

const modifyBooking = () => {
  // 记住正在编辑的预约ID
  editingBookingId.value = currentDetail.value._id
  
  detailShow.value = false
  myBookingsShow.value = false
  
  // 解析日期
  const bookingDate = currentDetail.value.time ? currentDetail.value.time.split('T')[0] : currentDetail.value.time
  selectedDate.value = bookingDate || weekDays.value[0].date
  selectedSession.value = currentDetail.value.session
  
  // 根据场次设置对应的小时数
  const sessionHourMap = {
    '下午场': 14,
    '晚上场': 20
  }
  selectedHour.value = sessionHourMap[currentDetail.value.session] || 14
  
  show.value = true
}

const handleOverlayClick = (type) => {
  if(type === 'show') show.value = false
  if(type === 'myBookingsShow') myBookingsShow.value = false
  if(type === 'detailShow') detailShow.value = false
}
</script>

<style scoped>
/* 替换顶部按钮样式 */
.button2 {
  width: 200px;
  height: 80px;
  position: relative;
  cursor: pointer;
  border-radius: 50px;
}

.button2 .booking {
  width: 200px;
  height: 80px;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  border-radius: 80rpx;
}

.button2 .booking-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
  color: #fff;
  font-size: 28rpx;
  font-weight: bold;
}


/* 弹窗遮罩 */
.overlay { position: fixed; top: 20px; left:0; right:0; bottom:0; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 10; }
.popup { width: 650rpx; height: 80vh; background: linear-gradient(180deg,#1c2a4a,#0b1a36); border-radius: 28rpx; padding: 20rpx; display: flex; flex-direction: column; border: 2rpx solid rgba(245,226,179,0.8); box-shadow: 0 12rpx 20rpx rgba(0,0,0,0.6); }
.popup.detail-popup { z-index: 200; }
.header { display: flex; justify-content: center; align-items: center; margin-bottom: 20rpx; position: relative; }
.title { font-size: 34rpx; font-weight: bold; color: #f5e2b3; text-shadow: 0 0 10rpx #000; }
.my-btn-popup { position: absolute; right: 0; top: 0; padding: 10rpx 20rpx; border-radius: 24rpx; font-size: 26rpx; color: #fff; background: linear-gradient(45deg,#4cafef,#1a73e8); box-shadow: 0 4rpx 8rpx rgba(0,0,0,0.4); }
.date-selector { display: flex; flex-direction: row; margin-bottom: 20rpx; margin-top: 20rpx; white-space: nowrap; }
.date-card { display: inline-block; min-width: 120rpx; text-align: center; padding: 18rpx 10rpx; margin-right: 20rpx; border-radius: 16rpx; background: rgba(245,226,179,0.1); color: #f5e2b3; font-size: 28rpx; transition: all 0.2s; border: 2rpx solid transparent; }
.date-card.active { background: linear-gradient(45deg,#f5e2b3,#d4a84e); color: #fff; font-weight: bold; transform: scale(1.05); border-color: #f5e2b3; }
.sessions { display: flex; flex-direction: column; gap: 24rpx; margin-top: 20rpx; }
.session-card { display: flex; justify-content: space-between; align-items: center; padding: 28rpx 30rpx; border-radius: 20rpx; background: rgba(245,226,179,0.1); color: #f5e2b3; font-size: 30rpx; font-weight: 500; border: 2rpx solid transparent; transition: all 0.2s; }
.session-card .time { font-size: 26rpx; color: #f5e2b3; }
.session-card.active { border: 2rpx solid #f5e2b3; background: linear-gradient(45deg,#f5e2b3, #d4a84e); color: #fff; }
.session-card.disabled { background: rgba(255,255,255,0.1); color: #aaa; }
.session-card.booked { background: rgba(76, 175, 80, 0.2); border: 2rpx solid rgba(76, 175, 80, 0.5); }
.booked-tag { font-size: 22rpx; color: #4caf50; background: rgba(76, 175, 80, 0.2); padding: 4rpx 12rpx; border-radius: 8rpx; margin-left: auto; }
.confirm-btn {
  margin-top: auto;
  padding: 20rpx 24rpx;                     
  border-radius: 60rpx;                     
  font-size: 32rpx;
  font-weight: bold;
  background: linear-gradient(45deg, #f5e2b3, #d4a84e);
  color: #ffffff;
  border-top: 2rpx solid rgba(245, 226, 179, 0.8);
  box-shadow: 0 4rpx 8rpx rgba(0,0,0,0.3);
  text-align: center;
  width: 200px;                             
}
.booking-list { flex: 1; padding: 20rpx; overflow-y: auto; }
.booking-item { display: flex; justify-content: flex-start; align-items: center; padding: 20rpx; border-bottom: 2rpx solid rgba(245,226,179,0.3); font-size: 30rpx; color: #f5e2b3; }
.booking-text { flex: 1; cursor: pointer; }
.empty { text-align: center; color: #aaa; font-size: 28rpx; margin-top: 100rpx; }
.detail-content { padding: 20rpx; font-size: 30rpx; color: #f5e2b3; display: flex; flex-direction: column; gap: 20rpx; }
.detail-buttons { display: flex; justify-content: space-around; margin-top: auto; gap: 20rpx; }
.modify-btn, .cancel-btn { flex: 1; padding: 20rpx; font-size: 28rpx; border-radius: 40rpx; color: #fff; font-weight: bold; }
.modify-btn { background: linear-gradient(45deg,#4cafef,#1a73e8); box-shadow: 0 4rpx 8rpx rgba(0,0,0,0.4); }
.cancel-btn { background: linear-gradient(45deg,#ff4d4f,#e60000); box-shadow: 0 4rpx 8rpx rgba(0,0,0,0.4); }
/* 去掉点击动效 */
.open-btn:active,
.confirm-btn:active,
.session-card:active,
.modify-btn:active,
.cancel-btn:active { transform: none; opacity: 1; }
</style>
