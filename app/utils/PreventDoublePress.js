const preventDoublePress = {
    lastPressTime: 1,
    responseTime: 1000,
    onPress(callback) {
        let curTime = Date.now();
        if (curTime - this.lastPressTime > this.responseTime) {
            this.lastPressTime = curTime;
            this.responseTime = 1000;
            callback();
        }
    },
};
module.exports = preventDoublePress;
