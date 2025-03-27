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

import React from 'react';
import {
    DeviceEventEmitter
} from 'react-native';
import {
    BaseViewModel,
    ComponentEvent,
    LocationEstimateUtil,
    EMOJI_TYPE,
    ComponentResultConst,
    DanceOperation,
    LIGHT_EFFECT_TYPE,
    FaceOffset, ComponentStatusConst, CommandListener, RobotApi,
} from 'orionos-eve-core';
import { PreWakeUpEvent, PreWakeUpResult } from './PreWakeUpEvent';
import { preWakeUpStore } from './PreWakeUpModel';
import I18n from '../../source/res/I18n';
import { RobotInfo } from '../../base/config/RobotInfo';

export class PreWakeUpViewModel extends BaseViewModel {

    private static readonly TAG: string = 'PreWakeUpViewModel';
    private locationEstimateUtil: LocationEstimateUtil;
    private emojiPlayerListener?: any;
    private getPersonPic: boolean = false;
    private defWelcomeTTSInterval?: any;

    public constructor() {
        super('preWakeUp');
        this.locationEstimateUtil = new LocationEstimateUtil();
        this.recognitionStore.setShow(false);
        this.recognitionStore.setShowGuide(false);
    }

    public onStart = (): void => {
        console.log(PreWakeUpViewModel.TAG, 'onStart');
        this.defWelcomeTTSInterval && clearInterval(this.defWelcomeTTSInterval);
        this.emojiPlayerListener = DeviceEventEmitter.addListener(
            'EVENT_PLAYER_TOUCHED',
            (e: any): void => {
                this.onPlayerTouched();
            }
        );
        this.emojiPlayerStore.setFaceOffset(new FaceOffset(0, 0, true));
        this.emojiPlayerStore.setContentView(null);
        this.getPersonPic = false;
    };

    public isInPlaceAsync = (distance: number = 0.5) => {
        if (this.locationEstimateUtil) {
            return this.locationEstimateUtil.isRobotEstimate()
                .then((isEstimate: boolean) => {
                    console.log(PreWakeUpViewModel.TAG, ' resetQuitTimeout isEstimate ', isEstimate);
                    if (isEstimate) {
                        let positionName = I18n.t('receptionPoint');
                        return this.locationEstimateUtil.isInPlace(positionName, distance);
                    }else {
                        return Promise.reject('isEstimate is false');
                    }
                }).then((bInPlace: boolean) => {
                    console.log(PreWakeUpViewModel.TAG, ',bInPlace', bInPlace);
                    return Promise.resolve(bInPlace);
                }).catch((e: any) => {
                    console.log(PreWakeUpViewModel.TAG, ' catch', e);
                    return Promise.reject(false);
                });
        }
    };

    public onStop = (): void => {
        console.log(PreWakeUpViewModel.TAG, 'onStop');
        this.emojiPlayerStore.setFaceOffset(new FaceOffset(0, 0, true));
        this.emojiPlayerStore.setplayerResType(undefined);
        this.emojiPlayerStore.setContentView(null);
        this.emojiPlayerListener.remove();
        DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_BLUE_LIGHT);
        preWakeUpStore.setIsForWard(false);
        preWakeUpStore.setIsWaitWakeUp(false);

