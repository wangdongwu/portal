import {
    HeadTurnParam,
    HeadTurnMode,
    SoundLocalizationParam,
    WakeupAndPreWakeupStartCheckParam,
    RegisterParam,
    StandardFaceTrackParam
} from 'orionos-eve-core';
import { observable, action } from 'mobx';
import { Log } from './Log';
import { TakeDocResultCallback, TakePhotoResultCallback } from './types';
import { Env, getConfig, getInitEnv } from '../../config';
import { buildUrlParams } from './util';

const l = new Log('MainModel');

export class MainModel {
    // 如果值为null,则会跳出选择环境的弹窗;
    @observable private env: Env | null = null;
    // 初始化时间
    private initDateTime: number;
    // 心跳(时间戳数字), --与视图无关, 不需要observable
    private heartbeat: number;
    // 当前opk是否处于启动状态, --与视图无关, 不需要observable
    private isActive: boolean = false;
    // 用来存储opk被用户以语音唤起时的那句话, --与视图无关, 不需要observable
    private initUserText: string = '';

    @observable private url: string = '';

    // 普通前置相机
    @observable private showCamera: boolean = false;
    // 与视图无关, 不需要observable
    private takePhotoResultCallback: TakePhotoResultCallback = null;
    // 高拍仪
    @observable private showDocCamera: boolean = false;
    // 一次性限拍数量
    @observable private docCameraLimit: number = 1;
    // 拍摄模式 , 取值可以是 'idcard'
    @observable private docCameraMode: string | null | undefined = null;
    // 摄像头组件上次销毁的时间
    @observable private docCameraLastDestroyTime: number | null = null;
    private takeDocResultCallback: TakeDocResultCallback = null;

    // 全局遮罩
    @observable private maskVisible: boolean = true;

    // 是否渲染 [机器人头部控制] 组件;
    @observable private renderHeadTurnComponent: boolean = false;
    // 机器人头部控制 组件的 onFinish 回调 有概率不会被触发, 所以做一个超时自动销毁的逻辑, 避免出问题
    private headTurnTimeoutId: any = null;
    // 机器人头部控制;组件描述： 用于控制头部左右转动、上下点头，只执行一次.
    @observable private headTurnParam: HeadTurnParam;

    // 是否渲染 [机器人声源定位] SoundLocalizationComponent 组件;
    @observable private renderSoundLocalizationComponent: boolean = false;
    // 机器人声源定位; 组件描述： 主要用于唤醒时根据声源方向，快速转动到指定角度，支持同时转动头部及身体，提高转动速度，便于后续进行人脸识别跟踪。 参考 https://doc.orionstar.com/blog/knowledge-base/%e5%bc%95%e9%a2%86%e8%bf%bd%e8%b8%aa/#undefined
    @observable private soundLocalizationParam: SoundLocalizationParam;


    // 是否渲染 [人脸自动追踪] StandardFaceTrackComponent 组件;
    @observable private renderStandardFaceTrackComponent: boolean = false;
    // 人脸自动追踪; 组件描述： 脸自动追踪，可根据识别结果自动追踪距离更近且人脸角度更小的人。 参考 https://doc.orionstar.com/blog/knowledge-base/%e5%bc%95%e9%a2%86%e8%bf%bd%e8%b8%aa/#undefined
    @observable private standardFaceTrackParam: StandardFaceTrackParam;

    // 是否渲染 [唤醒及预唤醒检测] WakeupAndPreWakeupStartCheckComponent 组件;
    @observable private renderWakeupAndPreWakeupStartCheckComponent: boolean = false;
    // 唤醒及预唤醒检测; 组件描述： 人脸识别组件，可支持普通人脸识别（预唤醒）及精确人脸识别（满足唤醒条件），普通人脸识别只能识别出人脸，但无法进行后续的追踪，精确人脸识别可根据人脸特征生成一个id，后续可根据id进行持续追踪（可参考人脸追踪组件），如果被识别人注册过详细信息（注册方式可参考人脸注册组件），该组件可以返回包含姓名等在内的详细信息。
    @observable private wakeupAndPreWakeupStartCheckParam: WakeupAndPreWakeupStartCheckParam;

