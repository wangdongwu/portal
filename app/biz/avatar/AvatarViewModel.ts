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

import {
    BaseViewModel,
    TextListener,
    ComponentErrorConst,
    ComponentResultConst,
    ComponentStatusConst,
    ComponentEvent,
    speechApi,
    NavigationParam,
    LIGHT_EFFECT_TYPE,
    DanceOperation,
    Reports
} from 'orionos-eve-core';

import { DeviceEventEmitter, EmitterSubscription, ToastAndroid } from 'react-native';
import { avatarStore } from './AvatarModel';
import { RobotInfo } from '../../base/config/RobotInfo';
import { EventInfo } from '../../report/EventInfo';
import { StatusInfo, TypeErr, TypeState } from '../../report/StatusInfo';
import { Intent } from '../../base/constant/Intent';
import { AvatarEvent } from './AvatarEvent';
import { AvatarProps } from './AvatarProvider';
import I18n from '../../source/res/I18n';
import { NavErrorInfo, NavErrorType } from '../navigation/NavErrorView';
import { navigationModel } from '../navigation/NavigationModel';
import { CollideEventConst } from '../definition/EventConst';

export class AvatarViewModel extends BaseViewModel {
    private readonly TAG = 'AvatarViewModel';
    private textListener: TextListener;
    private triggerId: number;
    private tts = I18n.t('blockWayTips');
    private collideStartListener?: EmitterSubscription;
    private collideResumeListener?: EmitterSubscription;

    public constructor(props: AvatarProps) {
        super('avatar');

        this.triggerId = props.navigation.state.params.result.id;
        this.textListener = new TextListener();
        this.textListener.setFinish((): void => {
            console.log(this.TAG, 'ttsPlayFinish');
        });
    }

    public getTextListenerId(): number {
        return this.textListener.getId();
    }

    public voiceAvatar(msg: any): void {
        speechApi.playText(this.getTextListenerId(), msg.answerText);
    }

    public onStart = (): void => {
        console.log(this.TAG, 'onStart ViewModel');
        this.showEmojiPlayer();
        this.stopEmojiTalk();
        speechApi.setRecognizable(false);

        this._openAvatar();
    };

    public onStop = (): void => {
        console.log(this.TAG, 'onStop ViewModel');
        this.removeCollideListener();
        this._stopAvatar();
    };

    public voiceInput(
        intent: string,
        result: any,
        id: any,
        text: any
    ): boolean {
        console.log(
            this.TAG,
            'data',
            'result:' +
            JSON.stringify(result) +
            ', intent:' +
            JSON.stringify(intent)
        );

        if (result.hasOwnProperty('answerText')) {
            this.voiceAvatar(result);
        }

        ToastAndroid.showWithGravity(I18n.t('inUse'), ToastAndroid.LONG, ToastAndroid.CENTER);
        return true;
    }

    public closeAvatar = (id: number): void => {
        avatarStore.reset();

        this._reportMessage(new StatusInfo(id,
            Intent.CLOSE_REMOTE_CONTROL, 0).toObject());
    };

    public queryByText = (id: number, text: string): void => {
        console.log('AvatarViewModel', 'queryByText:', text);
        this._reportMessage(new StatusInfo(id,
            Intent.VOICE_CMD, 0).toObject());
        speechApi.queryByText(text);
    };

    public resetHead = (): void => {
        avatarStore.setHeadRotate(false);
        avatarStore.setHeadRotate(true);
    };

    public startNavigation = (id: number, place: string): void => {
        if (!this._isCanNavigation(place)) {
            console.log(this.TAG, 'cannot navigation');
            return;
        }

        this.addCollideListener();
        avatarStore.setHeadRotate(true);
        avatarStore.setNavigationReqId(id);
        avatarStore.setNavigationParam(
            new NavigationParam(place)
        );

        //this.emojiPlayerStore.setIdleEmojiPlayContents(EmojiAvatarNavigation);
        avatarStore.setNavigation(true);

        speechApi.setAngleCenterRange(180.0, 120.0);

        let state: TypeState = {
            value: true,
            status: 'start',
            msg: place
        };
        this._reportMessage(new StatusInfo(id,
            Intent.START_QUERY_LOCATION, state).toObject());
    };

