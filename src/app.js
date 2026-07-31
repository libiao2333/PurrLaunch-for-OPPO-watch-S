export default {
  onCreate() {
    console.info('PurrLaunch onCreate')
  },
  onShow() {
    console.info('PurrLauncht onShow')
  },
  onHide() {
    console.info('PurrLaunch onHide')
  },
  onDestroy() {
    console.info('PurrLaunch onDestroy')
  },
  onError() {
    console.log('PurrLaunch onError')
  },
  onPageNotFound(params) {
    const { uri = '' } = params
    console.error('error uri', uri)
  }
}
