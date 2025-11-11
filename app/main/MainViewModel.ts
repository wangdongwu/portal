import {
    BaseViewModel,
    HeadTurnParam,
    RegisterParam,
    SoundLocalizationParam,
    speechApi,
    SpeechCallbackListener, StandardFaceTrackParam,
    WakeupAndPreWakeupStartCheckParam
} from 'orionos-eve-core';
import React, { RefObject } from 'react';
import { WebView } from 'react-native';
import { MainModel } from './MainModel';
import { Log } from './Log';
import {
    PostMessageRequestData,
    PostMessageResponseData, PostMessageResponseDataType,
    TakePhotoResultCallback,
    TakePhotoResult, TakeDocResult, TakeDocResultCallback
} from './types';
import { parseJsonObj } from './util';
import { BridgeHandler } from './BridgeHandler';
import { T_GO_ANY_OPK } from './MainTrigger';
import { Env } from '../../config';

const l = new Log('MainViewModel');

/**
 * 业务逻辑
 */
export class MainViewModel extends BaseViewModel {
    public webViewRef: RefObject<WebView>;
    public bridgeHandler: BridgeHandler;
    public model: MainModel;
    public speechCallbackListener: SpeechCallbackListener | null = null;

    public constructor() {
        //super参数为ViewModel与Trigger相互通信的标识，必须保证与Trigger的一致
        super('Main');
        l.log('constructor');
        this.model = new MainModel();
        this.webViewRef = React.createRef<WebView>();
        this.bridgeHandler = new BridgeHandler(this);
    }

    public onStart() {
        l.log('onStart');
        this.setIsActive(true);
        this.addSpeechListener();
    }

    // 离开当前opk时, 会触发本事件;
    public onStop() {
        l.log('onStop');
        this.setIsActive(false);
        speechApi.stopTTS();
        this.removeSpeechListener();
    }

    public addSpeechListener() {
        l.log('addSpeechListener');
        if (this.speechCallbackListener) {
            this.removeSpeechListener();
        }
        this.speechCallbackListener = new SpeechCallbackListener();
        this.speechCallbackListener.addListener(SpeechCallbackListener.EVENT_RECOGNITION_START, (params: any) => {
            l.log('开始拾音', params);
            this.pushMessageToWeb(PostMessageResponseDataType.opkVoiceOnStart);
        });
    }

    public removeSpeechListener() {
        l.log('removeSpeechListener');
        if (this.speechCallbackListener) {
            this.speechCallbackListener.removeListener();
            this.speechCallbackListener = null;
        }
    }

    public switchEnv(env: Env) {
        return this.model.switchEnv(env);
    }

    public getEnv() {
        return this.model.getEnv();
    }

    public setInitDateTime(initDateTime: number) {
        this.model.setInitDateTime(initDateTime);
    }

    public getInitDateTime() {
        return this.model.getInitDateTime();
    }

    public setHeartbeat(heartbeat: number) {
        this.model.setHeartbeat(heartbeat);
    }

    public getHeartbeat() {
        return this.model.getHeartbeat();
    }

    public setIsActive(isActive: boolean) {
        this.model.setIsActive(isActive);
    }

    public getIsActive() {
        return this.model.getIsActive();
    }

    public setUrl(url: string) {
        return this.model.setUrl(url);
    }

    public getUrl() {
        return this.model.getUrl();
    }

    public getShowCamera() {
        return this.model.getShowCamera();
    }

    public openCamera() {
        this.model.setShowCamera(true);
    }

    public closeCamera(takePhotoResult?: TakePhotoResult) {
        this.model.setShowCamera(false);
        const callback = this.model.getTakePhotoResultCallback();
        if (callback) {
            try {
                callback.call(this, takePhotoResult);
            } catch (e) {
                l.log('closeCamera:callback error', e);
            }
            this.model.setTakePhotoResultCallback(null);
        }
    }

    public getTakePhotoResultCallback() {
        return this.model.getTakePhotoResultCallback();
    }

    public setTakePhotoResultCallback(takePhotoResultCallback: TakePhotoResultCallback) {
        return this.model.setTakePhotoResultCallback(takePhotoResultCallback);
    }

    public getShowDocCamera() {
        return this.model.getShowDocCamera();
    }

    public openDocCamera() {
        this.model.setShowDocCamera(true);
    }

    public closeDocCamera(takeDocResult?: TakeDocResult) {
        this.model.setShowDocCamera(false);
        const callback = this.model.getTakeDocResultCallback();
        if (callback) {
            try {
                callback.call(this, takeDocResult);
            } catch (e) {
                l.log('closeDocCamera:callback error', e);
            }
            this.model.setTakeDocResultCallback(null);
        }
    }

    public getTakeDocResultCallback() {
        return this.model.getTakeDocResultCallback();
    }

    public setTakeDocResultCallback(takeDocResultCallback: TakeDocResultCallback) {
        return this.model.setTakeDocResultCallback(takeDocResultCallback);
    }

    public setDocCameraLimit(limit: number) {
        this.model.setDocCameraLimit(limit);
    }

    public getDocCameraLimit() {
        return this.model.getDocCameraLimit();
    }

    public setDocCameraMode(mode: string | null | undefined) {
        this.model.setDocCameraMode(mode);
    }