        this.defWelcomeTTSInterval && clearInterval(this.defWelcomeTTSInterval);
    };

    public onForwardFinish = (event?: ComponentEvent): boolean => {
        if (event) {
            console.log(PreWakeUpViewModel.TAG, 'onForwardFinish complete:' + event.status);
        }
        DanceOperation.playLightEffect(LIGHT_EFFECT_TYPE.LIGHT_EFFECT_BLUE_LIGHT);
        preWakeUpStore.setIsForWard(false);
        return true;
    };

    public onFinish = (event?: ComponentEvent): boolean => {
        if (event) {
            console.log(PreWakeUpViewModel.TAG, 'onFinish :' + event.status);
            switch (event.status) {
                case ComponentResultConst.RESULT_SUCCESS:
                    this.readyTriggerVisualWakeup(event.data);
                    break;
                case ComponentResultConst.RESULT_TIMEOUT:
                    this.triggerWaitTimeout(null);
                    break;
                case ComponentResultConst.RESULT_RESET_ESTIMATE_FAIL:
                    break;
                default:
                    break;
            }
            return true;
        }
        return false;
    };

    public playEmojiContentView = (
        type: EMOJI_TYPE,
        contentView: React.ReactNode | null = null
    ): void => {
        console.log(PreWakeUpViewModel.TAG, type);
        this.emojiPlayerStore.setplayerResType(type);
        this.emojiPlayerStore.setFaceOffset(new FaceOffset(0, 0, false));
        console.log(PreWakeUpViewModel.TAG, 'playEmojiContentView RobotInfo.language = '+RobotInfo.language );
        this.emojiPlayerStore.setContentView(contentView);
    };

    public playTipCardView = (contentview: React.ReactNode): void => {
        this.emojiPlayerStore.setFaceOffset(new FaceOffset(0, 0, false));
        this.emojiPlayerStore.setContentView(contentview);
    };

    public onPlayerTouched = (): void => {
        console.log(PreWakeUpViewModel.TAG, 'onPlayerTouched');
        preWakeUpStore.setComponentEvent(
            new ComponentEvent(PreWakeUpResult.RESULT_CLICK, '{}')
        );
        this.emojiPlayerStore.setFaceOffset(new FaceOffset(0, 0, true));
        this.emojiPlayerStore.setplayerResType(undefined);
        this.emojiPlayerStore.setContentView(null);
    };

    public stopPlayer = (): void => {
        this.emojiPlayerStore.setFaceOffset(new FaceOffset(0, 0, true));
        this.emojiPlayerStore.setplayerResType(undefined);
        this.emojiPlayerStore.setContentView(null);
    };

    public triggerClick = (data: any): void => {
        this._uiTrigger(PreWakeUpEvent.click, data);
    };

    public triggerWaitTimeout = (data: any): void => {
        this._uiTrigger(PreWakeUpEvent.waitTimeout, data);
    };

    public readyTriggerVisualWakeup = (eventData: any): void => {
        console.log(PreWakeUpViewModel.TAG, 'readyTriggerVisualWakeup');
        let data = JSON.parse(eventData);
        console.log(PreWakeUpViewModel.TAG, data);
        if(this.dealWithPersonInfo(data)){
            this.triggerVisualWakeup(eventData)
        } else {
            this.defWelcomeTTSInterval && clearInterval(this.defWelcomeTTSInterval);
            this.defWelcomeTTSInterval = setInterval(
                (): void => {
                    console.log(PreWakeUpViewModel.TAG, "get default welcome tts timeout, startVisual wakeup");
                    this.triggerVisualWakeup(eventData);
                }, 1500);

            let defwelcomListener = new CommandListener();
            defwelcomListener.addListener(CommandListener.EVENT_RESULT, (message: any): void => {
                clearInterval(this.defWelcomeTTSInterval);
                console.log(PreWakeUpViewModel.TAG, 'get default welcome tts, message=' + JSON.stringify(message));
                if(this.isAlive()){
                    if(message.result === 1){
                        this.triggerVisualWakeup(message.message);
                    } else {
                        this.triggerVisualWakeup(eventData);
                    }
                }
                defwelcomListener.removeListener();
            });
            RobotApi.getDefWelcomeTTS(defwelcomListener.getId());
        }
    };

    private isAlive(): boolean {
        return this.status === 'start';
    }

    public triggerVisualWakeup = (eventData: any): void =>{
        let data = JSON.parse(eventData);
        if (data.name && data.name.length > 0) {
            this.triggerRecognize(eventData);
        } else {
            this.triggerFindPerson(eventData);
        }
    }

    private dealWithPersonInfo = (data: any): boolean => {
        //红框唤醒或者获取照片失败时返回false
        console.log(PreWakeUpViewModel.TAG, "deal whith person, id:"+data.id +" getpic? "+this.getPersonPic);
        if(data.id < 0 || (this.getPersonPic===false) ){
            return false;
        }
        return true;
    }

    public triggerRecognize = (data: any): void => {
        this._apiTrigger(PreWakeUpEvent.recognizePerson, data);
    };

    public triggerFindPerson = (data: any): void => {
        this._apiTrigger(PreWakeUpEvent.findPerson, data);
    };

    public triggerFinish = (data: any): void => {
        this._apiTrigger(PreWakeUpEvent.preWakeUpFinish, data);
    };

    public preWakeupFinish = (): void => {
        console.log(PreWakeUpViewModel.TAG, 'preWakeupFinish,isInVisualWakeup:');
        //判断不在视觉唤醒过程中才清空上屏内容
        this.emojiPlayerStore.setFaceOffset(new FaceOffset(0, 0, true));
        this.emojiPlayerStore.setplayerResType(undefined);
        this.emojiPlayerStore.setContentView(null);
        this.triggerFinish(null);
    };

    public onStatusUpdate = (event?: ComponentEvent): boolean => {
        if(event && event.status === ComponentStatusConst.STATUS_PICTURE_PATH) {
            this.getPersonPic = true;
        }
    }
}
