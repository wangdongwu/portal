/**
 * FeatureInfo
 */

export class FeatureInfo {
    private mFeature2Name: Map<number, string>;
    private mNavName2Feature: Map<string, number>;

    public constructor() {
        this.mFeature2Name = new Map<number, string>()
            .set(0, '空闲')
            .set(1, '预唤醒')
            .set(2, '欢迎')
            .set(4, '引领')
            .set(8, '基本运动')
            .set(9, '导航')
            .set(11, '巡逻')
            .set(12, '接待')
            .set(16, '地图设置')
            .set(17, '升级')
            .set(19, '自检')
            .set(21, '急停')
            .set(23, '导览引领')
            .set(25, '重定位')
            .set(26, '去充电')
            .set(27, '人工后台')
            .set(28, '自由问答')
            .set(29, '异常')
            .set(30, '广告')
            .set(31, '导览列表')
            .set(32, '视频')
            .set(33, '问路引领')
            .set(34, '跳舞')
            .set(35, '合照')
            .set(37, 'WEB')
            .set(39, '导览')
            .set(114, '全接管')
            .set(207, '桌面')
            .set(208, '远程重定位');

        this.mNavName2Feature = new Map<string, number>()
            .set('idle', 0)
            .set('welcome', 2)
            .set('cruise', 11)
            .set('navigation', 9)
            .set('leading', 4)
            .set('reception', 12)
            .set('verifyView', 12)
            .set('wakeUp', 0)
            .set('home', 2)
            .set('chat', 28)
            .set('destination', 4)
            .set('charge', 26)
            .set('weather', 28)
            .set('calendar', 28)
            .set('avatar', 114)
            .set('baseMotion', 8)
            .set('preWakeUp', 2)
            .set('queryLocation', 33)
            .set('destination', 33)
            .set('dance', 34)
            .set('register', 2)
            .set('advert', 30)
            .set('groupPhoto', 35)
            .set('cruiseAdvert', 30)
            .set('guide', 39)
            .set('goBack', 9);
    }

    public getFeatureId = (taskname: string): number | undefined => {
        if (this.mNavName2Feature.has(taskname)) {
            return this.mNavName2Feature.get(taskname);
        }
        return -1;
    };

    public getAlias = (taskname: string): string | undefined => {
        if (this.mNavName2Feature.has(taskname)) {
            let featureid = this.mNavName2Feature.get(taskname);
            if (featureid !== undefined && this.mFeature2Name.has(featureid)) {
                return this.mFeature2Name.get(featureid);
            }
        }
        return '';
    };
}
