// index.js

// pages/bind/bind.js
const ATTENDANCE_TARGET = {
    id: 'fenglin',
    name: '枫林小区',
    address: '贵州省贵阳市云岩区枫林小区',
    latitude: 26.62959,
    longitude: 106.75208,

  
  radius: 200,
    location:false
  }

Page({

  /**
   * 页面的初始数据
   */
 
  data: {
    studentName:'',
    studentId:'',
    checked:false,
    checkTime:'',
    inRange:false,
    distance:null,
    attendanceTarget:ATTENDANCE_TARGET,
    studentPosition:null,
    locating:false,
    locationErr:'',
    showMap:false,
    markers: [
      {
        id: 1, // 标记点唯一 ID（必须是 Number）
        latitude: 26.62959,
        longitude: 106.75208,
        title: '打卡位置',
     
       
        width: 34,
        height: 34,
        
        // 关键设置：把图标的“底部中点（针尖）”对准经纬度坐标，防止图标浮空偏移
        anchor: { x: 0.5, y: 1 },

        // 气泡提示框配置
        
      }
    ]

 





  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    
    if (wx.getStorageSync('studentInfo')) {
      this.setData({studentId:wx.getStorageSync('studentInfo').studentId})
      this.setData({studentName:wx.getStorageSync('studentInfo').studentName})

      
    } else {
      wx.navigateTo({
        url: '/pages/login/login'
      })
      
    }

    

 
 
 



  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.setData({
      locating: true,
      locationErr: '',
      distance: null,
      inRange: false
    })
    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: true,
      highAccuracyExpireTime: 4000,
      success: ({ latitude, longitude}) => {
        let distance=this.calculateDistance(latitude, longitude,this.data.attendanceTarget.latitude,this.data.attendanceTarget.longitude)
        distance=parseInt(distance)
        this.setData({
          locating: false,
          locationErr: '',
          studentPosition: { latitude, longitude },
          distance,
          inRange: distance <= this.data.attendanceTarget.radius
        })



      },
      fail: err => {
        // 捕获用户拒绝授权的错误
       
          wx.showModal({
            title: '提示',
            content: '需要获取您的地理位置才能继续使用该功能，是否前往开启？',
            success: res => {
              if (res.confirm) {
                // 打开小程序设置页，让用户手动勾选授权
                wx.openSetting();
              }
              else
              {
                this.setData({locating:false})
                this.setData({locationErr:'定位失败'})
              }
            }
          });
        
      }
   
      

      
    })
  
  

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    if (this.data.showMap) {
      wx.showTabBar({ animation: false })
      this.setData({ showMap: false })
    }
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  check(){

    //读取打卡数据
    let checkList=wx.getStorageSync('checkList')
    const newCheck={}
    if (!checkList||checkList.length===0) {

      checkList=[]
      const date=new Date()
      newCheck.id=1
      newCheck.checkTime = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`
      newCheck.latitude=this.data.studentPosition.latitude
      newCheck.longitude=this.data.studentPosition.longitude
      newCheck.distance=this.data.distance

      checkList.push(newCheck)
      wx.setStorageSync('checkList',checkList)
     
      
    } else {

      
      newCheck.id=checkList[checkList.length-1].id+1
      const date=new Date()
      newCheck.checkTime = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`
      newCheck.latitude=this.data.studentPosition.latitude
      newCheck.longitude=this.data.studentPosition.longitude
      newCheck.distance=this.data.distance
      checkList.push(newCheck)
      wx.setStorageSync('checkList',checkList)
      

      
    }
    //
    this.setData({checked:true})
    this.setData({checkTime:newCheck.checkTime})

    


  },
  openMap(){
    wx.hideTabBar({ animation: true })
    this.setData({ showMap: true })

  },
  closeMap(){
    this.setData({ showMap: false })
    wx.showTabBar({ animation: true })

  },
  calculateDistance(lat1, lng1, lat2, lng2) {
    const toRadians = degree =>
      degree * Math.PI / 180
  
    const earthRadius = 6371000
    const latitudeDelta = toRadians(lat2 - lat1)
    const longitudeDelta = toRadians(lng2 - lng1)
  
    const a =
      Math.sin(latitudeDelta / 2) ** 2 +
      Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(longitudeDelta / 2) ** 2
  
    return earthRadius * 2 * Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a)
    )
  },
  

  
})
