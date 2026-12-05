import router from '@system.router'

export default {
  onCreate() {
    console.info('Slunch onCreate')
  },
  onShow() {
    console.info('Slunch onShow')
  },
  onHide() {
    console.info('Slunch onHide')
  },
  onDestroy() {
    console.info('Slunch onDestroy')
  },
  onError() {
    console.error('Slunch onError')
  },
  // 支持 app://com.libiao.slunch/pages/xxx 深链直达页面
  onRoute(page) {
    if (!page || page === '/' || page === '') return
    const uri = String(page).replace(/^\//, '')
    if (!uri) return
    console.info('Slunch onRoute: ' + uri)
    router.push({ uri: uri })
  },
  onPageNotFound(params) {
    const { uri = '' } = params
    console.error('页面不存在: ' + uri)
  }
}