    public getDocCameraMode() {
        return this.model.getDocCameraMode();
    }

    public setDocCameraLastDestroyTime(time: number) {
        return this.model.setDocCameraLastDestroyTime(time);
    }

    public getDocCameraLastDestroyTime() {
        return this.model.getDocCameraLastDestroyTime();
    }

    public getMaskVisible() {
        return this.model.getMaskVisible();
    }

    public openMask() {
        return this.model.setMaskVisible(true);
    }

    public closeMask() {
        return this.model.setMaskVisible(false);
    }

    public setInitUserText(initUserText: string) {
        this.model.setInitUserText(initUserText);
    }

    public getInitUserText() {
        return this.model.getInitUserText();
    }

    public setRenderHeadTurnComponent(renderHeadTurnComponent: boolean) {
        this.model.setRenderHeadTurnComponent(renderHeadTurnComponent);
    }

    public getRenderHeadTurnComponent() {
        return this.model.getRenderHeadTurnComponent();
    }

    public setHeadTurnParam(headTurnParam: HeadTurnParam) {
        this.model.setHeadTurnParam(headTurnParam);
    }

    public getHeadTurnParam() {
        return this.model.getHeadTurnParam();
    }

    public setRenderSoundLocalizationComponent(renderSoundLocalizationComponent: boolean) {
        this.model.setRenderSoundLocalizationComponent(renderSoundLocalizationComponent);
    }

    public getRenderSoundLocalizationComponent() {
        return this.model.getRenderSoundLocalizationComponent();
    }

    public setSoundLocalizationParam(soundLocalizationParam: SoundLocalizationParam) {
        return this.model.setSoundLocalizationParam(soundLocalizationParam);
    }

    public getSoundLocalizationParam() {
        return this.model.getSoundLocalizationParam();
    }

    public setRenderStandardFaceTrackComponent(renderStandardFaceTrackComponent: boolean) {
        this.model.setRenderStandardFaceTrackComponent(renderStandardFaceTrackComponent);
    }

    public getRenderStandardFaceTrackComponent() {
        return this.model.getRenderStandardFaceTrackComponent();
    }

    public setStandardFaceTrackParam(standardFaceTrackParam: StandardFaceTrackParam) {
        return this.model.setStandardFaceTrackParam(standardFaceTrackParam);
    }

    public getStandardFaceTrackParam() {
        return this.model.getStandardFaceTrackParam();
    }

    public setRenderWakeupAndPreWakeupStartCheckComponent(renderWakeupAndPreWakeupStartCheckComponent: boolean) {
        this.model.setRenderWakeupAndPreWakeupStartCheckComponent(renderWakeupAndPreWakeupStartCheckComponent);
    }

    public getRenderWakeupAndPreWakeupStartCheckComponent() {
        return this.model.getRenderWakeupAndPreWakeupStartCheckComponent();
    }

    public setWakeupAndPreWakeupStartCheckParam(wakeupAndPreWakeupStartCheckParam: WakeupAndPreWakeupStartCheckParam) {
        return this.model.setWakeupAndPreWakeupStartCheckParam(wakeupAndPreWakeupStartCheckParam);
    }

    public getWakeupAndPreWakeupStartCheckParam() {
        return this.model.getWakeupAndPreWakeupStartCheckParam();
    }

    public setRenderFaceRegisterComponent(renderFaceRegisterComponent: boolean) {
        this.model.setRenderFaceRegisterComponent(renderFaceRegisterComponent);
    }

    public getRenderFaceRegisterComponent() {
        return this.model.getRenderFaceRegisterComponent();
    }

    public setFaceRegisterParam(faceRegisterParam: RegisterParam) {
        return this.model.setFaceRegisterParam(faceRegisterParam);
    }

    public getFaceRegisterParam() {
        return this.model.getFaceRegisterParam();
    }

    public onMessage(data: string) {
        const d: PostMessageRequestData = parseJsonObj(data) as any;
        if (d.method && d.callbackId) {
            this.bridgeHandler.handle(d);
        }
    }

    public exit() {
        //发送消息到Trigger中，eventId为消息id, data为携带的数据
        this._apiTrigger(T_GO_ANY_OPK, { appKey: 'home' });
    }

    // 跳转大眼睛页面
    public goWakeUp() {
        //发送消息到Trigger中，eventId为消息id, data为携带的数据
        this._apiTrigger(T_GO_ANY_OPK, { appKey: 'wakeUp' });
    }

    /**
     * 跳转任意opk, 带不了参数;
     * 入参如下 (参数值:释义)
     * wakeUp:大表情页面
     * home:唤醒首页
     * reception:访客接待
     * guide:导览
     * cruise:巡逻
     * dance:跳舞
     * groupPhoto:拍照
     */
    public goAnyOpk(appKey: string, params: any) {
        this._apiTrigger(T_GO_ANY_OPK, { appKey, params });
    }

    public pushMessageToWeb(type: PostMessageResponseDataType, data?: any, errMsg?: string) {
        const d: PostMessageResponseData = {
            data: typeof data === 'undefined' ? null : data,
            errMsg: typeof errMsg === 'undefined' ? '' : errMsg,
            type: type
        };
        this.webViewRef.current?.postMessage(JSON.stringify(d));
    }

}