    // 是否渲染 [人脸注册] RegisterComponent 组件;
    @observable private renderFaceRegisterComponent: boolean = false;
    // 人脸注册 RegisterComponent; 组件描述：注册个人信息，注册的信息可在人脸识别时获取。如果已经注册，再次调用，可修改注册信息。
    @observable private faceRegisterParam: RegisterParam;

    public constructor() {
        l.log('constructor');
        const env = getInitEnv();
        if (env) {
            this.switchEnv(env);
        }
        this.heartbeat = new Date().getTime();
        this.initDateTime = new Date().getTime();
        this.headTurnParam = new HeadTurnParam(HeadTurnMode.absolute, 0, 60, HeadTurnMode.absolute, 70, 60);
        this.soundLocalizationParam = new SoundLocalizationParam(30, true, true);
        this.standardFaceTrackParam = new StandardFaceTrackParam();
        this.wakeupAndPreWakeupStartCheckParam = {};
        this.faceRegisterParam = new RegisterParam('');
    }

    @action
    public switchEnv(env: Env) {
        l.log('switchEnv', env);
        this.env = env;
        this.setHeartbeat(new Date().getTime());
        this.setUrl(buildUrlParams(getConfig(env).MAIN_URL_INDEX, { _ts_: `${new Date().getTime()}` }));
    }

    public getEnv() {
        return this.env;
    }

    public setInitDateTime(initDateTime: number) {
        l.log('setInitDateTime', initDateTime);
        this.initDateTime = initDateTime;
    }

    public getInitDateTime() {
        return this.initDateTime;
    }

    public setHeartbeat(heartbeat: number) {
        l.log('setHeartbeat', heartbeat);
        this.heartbeat = heartbeat;
    }

    public getHeartbeat() {
        return this.heartbeat;
    }

    public setIsActive(isActive: boolean) {
        l.log('setIsActive', isActive);
        this.isActive = isActive;
    }

    public getIsActive() {
        return this.isActive;
    }

    @action
    public setUrl(url: string) {
        return this.url = url;
    }

    public getUrl() {
        return this.url;
    }

    @action
    public setShowCamera(flag: boolean) {
        l.log('setShowCamera', flag);
        this.showCamera = flag;
    }

    public getShowCamera() {
        return this.showCamera;
    }

    public setTakePhotoResultCallback(takePhotoResultCallback: TakePhotoResultCallback) {
        l.log('setTakePhotoResultCallback', takePhotoResultCallback);
        this.takePhotoResultCallback = takePhotoResultCallback;
    }

    public getTakePhotoResultCallback() {
        return this.takePhotoResultCallback;
    }

    @action
    public setShowDocCamera(flag: boolean) {
        l.log('setShowDocCamera', flag);
        this.showDocCamera = flag;
    }

    public getShowDocCamera() {
        return this.showDocCamera;
    }

    @action
    public setDocCameraLimit(limit: number) {
        l.log('setDocCameraLimit', limit);
        this.docCameraLimit = limit;
    }

    public getDocCameraLimit() {
        return this.docCameraLimit;
    }

    @action
    public setDocCameraMode(mode: string | null | undefined) {
        l.log('setDocCameraMode', mode);
        this.docCameraMode = mode;
    }

    public getDocCameraMode() {
        return this.docCameraMode;
    }

    @action
    public setDocCameraLastDestroyTime(time: number) {
        l.log('setDocCameraLastDestroyTime', time);
        this.docCameraLastDestroyTime = time;
    }

    public getDocCameraLastDestroyTime() {
        return this.docCameraLastDestroyTime;
    }

    public setTakeDocResultCallback(takeDocResultCallback: TakeDocResultCallback) {
        l.log('setTakeDocResultCallback', takeDocResultCallback);
        this.takeDocResultCallback = takeDocResultCallback;
    }

    public getTakeDocResultCallback() {
        return this.takeDocResultCallback;
    }

    @action
    public setMaskVisible(flag: boolean) {
        l.log('setMaskVisible', flag);
        this.maskVisible = flag;
    }

    public getMaskVisible() {
        return this.maskVisible;
    }

    public setInitUserText(initUserText: string) {
        l.log('setInitUserText', initUserText);
        this.initUserText = initUserText;
    }

    public getInitUserText() {
        return this.initUserText;
    }

