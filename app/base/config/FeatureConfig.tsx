/*
 * Copyright (C) 2017 OrionStar Technology Project
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { SettingsUtil, AppManager, SystemInfo, RobotSettingApi } from 'orionos-eve-core';
import { DeviceEventEmitter, EmitterSubscription } from 'react-native';
import { InterActionMode } from '../../mode/InterActionMode';
import { modeStore } from '../../mode/ModeStore';

const DEFAULT = 'defValue';
const ENABLED = '1';
const TAG = 'Portal:FeatureConfig';
const stringToEnumValue = <T, K extends keyof T>(enumObj: T, value: string): T[keyof T] | undefined =>
    enumObj[Object.keys(enumObj).filter((k) => enumObj[k as K].toString() === value)[0] as keyof typeof enumObj];

export class FeatureConfig {

    //多楼层配置开关
    private static readonly ROBOT_SETTING_ELEVATOR_CONTROL_ENABLED = 'robot_setting_elevator_control_enabled';

    /**
     * 三指下拉设置中持续拾音开关
     */
    private static readonly ROBOT_SETTING_ENABLE_RECOGNIZE_CONTINUE_SWITCH = "robot_enable_recognize_continue_switch";

    /**
     * 充电闲聊
     */
    private static readonly SETTINGS_CHARGING_CHAT = 'robot_usable_when_charging';

    /**
     * 原地服务
     */
    private static readonly SETTINGS_IN_SITU = 'robot_setting_situ_service_status';

    /**
     * 静默回复
     */
    private static readonly ROBOT_CHAT_REPLY = 'robot_chat_reply';

    /**
     * lite首页
     */
    private static readonly SETTINGS_LITE = 'switch_lite_home';

    private static readonly SETTINGS_GLOBAL_SHOW_AD = 'robot_show_ad';
    private static readonly SETTINGS_TRICK = 'robot_samll_action';
    private static readonly SETTINGS_PRE_WAKEUP = 'need_say_hello';
    private static readonly SETTINGS_WELCOME_BACK = 'robot_auto_back_reception';
    private static readonly SETTINGS_ADS_AND_ROTATE = 'robot_show_ad_and_rotate';
    private static readonly SETTINGS_CM_DOOR = 'switch_allow_open_cm_bluetooth_door';
    private static readonly SETTINGS_GUIDE_CHAT = 'switch_allow_chat_when_interpret';
    /**
     * navigation param
     */
    private static readonly ROBOT_SETTING_DEFAULT_LINEAR_SPEED = 0.7;
    private static readonly ROBOT_SETTING_DEFAULT_GREET_LINEAR_SPEED = 0.3;
    private static readonly ROBOT_SETTING_DEFAULT_ANGULAR_SPEED = 1.2;

    public static readonly ROBOT_SETTING_NAV_LINEAR_SPEED = 'robot_setting_nav_linear_speed';
    public static readonly CONFIG_NAV_SPEED = 'nav_speed';
    public static readonly ROBOT_SETTING_NAV_ANGULAR_SPEED = 'robot_setting_nav_angular_speed';
    public static readonly ROBOT_SETTING_LEAD_LINEAR_SPEED = 'robot_setting_lead_linear_speed';
    public static readonly ROBOT_SETTING_LEAD_ANGULAR_SPEED = 'robot_setting_lead_angular_speed';
    public static readonly ROBOT_SETTING_GUIDE_LINEAR_SPEED = 'robot_setting_guide_linear_speed';
    public static readonly ROBOT_SETTING_GUIDE_ANGULAR_SPEED = 'robot_setting_guide_angular_speed';

    /**
     * 设备类型
     */
    public static readonly ROBOT_SETTING_PRODUCT_TYPE = 'robot_product_type';
    public static readonly CM_XIAOMI_2 = 'OS-R-SG04B';

    /**
     * cruise linear speed
     */
    public static readonly ROBOT_SETTING_CRUISE_LINEAR_SPEED = 'robot_setting_cruise_linear_speed';

    /**
     * cruise angular speed
     */
    public static readonly ROBOT_SETTING_CRUISE_ANGULAR_SPEED = 'robot_setting_cruise_angular_speed';


    public static readonly ROBOT_SETTING_GREET_LINEAR_SPEED = 'robot_setting_greet_linear_speed';
    public static readonly ROBOT_SETTING_GREET_ANGULAR_SPEED = 'robot_setting_greet_angular_speed';
    /**
     * go back interval
     */
    private static readonly ROBOT_SETTING_WAITING_TIME = 'robot_setting_waiting_time';

    private static readonly TIMEOUT_GO_RECEPTION_POINT = 2 * 60;

    /**
     * demo mode 演示模式
     */
    public static readonly ROBOT_SETTING_DEMO_MODE = 'robot_setting_demo_mode';

    /**
     * 静止模式
     */
    public static readonly ROBOT_SETTING_STATIC_MODE = 'robot_static_mode_switch';


    /**
     * module app 版本号
     */
    public static readonly VERSION_MODULE_APP = 'version_module_app';
    /**
     * origin star os version
     */
    private static readonly PROPERTY_ORIONSTAR_VERSION = 'ro.product.orionstaros';

    /**
     * 引领中等人
     */
    private static readonly GUIDE_WAIT = 'guide_wait';

    /**
     * Settings 口罩检测开关
     */
    public static readonly ROBOT_MASK_DETECTION = 'robot_mask_detection';

    public static readonly CONFIG_ENABLE_AUTO_BACK_RECEPTION = 'enable_auto_back_reception';
    public static readonly CONFIG_BACK_RECEPTION_WAITING_TIME = 'back_reception_waiting_time';
    public static readonly CONFIG_ENABLE_FOCUS_FOLLOW = 'enable_focus_follow';
    public static readonly CONFIG_FOCUS_FOLLOW_STYLE = 'focus_follow_style';
    public static readonly CONFIG_ENABLE_SMALL_ACTION = 'enable_small_action';
    public static readonly CONFIG_ENABLE_CHAT_REPLAY = 'enable_chat_replay';
    public static readonly CONFIG_ENABLE_MASK_DETECTION = 'enable_mask_detection';
    public static readonly CONFIG_GREET_SPEED = 'greet_speed';
    public static readonly CONFIG_HOME_INVALID_TIME = 'home_page_invalid_time';
    public static readonly CONFIG_AUTO_COLLECT_FACE = "auto_collect_face";//接待后台配置 ——> 自动人脸采集
    public static readonly CONFIG_ENABLE_SILENT_CHAT_UP = 'enable_pickup'; //沉默搭讪播报开关
    public static readonly CONFIG_POPUP_FACE_PRIVACY = 'popup_face_privacy';//人脸隐私弹窗
    public static readonly CONFIG_BREAK_MODE_LEVEL = 'robot_setting_navigation_break_mode_level';//远程设置设车级别，设施后需要重启，无界面显示


    /**
     * 交互模式开关（目前mini只用到其中的闲聊防打断）
     */
    public static readonly ROBOT_SETTING_INTERACTION_MODE = 'interaction_mode';

    /**
     * 需要监听设置项变化的Settings
     */
    private static keys = [FeatureConfig.SETTINGS_CHARGING_CHAT
        , FeatureConfig.ROBOT_SETTING_ENABLE_RECOGNIZE_CONTINUE_SWITCH
        , FeatureConfig.ROBOT_SETTING_ELEVATOR_CONTROL_ENABLED
        , FeatureConfig.SETTINGS_IN_SITU
        , FeatureConfig.SETTINGS_GLOBAL_SHOW_AD
        , FeatureConfig.ROBOT_CHAT_REPLY
        , FeatureConfig.SETTINGS_WELCOME_BACK
        , FeatureConfig.SETTINGS_PRE_WAKEUP
        , FeatureConfig.SETTINGS_TRICK
        , FeatureConfig.SETTINGS_ADS_AND_ROTATE
        , FeatureConfig.SETTINGS_GUIDE_CHAT
        , FeatureConfig.ROBOT_SETTING_NAV_ANGULAR_SPEED
        , FeatureConfig.ROBOT_SETTING_NAV_LINEAR_SPEED
        , FeatureConfig.ROBOT_SETTING_WAITING_TIME
        , FeatureConfig.ROBOT_SETTING_LEAD_ANGULAR_SPEED
        , FeatureConfig.ROBOT_SETTING_LEAD_LINEAR_SPEED
        , FeatureConfig.ROBOT_SETTING_CRUISE_LINEAR_SPEED
        , FeatureConfig.ROBOT_SETTING_CRUISE_ANGULAR_SPEED
        , FeatureConfig.ROBOT_SETTING_GUIDE_LINEAR_SPEED
        , FeatureConfig.ROBOT_SETTING_GUIDE_ANGULAR_SPEED
        , FeatureConfig.ROBOT_SETTING_GREET_LINEAR_SPEED
        , FeatureConfig.ROBOT_SETTING_GREET_ANGULAR_SPEED
        , FeatureConfig.ROBOT_SETTING_DEMO_MODE
        , FeatureConfig.VERSION_MODULE_APP
        , FeatureConfig.GUIDE_WAIT
        , FeatureConfig.ROBOT_MASK_DETECTION
        , FeatureConfig.ROBOT_SETTING_STATIC_MODE
    ];

    /**
     * getSystemProperties
     */
    private static propertiesKeys = [
        FeatureConfig.PROPERTY_ORIONSTAR_VERSION
    ];

    private static settingsSubscription: EmitterSubscription;
    private static mSettings: Map<string, any> = new Map<string, any>();
    private static mPropertiesSettings: Map<string, any> = new Map<string, any>();
    private static mConfig: Map<string, any> = new Map<string, any>();

    private static onSettingsChange(key: string, value: string) {
        console.log('On settings change, key : ' + key + '   value : ' + value);
        this.mSettings.set(key, value);
    }


    /**
     * 是否启用广告功能
     *
     * 默认不启用
     */
    public static isAdsEnable(): boolean {
        let value = this.mSettings.get(this.SETTINGS_GLOBAL_SHOW_AD);
        return value == ENABLED;
    }

    /**
     * 播放广告时是否允许做小动作
     */
    public static isAdsTrickEnable(): boolean {
        let value = this.mSettings.get(this.SETTINGS_ADS_AND_ROTATE);
        return value == ENABLED;
    }

    /**
     * 是否启用预唤醒
     */
    public static async isPreWakeupEnable(): Promise<boolean> {
        let value = this.mSettings.get(this.SETTINGS_PRE_WAKEUP);
        return value == ENABLED;
    }

    /**
     * 是否启用小动作
     */
    public static isTrickEnable(): boolean {
        let value;
        if (this.mConfig.has(this.CONFIG_ENABLE_SMALL_ACTION)) {
            value = this.mConfig.get(this.CONFIG_ENABLE_SMALL_ACTION);
            console.log(TAG, 'get trick enable from config', value);
        } else {
            value = this.mSettings.get(this.SETTINGS_TRICK);
        }
        return value == ENABLED || value == DEFAULT;
    }

    /**
     * 是否自动采集人脸信息
     */
    public static isAutoCollectFace(): boolean{
        let value;
        if (this.mConfig.has(this.CONFIG_AUTO_COLLECT_FACE)){
            value = this.mConfig.get(this.CONFIG_AUTO_COLLECT_FACE);
            console.log(TAG, ' isAutoCollectFace get auto_collect_face from config：', value);
        }
        return value == ENABLED;
    }

    /**
     * 是否允许自动返回接待点
     */
    public static async isOpenBackReceptionPoint(): Promise<boolean> {
        let value;
        if (this.mConfig.has(this.CONFIG_ENABLE_AUTO_BACK_RECEPTION)) {
            value = this.mConfig.get(this.CONFIG_ENABLE_AUTO_BACK_RECEPTION);
            console.log(TAG, 'get back reception from config', value);
        } else {
            value = await SettingsUtil.getString(this.SETTINGS_WELCOME_BACK);
        }
        return value === ENABLED;
    }

    /**
     * 导航线速度
     * @returns {number}
     */
    public static getNavLinearSpeed(): number {
        let value;
        if (this.mConfig.has(this.CONFIG_NAV_SPEED)) {
            value = this.mConfig.get(this.CONFIG_NAV_SPEED);
            console.log(TAG, 'get nav speed from config', value);
        } else {
            value = this.mSettings.get(this.ROBOT_SETTING_NAV_LINEAR_SPEED);
        }
        return value === DEFAULT ? this.ROBOT_SETTING_DEFAULT_LINEAR_SPEED :
            Number.parseFloat(value);
    }

    /**
     * 导航角速度
     * @returns {number}
     */
    public static getNavAngularSpeed(): number {
        let value = this.mSettings.get(this.ROBOT_SETTING_NAV_ANGULAR_SPEED);
        return value === DEFAULT ? this.ROBOT_SETTING_DEFAULT_ANGULAR_SPEED :
            Number.parseFloat(value);
    }

    /**
     * 引领线速度
     * @returns {number}
     */
    public static getLeadingLinearSpeed(): number {
        let value = this.mSettings.get(this.ROBOT_SETTING_LEAD_LINEAR_SPEED);
        return value === DEFAULT ? this.ROBOT_SETTING_DEFAULT_LINEAR_SPEED :
            Number.parseFloat(value);
    }

    /**
     * 引领角速度
     * @returns {number}
     */
    public static getLeadingAngularSpeed(): number {
        let value = this.mSettings.get(this.ROBOT_SETTING_LEAD_ANGULAR_SPEED);
        return value === DEFAULT ? this.ROBOT_SETTING_DEFAULT_ANGULAR_SPEED :
            Number.parseFloat(value);
    }

    /**
     * 招揽线速度
     * @returns {number}
     */
    public static getGreetLinearSpeed(): string {
        let value;
        if (this.mConfig.has(this.CONFIG_GREET_SPEED)) {
            value = this.mConfig.get(this.CONFIG_GREET_SPEED);
            console.log(TAG, 'get greet speed from config', value);
        } else {
            value = this.mSettings.get(this.ROBOT_SETTING_GREET_LINEAR_SPEED);
        }
        return value === DEFAULT ? this.ROBOT_SETTING_DEFAULT_LINEAR_SPEED : value;
    }

    /**
     * 招揽线速度
     * @returns {number}
     */
    public static getGreetAngularSpeed(): string {
        let value = this.mSettings.get(this.ROBOT_SETTING_GREET_ANGULAR_SPEED);
        return value === DEFAULT ? this.ROBOT_SETTING_DEFAULT_ANGULAR_SPEED : value;
    }

    /**
     * 导航线速度
     * @returns {number}
     */
    public static getNavLinearSpeedStr(): string {
        let value = this.mSettings.get(this.ROBOT_SETTING_NAV_LINEAR_SPEED);
        return value === DEFAULT ? this.ROBOT_SETTING_DEFAULT_LINEAR_SPEED : value;
    }

    /**
     * 导航角速度
     * @returns {number}
     */
    public static getNavAngularSpeedStr(): string {
        let value = this.mSettings.get(this.ROBOT_SETTING_NAV_ANGULAR_SPEED);
        return value === DEFAULT ? this.ROBOT_SETTING_DEFAULT_ANGULAR_SPEED : value;
    }

    /**
     * 是否开启了三指下拉设置中持续拾音开关
     *
     * 默认支持
     */
    public static isEnableRecognizeContinueSwitch(): boolean {
        let value = this.mSettings.get(this.ROBOT_SETTING_ENABLE_RECOGNIZE_CONTINUE_SWITCH);
        return value == ENABLED || value == DEFAULT;
    }

    /**
     * 是否梯控开关打开
     * @returns
     */
    public static isElevatorControlEnabled(): boolean {
        let value = this.mSettings.get(this.ROBOT_SETTING_ELEVATOR_CONTROL_ENABLED);
        return value == ENABLED;
    }

    /**
     * 是否支持充电闲聊
     *
     * 默认支持
     */
    public static isAllowChargingChat(): boolean {
        let value = this.mSettings.get(this.SETTINGS_CHARGING_CHAT);
        return value == ENABLED || value == DEFAULT;
    }

    public static async getAllowChargingChat() {
        await this.loadSettings(this.SETTINGS_CHARGING_CHAT);
        return this.isAllowChargingChat();
    }

    /**
     * 原地服务是否开启
     */
    public static isInSituService(): boolean {
        let value = this.mSettings.get(this.SETTINGS_IN_SITU);
        return value == ENABLED;
    }

    /**
     * 沉默搭讪播报开关
     * @returns
     */
    public static isAllowSilentChatUp(): boolean {
        let value;
        if (this.mConfig.has(this.CONFIG_ENABLE_SILENT_CHAT_UP)){
            value = this.mConfig.get(this.CONFIG_ENABLE_SILENT_CHAT_UP);
            console.log(TAG, ' isAllowSilentChatUp from config：', value);
        }
        return value == ENABLED;
    }


    public static async isOpenInSituService(): Promise<boolean> {
        let value = await SettingsUtil.getString(this.SETTINGS_IN_SITU);
        return value === ENABLED;
    }

    /**
     * 是否允许静默回复
     */
    public static isAllowReply(): boolean {
        let value;
        if (this.mConfig.has(this.CONFIG_ENABLE_CHAT_REPLAY)) {
            value = this.mConfig.get(this.CONFIG_ENABLE_CHAT_REPLAY);
            console.log(TAG, 'get allow reply from config', value);
        } else {
            value = this.mSettings.get(this.ROBOT_CHAT_REPLY);
        }
        return value == ENABLED || value == DEFAULT;
    }

    /**
     * 是否lite首页
     */
    public static isLiteHome(): boolean {
        let value = this.mSettings.get(this.SETTINGS_LITE);
        return value == ENABLED;
    }

    /**
     * 加载所有Setting配置
     */
    public static load() {
        this.keys.forEach(item => {
            this.loadSettings(item);
        });
        this.propertiesKeys.forEach(items => {
            this.loadPropertiesSettings(items);
        });
        this.loadServiceConfig();
        this.configChatPreventBreak();
        global.globalChat&&global.globalChat.setIsReply(this.isAllowReply());
    }

    private static async loadSettings(key: string) {
        let value = await SettingsUtil.getString(key);
        if (value == null) {
            value = DEFAULT;
        }
        console.log(TAG, 'Load settings, key : ' + key + '  ' + value);
        this.mSettings.set(key, value);
    }

    private static async loadPropertiesSettings(item: string) {
        let value = await SettingsUtil.getSystemProperties(item);
        if (value == null) {
            value = DEFAULT;
        }
        console.log(TAG, 'load properties settings key ', item, ' ', value);
        this.mPropertiesSettings.set(item, value);
    }

    /**
     * 获取返回接待点间隔时间
     */
    public static async getBackReceptionIntervalTime(): Promise<number> {
        let value;
        if (this.mConfig.has(this.CONFIG_BACK_RECEPTION_WAITING_TIME)) {
            value = this.mConfig.get(this.CONFIG_BACK_RECEPTION_WAITING_TIME);
            console.log(TAG, 'get back reception time from config', value);
        } else {
            value = await SettingsUtil.getString(this.ROBOT_SETTING_WAITING_TIME);
        }
        console.log(TAG, 'getBackReceptionIntervalTime value=' + value);
        return (value === undefined || value === null) ? this.TIMEOUT_GO_RECEPTION_POINT * 1000 : value * 1000;
    }

    public static getHomeInvalidTime(): number {
        let value;
        if (this.mConfig.has(this.CONFIG_HOME_INVALID_TIME)) {
            value = this.mConfig.get(this.CONFIG_HOME_INVALID_TIME);
            if(value < 5){
                value = 5;
            }
            console.log(TAG, 'get home invalid time from config: ', value);
        } else {
            value = 30;
            console.log(TAG, 'get default home invalid time: ', value);
        }
        return value * 1000;
    }

    /**
     *  注册Settings变化监听
     */
    public static addSettingsListener() {
        SettingsUtil.addSettingsListener(this.keys);
        this.settingsSubscription = DeviceEventEmitter.addListener('_settings_', (data: any) => {
            FeatureConfig.loadSettings(data);
        });
    }

    /**
     * 清除Settings监听
     */
    public static clearSettingsListener() {
        SettingsUtil.clearSettingsListener();
        if (this.settingsSubscription) {
            this.settingsSubscription.remove();
        }
    }

    /**
     * 获得设备model号
     */
    public static getProductType(){
        return SystemInfo.getProductModel();
    }

    public static isMeissa2Product(): boolean {
        return this.getProductType() === this.CM_XIAOMI_2;
    }
    /**
     * 巡逻导航线速度
     * @returns {number}
     */
    public static getCruiseLinearSpeed(): string {
        let value = this.mSettings.get(this.ROBOT_SETTING_CRUISE_LINEAR_SPEED);
        return value === DEFAULT ? this.ROBOT_SETTING_DEFAULT_LINEAR_SPEED : value;
    }

    /**
     * 巡逻导航角速度
     * @returns {number}
     */
    public static getCruiseAngularSpeed(): string {
        let value = this.mSettings.get(this.ROBOT_SETTING_CRUISE_ANGULAR_SPEED);
        console.log('CruiseViewModel', 'getCruiseAngularSpeed', value);
        return value === DEFAULT ? this.ROBOT_SETTING_DEFAULT_ANGULAR_SPEED : value;
    }

    public static getGuideLinearSpeed(): string {
        let value = this.mSettings.get(this.ROBOT_SETTING_GUIDE_LINEAR_SPEED);
        return value === DEFAULT ? this.ROBOT_SETTING_DEFAULT_LINEAR_SPEED : value;
    }

    public static getGuideAngularSpeed(): string {
        let value = this.mSettings.get(this.ROBOT_SETTING_GUIDE_ANGULAR_SPEED);
        return value === DEFAULT ? this.ROBOT_SETTING_DEFAULT_ANGULAR_SPEED : value;
    }

    /**
     * 导览中闲聊开关
     */
    public static getAllowGuideChat(): boolean {
        let value = this.mSettings.get(this.SETTINGS_GUIDE_CHAT);
        return value == ENABLED || value == DEFAULT;
    }

    /**
     * 是否开启 演示模式
     * 默认不启用
     */
    public static isDemoModeEnable(): boolean {
        let value = this.mSettings.get(this.ROBOT_SETTING_DEMO_MODE);
        return value === ENABLED;
    }

    /**
     * 是否开启静止模式
     * @returns
     */
    public static isStaticModeEnable(): boolean {
        let value = this.mSettings.get(this.ROBOT_SETTING_STATIC_MODE);
        console.log(TAG,'isStaticModeEnable: ' + value);
        return value === ENABLED;
    }

    public static getVersionModuleApp(): string {
        let value = this.mSettings.get(this.VERSION_MODULE_APP);
        return value;
    }

    public static getOriginStarOSVersion(): string {
        let value = this.mPropertiesSettings.get(this.PROPERTY_ORIONSTAR_VERSION);
        return value;
    }

    public static isGuideWait(): boolean {
        let value = this.mSettings.get(this.GUIDE_WAIT);
        return value != 0;
    }

    /**
     * 是否开启 演示模式
     * 默认不启用
     *
     */
    public static isMaskDetectionEnable(): boolean {
        let value;
        if (this.mConfig.has(this.CONFIG_ENABLE_MASK_DETECTION)) {
            value = this.mConfig.get(this.CONFIG_ENABLE_MASK_DETECTION);
            console.log(TAG, 'get mask detect from config', value);
        } else {
            value = this.mSettings.get(this.ROBOT_MASK_DETECTION);
        }
        return value === ENABLED;
    }

    public static loadServiceConfig(): void {
        try {
            let config = AppManager.getAppConfig();
            let configJson = JSON.parse(config);
            console.log(TAG, 'server config', configJson);
            let dataJson = JSON.parse(configJson.cfg_data);
            let globalData = dataJson.global;
            let robot = dataJson.robot;
            if (globalData) {
                for (let key in globalData) {
                    this.mConfig.set(key, globalData[key].toString());
                }
            }
            if (robot) {
                for (let key in robot) {
                    this.mConfig.set(key, robot[key].toString());
                }
            }
            if (this.mConfig.has(this.CONFIG_POPUP_FACE_PRIVACY)) {
                global.popupFacePrivacy = this.mConfig.get(this.CONFIG_POPUP_FACE_PRIVACY);
                console.log(TAG, 'popup_face_privacy from config：', global.popupFacePrivacy);
            }
            if (this.CONFIG_BREAK_MODE_LEVEL in robot) {
                RobotSettingApi.setRobotString(
                    this.CONFIG_BREAK_MODE_LEVEL,
                    robot.robot_setting_navigation_break_mode_level.toString());
            }
            console.log(TAG, 'config data size', this.mConfig.size);
        } catch (e) {
            console.log(TAG, 'get server config error');
        }
    }

    public static configChatPreventBreak(): void {
        this.loadSettings(this.ROBOT_SETTING_INTERACTION_MODE).then(result => {
            console.log(TAG,'configProcess start');

            let value = this.mSettings.get(this.ROBOT_SETTING_INTERACTION_MODE);

            console.log(TAG, 'modeInfo: ' + value);

            try {

                let modeInfo = JSON.parse(value);

                console.log(TAG, 'chat_mode: ' + modeInfo.chat_mode);
                console.log(TAG, 'chat_donot_say_duration: ' + modeInfo.chat_donot_say_duration);
                console.log(TAG, 'chat_tts_prevent_break: ' + modeInfo.chat_tts_prevent_break);

                let mode: InterActionMode|undefined = stringToEnumValue(InterActionMode,modeInfo.chat_mode);

                console.log(TAG,'mode:' + mode);
                if (mode !== undefined){
                    modeStore.setInterActMode(mode);
                }

                //解析处理askFree模式开关数据
                if(mode == InterActionMode.AskFree){
                    console.log(TAG, 'process askFree mode data ');

                    //解析单次闭嘴时间
                    let shutUp_duration = Number(modeInfo.chat_donot_say_duration);
                    console.log(TAG,'shutUp_duration:' + shutUp_duration);
                    if(shutUp_duration > 0){
                        console.log(TAG,'update shutUpTime:' + shutUp_duration);
                        modeStore.setShutUpTime(shutUp_duration);
                        if (typeof global.globalMode.setCountDownTime === "function") {
                            global.globalMode&&global.globalMode.setCountDownTime(shutUp_duration);
                        }
                    }

                    //解析问答TTS防打断开关
                    let tts_prevent_break_flag: boolean;
                    if(modeInfo.chat_tts_prevent_break == ENABLED){
                        tts_prevent_break_flag = true;
                    }else{
                        tts_prevent_break_flag = false;
                    }
                    if (typeof global.globalChat.setIsChatPreventBreak === "function") {
                        global.globalChat&&global.globalChat.setIsChatPreventBreak(tts_prevent_break_flag);
                    }
                }

            } catch (error) {

            }
        });
    }

    /**
     * 人脸隐私弹窗
     */
    public static isShowFacePrivacyDialog(): boolean {
        let value = ENABLED;
        if (this.mConfig.has(this.CONFIG_POPUP_FACE_PRIVACY)) {
            value = this.mConfig.get(this.CONFIG_POPUP_FACE_PRIVACY);
            console.log(TAG, ' isShowFacePrivacyDialog get popup_face_privacy from config：', value);
        }
        return value == ENABLED;
    }
}