    public stopNavigation = (id: number): void => {
        let error: TypeErr = {
            result: 1,
            errmsg: ''
        };

        if (RobotInfo.isCharging) {
            error.errmsg = I18n.t('chargingTips');
            this._reportMessage(new StatusInfo(id,
                Intent.STOP_QUERY_LOCATION, error).toObject());
            return;
        }

        this.removeCollideListener();
        if (avatarStore.isNavigation()) {
            avatarStore.setNavigation(false);
            error.errmsg = I18n.t('returnHome');
            this._reportMessage(new StatusInfo(id,
                Intent.STOP_QUERY_LOCATION, error).toObject());
        } else {
            error.errmsg = I18n.t('notNavMode');
            this._reportMessage(new StatusInfo(id,
                Intent.STOP_QUERY_LOCATION, error).toObject());
        }
    };

    public onStatusUpdate = (event?: ComponentEvent): boolean => {
        console.log('AvatarViewModel', 'onNavigationStatusUpdate', event);
        if (event) {
            switch (event.status) {
                case ComponentStatusConst.STATUS_START_NAVIGATION: {
                    // NativeModules.LightApi
                    //     .playNavigationAnimation(LIGHT_EFFECT_TYPE.);
                    DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_NAVI_BREATH);

                    return true;
                }
                case ComponentStatusConst.STATUS_DISTANCE_WITH_DESTINATION: {
                    return true;
                }
            }
        }
        return false;
    };

    public onHeadTurnFinish = (event?: ComponentEvent): boolean => {
        console.log('AvatarViewModel onHeadTurnFinish', event);
        avatarStore.setHeadRotate(false);
        return true;
    };

    public onFinish = (event?: ComponentEvent): boolean => {
        console.log('AvatarViewModel', 'onFinish', event);
        //NativeModules.LightApi.playNavigationAnimation(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_BLUE_LIGHT);
        DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_BLUE_LIGHT);
        this.removeCollideListener();
        if(avatarStore.isNavigation()){
            avatarStore.setNavigation(false);
        }
        let errmsg = '';
        if (event && event.status) {
            switch (event.status) {
                case ComponentErrorConst.ERROR_NAVIGATION_ALREADY_IN_DESTINATION:
                case ComponentResultConst.RESULT_NAVIGATION_ARRIVED:
                    this._reportMessage(new StatusInfo(avatarStore.getNavigationReqId(),
                        Intent.START_QUERY_LOCATION, 0).toObject());
                    speechApi.resetAngleCenterRange();
                    this._uiTrigger(AvatarEvent.break, {});
                    return true;

                case ComponentErrorConst.ERROR_NAVIGATION_OUT_MAP:
                    // errmsg = I18n.t('noMap');
                    // this._handleNavigationEvent(errmsg);
                    this.handleErrorCode(event?.status, NavErrorType.OUT_MAP);
                    return true;
                case ComponentErrorConst.ERROR_NAVIGATION_GLOBAL_PATH_FAILED:
                    // errmsg = I18n.t('pathFailed');
                    // this._handleNavigationEvent(errmsg);
                    this.handleErrorCode(event?.status, NavErrorType.GLOBAL_PATH_FAILED);
                    return true;
                case ComponentErrorConst.ERROR_NAVIGATION_AVOID_TIMEOUT:
                    errmsg = this.tts[Math.random() * (Math.floor(this.tts.length) - 1)];
                    this._handleNavigationEvent(errmsg);
                    return true;
                case ComponentErrorConst.ERROR_DESTINATION_CAN_NOT_ARRIVE:
                    // errmsg = I18n.t('unreachable');
                    // this._handleNavigationEvent(errmsg);
                    this.handleErrorCode(event?.status, NavErrorType.DESTINATION_CAN_NOT_ARRIVE);
                    return true;
                case ComponentErrorConst.ERROR_MULTI_ROBOT_WAITING_TIMEOUT:
                    this.handleErrorCode(event?.status, NavErrorType.WAIT_TIMEOUT);
                    return true;
                case -32650006:
                    this.handleErrorCode(event?.status, NavErrorType.MULTI_ROBOT_ERROR);
                    return true;
                default:
                    this.handleErrorCode(event?.status, NavErrorType.GET_LOST);
                    return true;
            }
        }
        return false;
    };

    private handleErrorCode(errorCode?: any, errorType?: NavErrorType) {

        let navErrorInfo: NavErrorInfo;
        switch (errorType) {
            case NavErrorType.WAIT_TIMEOUT:
                navErrorInfo = new NavErrorInfo(errorCode,
                    I18n.t('navErrorTitleWaitTimeout'),
                    I18n.t('navErrorSubTitleWaitTimeout'));
                break;
            case NavErrorType.MULTI_ROBOT_ERROR:
                navErrorInfo = new NavErrorInfo(errorCode,
                    I18n.t('navErrorTitleMultiRobotError'),
                    I18n.t('navErrorSubTitleMultiRobotError'));
                break;
            case NavErrorType.GET_LOST:
            default:
                navErrorInfo = new NavErrorInfo(errorCode,
                    I18n.t('navErrorTitleGetLost'));
                break;
        }
        this.emojiPlayerStore.setShow(false);
        this.emojiPlayerStore.setContentView(null);
        navigationModel.setNavErrorInfo(navErrorInfo);
        navigationModel.setIsShowError(true);
    }

    public onNavErrorConfirm() {
        navigationModel.setIsShowError(false);
        this._uiTrigger(AvatarEvent.break, {});
    }

    private _isCanNavigation = (place: string): boolean => {
        let error: TypeErr = {
            result: 1,
            errmsg: ''
        };

        if (RobotInfo.isCharging) {
            error.errmsg = I18n.t('chargingTips');
            this._reportMessage(new StatusInfo(avatarStore.getNavigationReqId(),
                Intent.START_QUERY_LOCATION, error).toObject());
            return false;
        }

        if (avatarStore.isNavigation()) {
            error.errmsg = I18n.t('busyTips');
            this._reportMessage(new StatusInfo(avatarStore.getNavigationReqId(),
                Intent.START_QUERY_LOCATION, error).toObject());
            return false;
        }

        if (place.length <= 0) {
            error.errmsg = I18n.t('destParamsError');
            this._reportMessage(new StatusInfo(avatarStore.getNavigationReqId(),
                Intent.START_QUERY_LOCATION, error).toObject());
            return false;
        }

        return true;
    };

    private _openAvatar = (): void => {
        if (!avatarStore.isInAvatar()) {
            avatarStore.setAvatar(true);
        }

        this._reportMessage(new StatusInfo(this.triggerId,
            Intent.OPEN_REMOTE_CONTROL, 0).toObject());
    };

    private _stopAvatar = (): void => {
        if (avatarStore.isInAvatar()) {
            avatarStore.reset();

            this._reportMessage(new EventInfo('close', '').toObject());
        }

        speechApi.setRecognizable(true);
        this.textListener.removeListener();
    };

    private _reportMessage = (object: any): void => {
        if (object == null || object.event === undefined || object.data === undefined) {
            console.log(this.TAG, 'object err');
            return;
        }
        console.log(this.TAG, JSON.stringify(object));

        Reports.reportEWMsg(object);
    };

    private _handleNavigationEvent = (errmsg: string): void => {
        let error: TypeErr = {
            result: 1,
            errmsg: errmsg
        };

        this._reportMessage(new StatusInfo(avatarStore.getNavigationReqId(),
            Intent.START_QUERY_LOCATION, error).toObject());
        speechApi.resetAngleCenterRange();
        this._uiTrigger(AvatarEvent.break, {});
    };

    public addCollideListener() {
        this.collideStartListener = DeviceEventEmitter.addListener(CollideEventConst.EVENT_COLLIDE_START, (events) => {
            //触发碰撞
            avatarStore.setNavigation(false);
        });
        this.collideResumeListener = DeviceEventEmitter.addListener(CollideEventConst.EVENT_COLLIDE_RESUME, (events) => {
            //碰撞解除
            avatarStore.setNavigation(true);
        });
    }

    public removeCollideListener() {
        this.collideStartListener?.remove();
        this.collideResumeListener?.remove();
    }
}