    @action
    public setRenderHeadTurnComponent(renderHeadTurnComponent: boolean) {
        l.log('setRenderHeadTurnComponent', renderHeadTurnComponent);
        this.renderHeadTurnComponent = renderHeadTurnComponent;
        if (renderHeadTurnComponent) {
            if (this.headTurnTimeoutId) {
                clearTimeout(this.headTurnTimeoutId);
                this.headTurnTimeoutId = null;
            }
            this.headTurnTimeoutId = setTimeout(() => {
                this.setRenderHeadTurnComponent(false);
                this.headTurnTimeoutId = null;
            }, 3000);
        } else {
            if (this.headTurnTimeoutId) {
                clearTimeout(this.headTurnTimeoutId);
                this.headTurnTimeoutId = null;
            }
        }
    }

    public getRenderHeadTurnComponent() {
        return this.renderHeadTurnComponent;
    }

    @action
    public setHeadTurnParam(headTurnParam: HeadTurnParam) {
        l.log('setHeadTurnParam', headTurnParam);
        this.headTurnParam = headTurnParam;
    }

    public getHeadTurnParam() {
        return this.headTurnParam;
    }

    @action
    public setRenderSoundLocalizationComponent(renderSoundLocalizationComponent: boolean) {
        l.log('setRenderSoundLocalizationComponent', renderSoundLocalizationComponent);
        this.renderSoundLocalizationComponent = renderSoundLocalizationComponent;
    }

    public getRenderSoundLocalizationComponent() {
        return this.renderSoundLocalizationComponent;
    }

    @action
    public setSoundLocalizationParam(soundLocalizationParam: SoundLocalizationParam) {
        l.log('setSoundLocalizationParam', soundLocalizationParam);
        this.soundLocalizationParam = soundLocalizationParam;
    }

    public getSoundLocalizationParam() {
        return this.soundLocalizationParam;
    }

    @action
    public setRenderStandardFaceTrackComponent(renderStandardFaceTrackComponent: boolean) {
        l.log('setRenderStandardFaceTrackComponent', renderStandardFaceTrackComponent);
        this.renderStandardFaceTrackComponent = renderStandardFaceTrackComponent;
    }

    public getRenderStandardFaceTrackComponent() {
        return this.renderStandardFaceTrackComponent;
    }

    @action
    public setStandardFaceTrackParam(standardFaceTrackParam: StandardFaceTrackParam) {
        l.log('setStandardFaceTrackParam', standardFaceTrackParam);
        this.standardFaceTrackParam = standardFaceTrackParam;
    }

    public getStandardFaceTrackParam() {
        return this.standardFaceTrackParam;
    }

    @action
    public setRenderWakeupAndPreWakeupStartCheckComponent(renderWakeupAndPreWakeupStartCheckComponent: boolean) {
        l.log('setRenderWakeupAndPreWakeupStartCheckComponent', renderWakeupAndPreWakeupStartCheckComponent);
        this.renderWakeupAndPreWakeupStartCheckComponent = renderWakeupAndPreWakeupStartCheckComponent;
    }

    public getRenderWakeupAndPreWakeupStartCheckComponent() {
        return this.renderWakeupAndPreWakeupStartCheckComponent;
    }

    @action
    public setWakeupAndPreWakeupStartCheckParam(wakeupAndPreWakeupStartCheckParam: WakeupAndPreWakeupStartCheckParam) {
        l.log('setWakeupAndPreWakeupStartCheckParam', wakeupAndPreWakeupStartCheckParam);
        this.wakeupAndPreWakeupStartCheckParam = wakeupAndPreWakeupStartCheckParam;
    }

    public getWakeupAndPreWakeupStartCheckParam() {
        return this.wakeupAndPreWakeupStartCheckParam;
    }

    @action
    public setRenderFaceRegisterComponent(renderFaceRegisterComponent: boolean) {
        l.log('setRenderFaceRegisterComponent', renderFaceRegisterComponent);
        this.renderFaceRegisterComponent = renderFaceRegisterComponent;
    }

    public getRenderFaceRegisterComponent() {
        return this.renderFaceRegisterComponent;
    }

    @action
    public setFaceRegisterParam(faceRegisterParam: RegisterParam) {
        l.log('setFaceRegisterParam', faceRegisterParam);
        this.faceRegisterParam = faceRegisterParam;
    }

    public getFaceRegisterParam() {
        return this.faceRegisterParam;
    }
}
